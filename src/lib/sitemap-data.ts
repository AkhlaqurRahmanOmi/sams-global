import type { MetadataRoute } from 'next'

import { SAMS_CALCULATOR_PATH } from './calculator/formulas'
import { CRM_PRICING_PATH, CRM_SLUG, CRM_TRIAL_PATH } from './crm-pricing/routes'
import { isEmailSenderConfigured } from './email/adapter'
import { POLICIES } from './policies'
import { getPayloadClient } from './payload'
import { canonicalPath } from './seo'

/** Built-in routes (spec 14). Products, events and brochures come from the CMS. */
export const STATIC_ROUTES = [
  '/',
  '/institutions/',
  '/agencies/',
  '/about/',
  '/events-and-insights/',
  '/brochures/',
  '/contact/',
  '/book-a-demo/',
  // Spec 19 Stage G.
  '/what-our-partners-say/',
] as const

export interface SitemapRecord {
  path: string
  updatedAt?: string | null
}

/** Published records only; archived events and articles (which link out) are left out. */
export async function getSitemapRecords(): Promise<SitemapRecord[]> {
  const payload = await getPayloadClient()
  const published = { _status: { equals: 'published' } } as const

  const [products, events, brochures, crmPricing, createdPages] = await Promise.all([
    payload.find({
      collection: 'products',
      depth: 0,
      draft: false,
      limit: 100,
      pagination: false,
      select: { slug: true, updatedAt: true },
      where: published,
    }),
    payload.find({
      collection: 'events',
      depth: 0,
      draft: false,
      limit: 500,
      pagination: false,
      select: { slug: true, updatedAt: true },
      where: {
        and: [
          published,
          { type: { equals: 'event' } },
          { archived: { not_equals: true } },
        ],
      },
    }),
    payload.find({
      collection: 'brochures',
      depth: 0,
      draft: false,
      limit: 100,
      pagination: false,
      select: { slug: true, updatedAt: true },
      where: published,
    }),
    payload.findGlobal({ slug: 'crm-pricing', depth: 0, draft: false }).catch(() => null),
    payload.find({
      collection: 'pages',
      depth: 0,
      draft: false,
      limit: 500,
      pagination: false,
      select: { slug: true, updatedAt: true },
      where: {
        and: [
          published,
          { archived: { not_equals: true } },
          { replacementOf: { exists: false } },
        ],
      },
    }),
  ])

  // Spec 18 (CL-2): the CRM pricing and trial pages exist while the product and the pricing are published.
  const crm = products.docs.find((doc) => doc.slug === CRM_SLUG)
  const crmPages: SitemapRecord[] =
    crm && crmPricing?.plans?.length
      ? [
          { path: CRM_PRICING_PATH, updatedAt: crmPricing.updatedAt ?? crm.updatedAt },
          { path: CRM_TRIAL_PATH, updatedAt: crmPricing.updatedAt ?? crm.updatedAt },
        ]
      : []

  const pay = products.docs.find((doc) => doc.slug === 'sams-pay')
  const calculatorPages: SitemapRecord[] =
    pay && isEmailSenderConfigured()
      ? [{ path: SAMS_CALCULATOR_PATH, updatedAt: pay.updatedAt }]
      : []

  return [
    ...products.docs.map((doc) => ({ path: `/products/${doc.slug}/`, updatedAt: doc.updatedAt })),
    ...crmPages,
    ...calculatorPages,
    ...events.docs.map((doc) => ({
      path: `/events-and-insights/${doc.slug}/`,
      updatedAt: doc.updatedAt,
    })),
    ...brochures.docs.map((doc) => ({
      path: `/brochures/${doc.slug}/`,
      updatedAt: doc.updatedAt,
    })),
    ...createdPages.docs.map((doc) => ({
      path: `/${doc.slug}/`,
      updatedAt: doc.updatedAt,
    })),
  ]
}

export function toSitemap(origin: string, records: SitemapRecord[]): MetadataRoute.Sitemap {
  const base = origin.replace(/\/+$/, '')
  const all: SitemapRecord[] = [
    ...STATIC_ROUTES.map((path) => ({ path })),
    ...POLICIES.map((policy) => ({ path: policy.route })),
    ...records,
  ]
  const seen = new Set<string>()

  return all.flatMap((record) => {
    const path = canonicalPath(record.path)
    if (seen.has(path)) {
      return []
    }
    seen.add(path)
    return [
      {
        url: `${base}${path}`,
        ...(record.updatedAt ? { lastModified: new Date(record.updatedAt) } : {}),
      },
    ]
  })
}
