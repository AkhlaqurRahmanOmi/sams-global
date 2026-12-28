import { type Payload, type PayloadRequest } from 'payload'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  buildCalculatorSessionCookie,
  CALCULATOR_SESSION_TTL_MS,
  hashVerificationCode,
  signCalculatorSession,
} from '@/lib/calculator/session'
import {
  defaultCalculatorSettings,
  isUsingDefaultCalculatorSettings,
} from '@/lib/calculator/settings'
import { CalculatorCodes } from '@/payload/collections/CalculatorCodes'
import { CalculatorEnquiries } from '@/payload/collections/CalculatorEnquiries'
import {
  calculatorCodeHandler,
  calculatorDemoHandler,
  calculatorEnquiryHandler,
  calculatorVerifyHandler,
  exportCalculatorEnquiriesHandler,
  resetCalculatorSettingsHandler,
} from '@/payload/endpoints/calculator'
import { CalculatorSettings } from '@/payload/globals/CalculatorSettings'

function req(overrides: Record<string, unknown> = {}): PayloadRequest {
  return {
    context: {},
    headers: new Headers({ 'x-forwarded-for': '198.51.100.7' }),
    json: async () => ({}),
    url: 'http://localhost/api/calculator',
    payload: {},
    ...overrides,
  } as unknown as PayloadRequest
}

const ADMIN_USER = {
  id: 'u-admin',
  collection: 'users',
  email: 'admin@sams-admin.com',
  accountStatus: 'active',
  role: { id: 'r1', fullAccess: true, permissions: [] },
  extraPermissions: [],
}

const VIEW_ONLY_USER = {
  id: 'u-view',
  collection: 'users',
  email: 'view@sams-admin.com',
  accountStatus: 'active',
  role: { id: 'r2', fullAccess: false, permissions: ['calculatorEnquiries.view'] },
  extraPermissions: [],
}

describe('E3 & E4: settings permissions/audit, default state, and code/enquiry access', () => {
  it('gates CalculatorSettings updates to settings.manage and audits changes', async () => {
    const update = CalculatorSettings.access!.update!
    expect(await update({ req: req({ user: null }) })).toBe(false)
    expect(await update({ req: req({ user: VIEW_ONLY_USER }) })).toBe(false)
    expect(await update({ req: req({ user: ADMIN_USER }) })).toBe(true)

    expect(isUsingDefaultCalculatorSettings(defaultCalculatorSettings())).toBe(true)
    const modified = { ...defaultCalculatorSettings(), ukStaffCost: 25 }
    expect(isUsingDefaultCalculatorSettings(modified)).toBe(false)

    const createAudit = vi.fn().mockResolvedValue({ id: 'aud-1' })
    const hook = CalculatorSettings.hooks!.afterChange![0]!
    await hook({
      context: {},
      data: {},
      doc: { benchmarkRatePct: 80 },
      global: CalculatorSettings as never,
      previousDoc: {},
      req: req({
        user: ADMIN_USER,
        payload: { create: createAudit } as unknown as Payload,
      }),
    })
    expect(createAudit).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'audit-log',
        data: expect.objectContaining({
          action: 'settings.update',
          entityType: 'global:calculator-settings',
        }),
      }),
    )

    const updateGlobal = vi.fn().mockResolvedValue({ benchmarkRatePct: 78.6 })
    const resetRes = await resetCalculatorSettingsHandler(
      req({
        user: ADMIN_USER,
        payload: { updateGlobal } as unknown as Payload,
      }),
    )
    expect(resetRes.status).toBe(200)
    expect(updateGlobal).toHaveBeenCalledWith(
      expect.objectContaining({ slug: 'calculator-settings' }),
    )
  })

  it('denies all API access to CalculatorCodes and restricts CalculatorEnquiries reads', async () => {
    expect(await CalculatorCodes.access!.read!({ req: req({ user: ADMIN_USER }) })).toBe(false)
    expect(await CalculatorCodes.access!.create!({ req: req({ user: ADMIN_USER }) })).toBe(false)
    expect(await CalculatorCodes.access!.update!({ req: req({ user: ADMIN_USER }) })).toBe(false)
    expect(await CalculatorCodes.access!.delete!({ req: req({ user: ADMIN_USER }) })).toBe(false)

    const noPermUser = {
      id: 'u-none',
      collection: 'users',
      accountStatus: 'active',
      role: { id: 'r3', fullAccess: false, permissions: ['events.edit'] },
    }
    expect(await CalculatorEnquiries.access!.read!({ req: req({ user: noPermUser }) })).toBe(false)
    expect(await CalculatorEnquiries.access!.read!({ req: req({ user: VIEW_ONLY_USER }) })).toBe(true)
  })
})

