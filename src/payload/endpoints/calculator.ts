import { randomInt } from 'node:crypto'
import { type Endpoint, type PayloadRequest } from 'payload'

import { requirePermission } from '@/lib/access/require'
import { isBlockedEmailDomain } from '@/lib/calculator/email-domain'
import {
  calculateSavings,
  type CalculatorInputs,
  sanitizeCalculatorInputs,
} from '@/lib/calculator/formulas'
import {
  buildCalculatorSessionCookie,
  CALCULATOR_SESSION_COOKIE,
  CALCULATOR_SESSION_TTL_MS,
  type CalculatorSession,
  hashVerificationCode,
  readCookieValue,
  signCalculatorSession,
  timingSafeEqualHex,
  verifyCalculatorSession,
} from '@/lib/calculator/session'
import {
  defaultCalculatorSettings,
  getCalculatorSettings,
  toSettingsSnapshot,
} from '@/lib/calculator/settings'
import { extractClientIp, hashIp } from '@/lib/contact/rate-limit'
import { emailMetaHeaders } from '@/lib/email/adapter'

import {
  CALCULATOR_ASKED_FOR,
  type CalculatorAskedFor,
} from '../collections/CalculatorEnquiries'
import { writeAudit } from '../hooks/audit'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CODE_RE = /^\d{6}$/
const WINDOW_15_MIN_MS = 15 * 60 * 1000
const WINDOW_60_MIN_MS = 60 * 60 * 1000
const RESEND_COOLDOWN_MS = 60 * 1000
const CODE_TTL_MS = 10 * 60 * 1000
const MAX_CODE_ATTEMPTS = 5
const MAX_CODE_PER_15M_IP = 5
const MAX_CODE_PER_60M_EMAIL = 3
const MAX_VERIFY_PER_15M_IP = 20

const verifyAttemptsByIp = new Map<string, number[]>()

export function resetCalculatorRateLimits(): void {
  verifyAttemptsByIp.clear()
}

function recordVerifyAttempt(ipKey: string, nowMs: number): boolean {
  const cutoff = nowMs - WINDOW_15_MIN_MS
  const recent = (verifyAttemptsByIp.get(ipKey) ?? []).filter((ts) => ts > cutoff)
  if (recent.length >= MAX_VERIFY_PER_15M_IP) {
    verifyAttemptsByIp.set(ipKey, recent)
    return false
  }
  recent.push(nowMs)
  verifyAttemptsByIp.set(ipKey, recent)
  return true
}

