import { describe, expect, it } from 'vitest'

import {
  brochureMetaLine,
  emptyLine,
  groupBrochures,
  type PublicBrochure,
} from '@/lib/brochures/groups'
import { formatSize, isPdfSignature } from '@/lib/brochures/pdf'
import { signDownloadToken, verifyDownloadToken } from '@/lib/brochures/token'
import { validateBrochureRequest } from '@/lib/brochures/validate'
import type { ShellProduct } from '@/lib/site-shell'

function makeProduct(key: string, name: string, audience: 'institutions' | 'agencies'): ShellProduct {
  return {
    id: `prod-${key}`,
    key,
    slug: `sams-${key}`,
    name,
    audience,
    task: 'Task',
    href: `/products/sams-${key}`,
    navOrder: 1,
    footerOrder: 1,
    logo: null,
    accent: { main: '#3A718B', text: '#2C5568', tint: '#E7EFF2', line: '#D3E0E6', on: '#FFFFFF' },
    card: { line: '', body: '' },
    preview: { heading: '', text: '', example: '' },
  }
}

function makeBrochure(overrides: Partial<PublicBrochure> = {}): PublicBrochure {
  return {
    id: 'br-1',
    slug: 'sams-pay',
    title: 'SAMS Pay brochure',
    featured: false,
    description: 'Description',
    contents: ['Item 1'],
    product: {
      id: 'prod-pay',
      key: 'pay',
      slug: 'sams-pay',
      name: 'SAMS Pay',
      audience: 'institutions',
      accentMain: '#F88000',
    },
    cover: null,
    hasFile: false,
    fileSizeBytes: null,
    fileSizeLabel: '',
    pageCount: 15,
    edition: 'Product brochure',
    version: 1,
    sortOrder: 10,
    ...overrides,
  }
}

describe('brochure tokens and PDF helpers', () => {
  const secret = 'test-secret-key-for-hmac'

  it('signs and verifies download tokens and rejects tampered, expired, or mismatched slugs', () => {
    const now = 1_700_000_000_000
    const token = signDownloadToken(
      { requestId: 'req-123', slug: 'sams-pay', expiresAt: now + 60_000 },
      secret,
    )

    expect(verifyDownloadToken(token, 'sams-pay', secret, now + 10_000)).toEqual({
      ok: true,
      payload: { requestId: 'req-123', slug: 'sams-pay', expiresAt: now + 60_000 },
    })

    expect(verifyDownloadToken(token, 'sams-pay', secret, now + 60_001)).toEqual({
      ok: false,
      reason: 'expired',
    })

    expect(verifyDownloadToken(token, 'sams-crm', secret, now + 10_000)).toEqual({
      ok: false,
      reason: 'slug',
    })

    const tampered = `${token.slice(0, -1)}${token.endsWith('a') ? 'b' : 'a'}`
    expect(verifyDownloadToken(tampered, 'sams-pay', secret, now + 10_000)).toEqual({
      ok: false,
      reason: 'bad',
    })

    const tamperedMid = `${token.slice(0, token.indexOf('.') + 3)}X${token.slice(token.indexOf('.') + 4)}`
    expect(verifyDownloadToken(tamperedMid, 'sams-pay', secret, now + 10_000)).toEqual({
      ok: false,
      reason: 'bad',
    })
  })

  it('verifies %PDF- magic bytes and formats byte sizes', () => {
    expect(isPdfSignature(Buffer.from('%PDF-1.7\n'))).toBe(true)
    expect(isPdfSignature(Buffer.from('<html>not pdf</html>'))).toBe(false)
    expect(isPdfSignature(Buffer.from('%PDF'))).toBe(false)

    expect(formatSize(24 * 1024 * 1024)).toBe('24 MB')
    expect(formatSize(Math.round(4.3 * 1024 * 1024))).toBe('4.3 MB')
    expect(formatSize(0)).toBe('')
  })
})

describe('brochure grouping, meta line, and request validation', () => {
  it('groups featured and audience brochures and formats missing-product lines', () => {
    const productsByAudience = {
      institutions: [
        makeProduct('pay', 'SAMS Pay', 'institutions'),
        makeProduct('manage', 'SAMS Manage', 'institutions'),
      ],
      agencies: [makeProduct('crm', 'SAMS CRM', 'agencies')],
    }

    const brochures: PublicBrochure[] = [
      makeBrochure({ id: 'g', slug: 'sams-global', featured: true, product: null }),
      makeBrochure({ id: 'p', slug: 'sams-pay' }),
    ]

    const grouped = groupBrochures(brochures, productsByAudience)
    expect(grouped.featured?.slug).toBe('sams-global')
    expect(grouped.institutions.map((b) => b.slug)).toEqual(['sams-pay'])
    expect(grouped.agencies).toEqual([])
    expect(grouped.missingInstitutions).toEqual(['SAMS Manage'])
    expect(grouped.missingAgencies).toEqual(['SAMS CRM'])

    expect(
      emptyLine(
        ['SAMS Manage'],
        'The {name} brochure is on its way.',
        'Brochures for {names} are on their way.',
      ),
    ).toBe('The SAMS Manage brochure is on its way.')

    expect(
      emptyLine(
        ['SAMS Pay', 'SAMS Manage', 'SAMS Planner'],
        'The {name} brochure is on its way.',
        'Brochures for {names} are on their way.',
      ),
    ).toBe('Brochures for SAMS Pay, SAMS Manage and SAMS Planner are on their way.')
  })

  it('formats PDF meta line for missing vs available files', () => {
    expect(brochureMetaLine(makeBrochure({ hasFile: false }))).toBe('PDF to follow')
    expect(
      brochureMetaLine(
        makeBrochure({
          hasFile: true,
          pageCount: 15,
          fileSizeLabel: '4.3 MB',
          edition: 'Product brochure',
        }),
      ),
    ).toBe('PDF · 15 pages · 4.3 MB · Product brochure')
  })

  it('validates brochure request fields with spec messages', () => {
    expect(validateBrochureRequest({ name: '', email: '', organisation: '' })).toEqual({
      ok: false,
      errors: {
        name: 'Enter your name.',
        email: 'Enter your work email.',
        organisation: 'Enter your organisation.',
      },
    })

    expect(
      validateBrochureRequest({
        name: 'Sam',
        email: 'not-an-email',
        organisation: 'Uni',
      }),
    ).toEqual({
      ok: false,
      errors: {
        email: 'Enter an email address like name@university.ac.uk.',
      },
    })

    expect(
      validateBrochureRequest({
        name: 'Sam Smith',
        email: 'sam@university.ac.uk',
        organisation: 'University of York',
      }),
    ).toEqual({
      ok: true,
      data: {
        name: 'Sam Smith',
        email: 'sam@university.ac.uk',
        organisation: 'University of York',
      },
    })
  })
})