describe('E5 & E9: code, verify, demo, and enquiry endpoints', () => {
  beforeEach(async () => {
    const mod = await import('@/payload/endpoints/calculator')
    mod.resetCalculatorRateLimits()
  })

  it('blocks personal/disposable domains and enforces resend cooldown', async () => {
    const payload = {
      findGlobal: vi.fn().mockResolvedValue(null),
      count: vi.fn().mockResolvedValue({ totalDocs: 0 }),
      find: vi.fn().mockResolvedValue({ docs: [] }),
      create: vi.fn(),
      sendEmail: vi.fn(),
    } as unknown as Payload

    const badRes = await calculatorCodeHandler(
      req({
        payload,
        json: async () => ({
          name: 'Jane Doe',
          email: 'jane@mail.gmail.com',
          institution: 'Uni',
          jobTitle: 'Director',
        }),
      }),
    )
    expect(badRes.status).toBe(400)
    const badJson = await badRes.json()
    expect(badJson.errors.email).toMatch(/personal one/i)

    // Resend within 60s returns 429
    const payloadCooldown = {
      findGlobal: vi.fn().mockResolvedValue(null),
      count: vi.fn().mockResolvedValue({ totalDocs: 0 }),
      find: vi.fn().mockResolvedValue({
        docs: [{ resendAfter: new Date(Date.now() + 45_000).toISOString() }],
      }),
    } as unknown as Payload
    const waitRes = await calculatorCodeHandler(
      req({
        payload: payloadCooldown,
        json: async () => ({
          name: 'Jane Doe',
          email: 'jane@ox.ac.uk',
          institution: 'Oxford',
          jobTitle: 'Director',
        }),
      }),
    )
    expect(waitRes.status).toBe(429)
  })

  it('enforces expiry and attemptsLeft, and sets signed HttpOnly cookie on verify', async () => {
    const secret = process.env.PAYLOAD_SECRET ?? ''
    const code = '482913'
    const storedHash = hashVerificationCode(code, 'jane@ox.ac.uk', secret)

    const expiredPayload = {
      find: vi.fn().mockResolvedValue({
        docs: [
          {
            id: 'c1',
            codeHash: storedHash,
            expiresAt: new Date(Date.now() - 1000).toISOString(),
            attemptsLeft: 5,
          },
        ],
      }),
    } as unknown as Payload
    const expRes = await calculatorVerifyHandler(
      req({
        payload: expiredPayload,
        json: async () => ({ email: 'jane@ox.ac.uk', code }),
      }),
    )
    expect(expRes.status).toBe(400)

    const updateMock = vi.fn().mockResolvedValue({})
    const wrongPayload = {
      find: vi.fn().mockResolvedValue({
        docs: [
          {
            id: 'c2',
            codeHash: storedHash,
            expiresAt: new Date(Date.now() + 300_000).toISOString(),
            attemptsLeft: 2,
          },
        ],
      }),
      update: updateMock,
    } as unknown as Payload
    const wrongRes = await calculatorVerifyHandler(
      req({
        payload: wrongPayload,
        json: async () => ({ email: 'jane@ox.ac.uk', code: '000000' }),
      }),
    )
    expect(wrongRes.status).toBe(400)
    expect(updateMock).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'c2', data: { attemptsLeft: 1 } }),
    )

    const okUpdate = vi.fn().mockResolvedValue({})
    const okPayload = {
      find: vi.fn().mockResolvedValue({
        docs: [
          {
            id: 'c3',
            codeHash: storedHash,
            expiresAt: new Date(Date.now() + 300_000).toISOString(),
            attemptsLeft: 5,
            details: {
              name: 'Jane Doe',
              email: 'jane@ox.ac.uk',
              institution: 'Oxford',
              jobTitle: 'Director',
            },
          },
        ],
      }),
      update: okUpdate,
    } as unknown as Payload

    const okRes = await calculatorVerifyHandler(
      req({
        payload: okPayload,
        json: async () => ({ email: 'jane@ox.ac.uk', code }),
      }),
    )
    expect(okRes.status).toBe(200)
    const setCookie = okRes.headers.get('set-cookie') ?? ''
    expect(setCookie).toContain('sams_calc_session=')
    expect(setCookie).toContain('HttpOnly')
  })

  it('returns 404 from /api/calculator/demo in production', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    try {
      const res = await calculatorDemoHandler(req())
      expect(res.status).toBe(404)
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('rejects unverified enquiries (401), recomputes results server-side, and stores askedFor (E9)', async () => {
    const noCookieRes = await calculatorEnquiryHandler(
      req({ payload: { findGlobal: vi.fn() } as unknown as Payload }),
    )
    expect(noCookieRes.status).toBe(401)

    const token = signCalculatorSession({
      name: 'Jane Doe',
      email: 'jane@ox.ac.uk',
      institution: 'Oxford',
      jobTitle: 'Director',
      emailVerified: true,
      verifiedAt: '2026-12-19T10:00:00.000Z',
      exp: Date.now() + CALCULATOR_SESSION_TTL_MS,
    })
    const cookieHeader = buildCalculatorSessionCookie(token, false).split(';')[0]!

    const createMock = vi.fn().mockImplementation(async ({ data }) => ({
      id: 'enq-1',
      ...data,
    }))
    const payload = {
      findGlobal: vi.fn().mockResolvedValue(null),
      create: createMock,
    } as unknown as Payload

    const res = await calculatorEnquiryHandler(
      req({
        payload,
        headers: new Headers({ cookie: cookieHeader, 'x-forwarded-for': '198.51.100.7' }),
        json: async () => ({
          country: 'United Kingdom',
          currency: 'GBP',
          inputs: {
            newStudents: 5000,
            agentPct: 60,
            additionalClaims: 0,
            minutesPerClaim: 10,
            hourlyCost: 20,
          },
          // Tampered client results must be ignored
          results: { equivalentStaffCost: 99999999 },
          askedFor: 'business-case',
        }),
      }),
    )

    expect(res.status).toBe(201)
    const savedData = createMock.mock.calls[0]![0].data
    expect(savedData.results.equivalentStaffCost).toBe(7860)
    expect(savedData.askedFor).toBe('business-case')
  })
})