async function readJsonBody(req: PayloadRequest): Promise<Record<string, unknown>> {
  try {
    const parsed = await req.json?.()
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

function clientIpHash(req: PayloadRequest): string {
  const ip = extractClientIp(req.headers)
  const secret = process.env.PAYLOAD_SECRET ?? ''
  return hashIp(ip, secret)
}

export async function calculatorCodeHandler(req: PayloadRequest): Promise<Response> {
  const body = await readJsonBody(req)
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const institution = typeof body.institution === 'string' ? body.institution.trim() : ''
  const jobTitle = typeof body.jobTitle === 'string' ? body.jobTitle.trim() : ''

  const settings = await getCalculatorSettings(req.payload)
  const errors: Record<string, string> = {}

  if (!name) errors.name = 'Enter your full name'
  if (!email || !EMAIL_RE.test(email) || isBlockedEmailDomain(email, settings.blockedDomains)) {
    errors.email = 'Enter your work email address, not a personal one'
  }
  if (!institution) errors.institution = 'Enter your university or institution'
  if (!jobTitle) errors.jobTitle = 'Enter your job title'

  if (Object.keys(errors).length > 0) {
    return Response.json(
      { message: Object.values(errors)[0], errors },
      { status: 400 },
    )
  }

  const nowMs = Date.now()
  const ipHash = clientIpHash(req)
  const fifteenAgo = new Date(nowMs - WINDOW_15_MIN_MS).toISOString()
  const hourAgo = new Date(nowMs - WINDOW_60_MIN_MS).toISOString()

  const [ipCountRes, emailCountRes, latestEmailRes] = await Promise.all([
    req.payload.count({
      collection: 'calculator-codes',
      overrideAccess: true,
      where: {
        and: [{ ipHash: { equals: ipHash } }, { createdAt: { greater_than_equal: fifteenAgo } }],
      },
    }),
    req.payload.count({
      collection: 'calculator-codes',
      overrideAccess: true,
      where: {
        and: [{ email: { equals: email } }, { createdAt: { greater_than_equal: hourAgo } }],
      },
    }),
    req.payload.find({
      collection: 'calculator-codes',
      depth: 0,
      limit: 1,
      sort: '-createdAt',
      overrideAccess: true,
      where: { email: { equals: email } },
    }),
  ])

  if (ipCountRes.totalDocs >= MAX_CODE_PER_15M_IP) {
    return Response.json(
      { message: 'Too many code requests from this network. Wait a few minutes and try again.' },
      { status: 429 },
    )
  }

  if (emailCountRes.totalDocs >= MAX_CODE_PER_60M_EMAIL) {
    return Response.json(
      { message: 'Too many codes sent to this address. Wait up to an hour or contact us directly.' },
      { status: 429 },
    )
  }

  const latest = latestEmailRes.docs?.[0] as { resendAfter?: string } | undefined
  if (latest?.resendAfter) {
    const resendAtMs = new Date(latest.resendAfter).getTime()
    if (resendAtMs > nowMs) {
      const waitSeconds = Math.max(1, Math.ceil((resendAtMs - nowMs) / 1000))
      return Response.json(
        {
          message: `You can request a new code in ${waitSeconds} seconds.`,
          retryAfterSeconds: waitSeconds,
        },
        { status: 429 },
      )
    }
  }

  const code = String(randomInt(100000, 1000000))
  const codeHash = hashVerificationCode(code, email)
  const expiresAt = new Date(nowMs + CODE_TTL_MS).toISOString()
  const resendAfter = new Date(nowMs + RESEND_COOLDOWN_MS).toISOString()

  await req.payload.create({
    collection: 'calculator-codes',
    overrideAccess: true,
    data: {
      email,
      codeHash,
      details: { name, email, institution, jobTitle },
      expiresAt,
      attemptsLeft: MAX_CODE_ATTEMPTS,
      resendAfter,
      ipHash,
    },
  })

  await req.payload.sendEmail({
    to: email,
    subject: `Your SAMS Pay savings calculator code: ${code}`,
    text: `Hi ${name.split(/\s+/)[0] || 'there'},\n\nYour six-digit verification code for the SAMS Pay savings calculator is: ${code}\n\nIt expires in 10 minutes.\n\nIf you did not request this, you can safely ignore this email.`,
    html: `<p>Hi ${name.split(/\s+/)[0] || 'there'},</p><p>Your six-digit verification code for the SAMS Pay savings calculator is: <strong>${code}</strong></p><p>It expires in 10 minutes.</p>`,
    headers: emailMetaHeaders({ kind: 'code' }),
  })

  return Response.json({
    ok: true,
    email,
    resendAfterSeconds: 60,
    expiresInMinutes: 10,
  })
}

export async function calculatorVerifyHandler(req: PayloadRequest): Promise<Response> {
  const nowMs = Date.now()
  const ipHash = clientIpHash(req)
  if (!recordVerifyAttempt(ipHash, nowMs)) {
    return Response.json(
      { message: 'Too many verification attempts. Please wait a few minutes and try again.' },
      { status: 429 },
    )
  }

  const body = await readJsonBody(req)
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const code = typeof body.code === 'string' ? body.code.trim() : ''

  if (!email || !EMAIL_RE.test(email) || !CODE_RE.test(code)) {
    return Response.json(
      { message: "That code isn't right. Check the email and try again." },
      { status: 400 },
    )
  }

  const found = await req.payload.find({
    collection: 'calculator-codes',
    depth: 0,
    limit: 1,
    sort: '-createdAt',
    overrideAccess: true,
    where: { email: { equals: email } },
  })

  const doc = found.docs?.[0] as
    | {
        id: string
        codeHash: string
        expiresAt: string
        attemptsLeft: number
        verifiedAt?: string | null
        details?: { name?: string; email?: string; institution?: string; jobTitle?: string }
      }
    | undefined

  if (!doc) {
    return Response.json(
      { message: "That code isn't right. Check the email and try again." },
      { status: 400 },
    )
  }

  if (new Date(doc.expiresAt).getTime() <= nowMs) {
    return Response.json(
      { message: 'This verification code has expired. Request a new code.' },
      { status: 400 },
    )
  }

  if (doc.attemptsLeft <= 0) {
    return Response.json(
      { message: 'No attempts left for this code. Request a new code.', attemptsLeft: 0 },
      { status: 429 },
    )
  }

  const candidateHash = hashVerificationCode(code, email)
  if (!timingSafeEqualHex(candidateHash, doc.codeHash)) {
    const nextAttempts = Math.max(0, doc.attemptsLeft - 1)
    await req.payload.update({
      collection: 'calculator-codes',
      id: doc.id,
      overrideAccess: true,
      data: { attemptsLeft: nextAttempts },
    })
    return Response.json(
      {
        message: "That code isn't right. Check the email and try again.",
        attemptsLeft: nextAttempts,
      },
      { status: 400 },
    )
  }

  const verifiedAt = new Date(nowMs).toISOString()
  await req.payload.update({
    collection: 'calculator-codes',
    id: doc.id,
    overrideAccess: true,
    data: { verifiedAt },
  })

  const details = {
    name: doc.details?.name ?? '',
    email,
    institution: doc.details?.institution ?? '',
    jobTitle: doc.details?.jobTitle ?? '',
  }

  const session: CalculatorSession = {
    ...details,
    emailVerified: true,
    verifiedAt,
    isDemo: false,
    exp: nowMs + CALCULATOR_SESSION_TTL_MS,
  }

  const token = signCalculatorSession(session)
  return new Response(JSON.stringify({ ok: true, details, verifiedAt }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': buildCalculatorSessionCookie(token),
    },
  })
}

export async function calculatorDemoHandler(req: PayloadRequest): Promise<Response> {
  if (process.env.NODE_ENV === 'production') {
    return new Response(null, { status: 404 })
  }

  const body = await readJsonBody(req)
  const nowMs = Date.now()
  const details = {
    name: typeof body.name === 'string' && body.name.trim() ? body.name.trim() : 'Alex Morgan',
    email:
      typeof body.email === 'string' && body.email.trim()
        ? body.email.trim().toLowerCase()
        : 'a.morgan@northbridge.ac.uk',
    institution:
      typeof body.institution === 'string' && body.institution.trim()
        ? body.institution.trim()
        : 'University of Northbridge',
    jobTitle:
      typeof body.jobTitle === 'string' && body.jobTitle.trim()
        ? body.jobTitle.trim()
        : 'Head of International Operations',
  }

  const session: CalculatorSession = {
    ...details,
    emailVerified: false,
    verifiedAt: new Date(nowMs).toISOString(),
    isDemo: true,
    exp: nowMs + CALCULATOR_SESSION_TTL_MS,
  }

  const token = signCalculatorSession(session)
  return new Response(JSON.stringify({ ok: true, demo: true, details }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': buildCalculatorSessionCookie(token, false),
    },
  })
}

