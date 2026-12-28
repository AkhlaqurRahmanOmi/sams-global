import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { SAMS_CALCULATOR_PATH } from '@/lib/calculator/formulas'

const mockState = vi.hoisted(() => ({
  getSiteShell: vi.fn(async () => ({
    settings: { seoDefaults: {} },
    productsByAudience: {
      institutions: [{ key: 'pay', slug: 'sams-pay', name: 'SAMS Pay', logo: null }],
      agencies: [],
    },
  })),
  getPayloadClient: vi.fn(async () => ({
    find: vi.fn(async ({ collection }) => {
      if (collection === 'products') {
        return { docs: [{ slug: 'sams-pay', updatedAt: '2026-12-19T00:00:00Z' }] }
      }
      return { docs: [] }
    }),
    findGlobal: vi.fn().mockResolvedValue(null),
  })),
}))

vi.mock('@/lib/site-shell', () => ({ getSiteShell: mockState.getSiteShell }))
vi.mock('@/lib/payload', () => ({ getPayloadClient: mockState.getPayloadClient }))
vi.mock('next/headers', () => ({ cookies: vi.fn(async () => ({ get: () => undefined })) }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))

import { getSitemapRecords } from '@/lib/sitemap-data'
import { generateMetadata } from '@/app/(site)/products/[slug]/savings-calculator/page'

describe('E6 & E10: calculator route metadata, 404 guard, links, and sitemap follow sender config', () => {
  it('omits calculator from sitemap and marks noindex when no email sender is configured', async () => {
    vi.stubEnv('EMAIL_FROM', '')
    vi.stubEnv('MAIL_DRIVER', '')
    try {
      const records = await getSitemapRecords()
      expect(records.some((r) => r.path === SAMS_CALCULATOR_PATH)).toBe(false)

      const meta = await generateMetadata({ params: Promise.resolve({ slug: 'sams-pay' }) })
      expect(meta.robots).toEqual({ index: false, follow: false })

      const crmMeta = await generateMetadata({ params: Promise.resolve({ slug: 'sams-crm' }) })
      expect(crmMeta).toEqual({})
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('includes calculator in sitemap and removes noindex override when email sender is configured', async () => {
    vi.stubEnv('EMAIL_FROM', 'events@samsglobal.co.uk')
    vi.stubEnv('MAIL_DRIVER', 'smtp')
    vi.stubEnv('MAIL_HOST', 'smtp.example.com')
    vi.stubEnv('MAIL_USERNAME', 'user')
    vi.stubEnv('MAIL_PASSWORD', 'pass')
    try {
      const records = await getSitemapRecords()
      expect(records.some((r) => r.path === SAMS_CALCULATOR_PATH)).toBe(true)

      const meta = await generateMetadata({ params: Promise.resolve({ slug: 'sams-pay' }) })
      expect(meta.title).toEqual({ absolute: 'SAMS Pay savings calculator — SAMS Global' })
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('renders unavailable state when sender is unset in prod and toggles SAMS Pay links', async () => {
    const { CalculatorAccess } = await import('@/components/organisms/Calculator')
    const { defaultCalculatorSettings } = await import('@/lib/calculator/settings')
    const { AudienceProducts } = await import(
      '@/components/organisms/AudienceProducts/AudienceProducts'
    )

    const htmlOff = renderToStaticMarkup(
      createElement(CalculatorAccess, {
        settings: defaultCalculatorSettings(),
        emailConfigured: false,
        isDev: false,
        initialSession: null,
      }),
    )
    expect(htmlOff).toContain('temporarily unavailable')
    expect(htmlOff).toContain('Contact the SAMS Pay team')
    expect(htmlOff).not.toContain('Use demo access')

    const sampleItem = {
      id: 'item-1',
      heading: 'SAMS Pay',
      text: 'Verify claims',
      linkLabel: 'Explore SAMS Pay',
      product: {
        id: 'p1',
        key: 'pay',
        slug: 'sams-pay',
        name: 'SAMS Pay',
        href: '/products/sams-pay/',
        audience: 'institutions',
        tagline: 'Verify claims',
        task: 'Verify claims',
        logo: null,
        accent: { main: '#3A718B', text: '#2C5568', tint: '#E7EFF2', line: '#D3E0E6', on: '#FFFFFF' },
      },
    } as never

    const instOff = renderToStaticMarkup(
      createElement(AudienceProducts, {
        heading: 'Our platforms',
        items: [sampleItem],
        action: null,
      }),
    )
    expect(instOff).not.toContain('/products/sams-pay/savings-calculator')
    const instOn = renderToStaticMarkup(
      createElement(AudienceProducts, {
        heading: 'Our platforms',
        items: [sampleItem],
        action: { label: 'SAMS Pay savings calculator', href: SAMS_CALCULATOR_PATH },
      }),
    )
    expect(instOn).toContain('/products/sams-pay/savings-calculator')
  })
})