describe('E11: Calculator Enquiries export CSV permission & filter', () => {
  it('returns 403 without calculatorEnquiries.export and exports matching CSV rows with it', async () => {
    await expect(
      exportCalculatorEnquiriesHandler(req({ user: VIEW_ONLY_USER })),
    ).rejects.toThrow(/permission/i)

    const exportUser = {
      id: 'u-exp',
      collection: 'users',
      email: 'export@sams-admin.com',
      accountStatus: 'active',
      role: { id: 'r4', fullAccess: false, permissions: ['calculatorEnquiries.view', 'calculatorEnquiries.export'] },
    }
    const findMock = vi.fn().mockResolvedValue({
      docs: [
        {
          createdAt: '2026-12-19T12:00:00Z',
          name: 'Jane Doe',
          email: 'jane@ox.ac.uk',
          emailVerified: true,
          verifiedAt: '2026-12-19T11:55:00Z',
          institution: 'Oxford',
          jobTitle: 'Head of Compliance',
          country: 'United Kingdom',
          currency: 'GBP',
          inputs: { newStudents: 5000, agentPct: 60, additionalClaims: 0, minutesPerClaim: 10, hourlyCost: 20 },
          results: { estimatedAnnualClaims: 3000, staffTimeReleasedHours: 393, equivalentStaffCost: 7860 },
          settingsSnapshot: { benchmarkRatePct: 78.6 },
          askedFor: 'demo',
        },
      ],
    })
    const createMock = vi.fn().mockResolvedValue({ id: 'aud-exp' })

    const res = await exportCalculatorEnquiriesHandler(
      req({
        user: exportUser,
        url: 'http://localhost/api/calculator-enquiries/export?country=United+Kingdom&institution=Oxford',
        payload: { find: findMock, create: createMock } as unknown as Payload,
      }),
    )

    expect(res.status).toBe(200)
    expect(findMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          and: [
            { country: { equals: 'United Kingdom' } },
            { institution: { contains: 'Oxford' } },
          ],
        },
      }),
    )
    const csv = await res.text()
    expect(csv).toContain('Date and time,Name,Work email')
    expect(csv).toContain('jane@ox.ac.uk')
    expect(csv).toContain('7860')
  })
})