export async function calculatorEnquiryHandler(req: PayloadRequest): Promise<Response> {
  const rawCookie = readCookieValue(req.headers.get('cookie'), CALCULATOR_SESSION_COOKIE)
  const session = verifyCalculatorSession(rawCookie)
  if (!session) {
    return Response.json(
      { message: 'Verify your work email address before saving your estimate.' },
      { status: 401 },
    )
  }

  const body = await readJsonBody(req)
  const settings = await getCalculatorSettings(req.payload)
  const snapshot = toSettingsSnapshot(settings)

  const country = typeof body.country === 'string' && body.country.trim() ? body.country.trim() : 'United Kingdom'
  const currency = typeof body.currency === 'string' && body.currency.trim() ? body.currency.trim().toUpperCase() : 'GBP'
  const rawInputs = (body.inputs && typeof body.inputs === 'object' ? body.inputs : {}) as Partial<CalculatorInputs>
  const sanitizedInputs = sanitizeCalculatorInputs(rawInputs, settings, currency)
  // Results are ALWAYS recomputed on the server; client figures are ignored (E5, CA-9).
  const results = calculateSavings(sanitizedInputs, snapshot)

  const askedForRaw = typeof body.askedFor === 'string' ? body.askedFor : 'none'
  const askedFor: CalculatorAskedFor = (CALCULATOR_ASKED_FOR as readonly string[]).includes(
    askedForRaw,
  )
    ? (askedForRaw as CalculatorAskedFor)
    : 'none'

  if (!session.emailVerified || session.isDemo) {
    return Response.json({
      ok: true,
      saved: false,
      enquiryId: null,
      results,
      settingsSnapshot: snapshot,
    })
  }

  const existingId = typeof body.enquiryId === 'string' ? body.enquiryId.trim() : ''
  if (existingId) {
    const existing = await req.payload
      .findByID({
        collection: 'calculator-enquiries',
        id: existingId,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null)

    if (existing && String((existing as { email?: string }).email ?? '') === session.email) {
      const updated = await req.payload.update({
        collection: 'calculator-enquiries',
        id: existingId,
        overrideAccess: true,
        data: {
          country,
          currency,
          inputs: sanitizedInputs,
          results,
          settingsSnapshot: snapshot,
          askedFor,
        },
      })
      return Response.json({
        ok: true,
        saved: true,
        enquiryId: updated.id,
        results,
        settingsSnapshot: snapshot,
      })
    }
  }

  const created = await req.payload.create({
    collection: 'calculator-enquiries',
    overrideAccess: true,
    data: {
      name: session.name,
      email: session.email,
      emailVerified: true,
      verifiedAt: session.verifiedAt,
      institution: session.institution,
      jobTitle: session.jobTitle,
      country,
      currency,
      inputs: sanitizedInputs,
      results,
      settingsSnapshot: snapshot,
      askedFor,
      ipHash: clientIpHash(req),
    },
  })

  return Response.json(
    {
      ok: true,
      saved: true,
      enquiryId: created.id,
      results,
      settingsSnapshot: snapshot,
    },
    { status: 201 },
  )
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '')
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

export function buildCalculatorEnquiriesFilterWhere(params: URLSearchParams) {
  const clauses: Array<Record<string, unknown>> = []
  const country = params.get('country')?.trim()
  const institution = params.get('institution')?.trim()
  const from = params.get('from')?.trim()
  const to = params.get('to')?.trim()

  if (country) clauses.push({ country: { equals: country } })
  if (institution) clauses.push({ institution: { contains: institution } })
  if (from) clauses.push({ createdAt: { greater_than_equal: `${from}T00:00:00.000Z` } })
  if (to) clauses.push({ createdAt: { less_than_equal: `${to}T23:59:59.999Z` } })

  return clauses.length ? { and: clauses } : undefined
}

export async function exportCalculatorEnquiriesHandler(req: PayloadRequest): Promise<Response> {
  await requirePermission('calculatorEnquiries.export', req)

  const url = new URL(req.url || 'http://localhost/api/calculator-enquiries/export')
  const where = buildCalculatorEnquiriesFilterWhere(url.searchParams)

  const found = await req.payload.find({
    collection: 'calculator-enquiries',
    depth: 0,
    limit: 5000,
    sort: '-createdAt',
    overrideAccess: true,
    where: where as never,
  })

  const header = [
    'Date and time',
    'Name',
    'Work email',
    'Email verified',
    'Verified on',
    'Institution',
    'Job title',
    'Country',
    'Currency',
    'Calculator inputs',
    'Estimated annual claims',
    'Hours released',
    'Equivalent staff cost',
    'Asked for',
    'Benchmark',
  ]

  const rows = (found.docs as unknown as Array<Record<string, unknown>>).map((doc) => {
    const inputs = (doc.inputs ?? {}) as Record<string, unknown>
    const results = (doc.results ?? {}) as Record<string, unknown>
    const snap = (doc.settingsSnapshot ?? {}) as Record<string, unknown>
    const inputSummary = `${inputs.newStudents ?? 0} students · ${inputs.agentPct ?? 0}% agent · ${inputs.additionalClaims ?? 0} addl · ${inputs.minutesPerClaim ?? 0} min · ${inputs.hourlyCost ?? 'n/a'}`
    return [
      doc.createdAt ?? '',
      doc.name ?? '',
      doc.email ?? '',
      doc.emailVerified ? 'Yes' : 'No',
      doc.verifiedAt ?? '',
      doc.institution ?? '',
      doc.jobTitle ?? '',
      doc.country ?? '',
      doc.currency ?? '',
      inputSummary,
      results.estimatedAnnualClaims ?? '',
      results.staffTimeReleasedHours ?? '',
      results.equivalentStaffCost ?? '',
      doc.askedFor ?? 'none',
      `${snap.benchmarkRatePct ?? ''}%`,
    ]
  })

  const csv = [header, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n')

  await writeAudit(req, {
    action: 'export',
    entityType: 'calculator-enquiries',
    entityLabel: `Calculator enquiries (${rows.length})`,
    detail: `Exported ${rows.length} rows`,
  })

  return new Response(`${csv}\r\n`, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="calculator-enquiries.csv"',
    },
  })
}

export async function resetCalculatorSettingsHandler(req: PayloadRequest): Promise<Response> {
  await requirePermission('settings.manage', req)
  const def = defaultCalculatorSettings()

  const updated = await req.payload.updateGlobal({
    slug: 'calculator-settings',
    overrideAccess: true,
    req,
    data: {
      ...def,
      blockedDomains: def.blockedDomains.join('\n'),
    },
  })

  return Response.json({ ok: true, settings: updated })
}

export const calculatorEndpoints: Endpoint[] = [
  { path: '/calculator/code', method: 'post', handler: calculatorCodeHandler },
  { path: '/calculator/verify', method: 'post', handler: calculatorVerifyHandler },
  { path: '/calculator/demo', method: 'post', handler: calculatorDemoHandler },
  { path: '/calculator/enquiry', method: 'post', handler: calculatorEnquiryHandler },
  { path: '/calculator-enquiries/export', method: 'get', handler: exportCalculatorEnquiriesHandler },
  { path: '/calculator-settings/reset', method: 'post', handler: resetCalculatorSettingsHandler },
]
