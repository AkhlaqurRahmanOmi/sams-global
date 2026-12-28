import { describe, expect, it } from 'vitest'

import {
  cardTargetHref,
  isAllowedRichTextHref,
  isCardTargetLive,
  isHttpsUrl,
  unpublishedTargetMessage,
} from '@/lib/previews/destination'
import { payFigures } from '@/lib/previews/figures'
import { PREVIEW_SEED } from '@/lib/previews/seed'
import { statusTone } from '@/lib/previews/tone'
import { PREVIEW_ORDER } from '@/lib/previews/types'
import { buildPreviewView, dwell, stepDelay } from '@/lib/previews/view'

describe('payFigures (counted from rows, never stored)', () => {
  it('counts the total, then each status in first-seen order, case-insensitive', () => {
    expect(
      payFigures([
        { status: 'Matched' },
        { status: 'In review' },
        { status: 'matched' },
        { status: 'MATCHED' },
        { status: 'Dispute' },
      ]),
    ).toEqual([
      { value: '5', label: 'Claims checked' },
      { value: '3', label: 'Matched' },
      { value: '1', label: 'In review' },
      { value: '1', label: 'Dispute' },
    ])
  })

  it('labels blank statuses and handles no rows', () => {
    expect(payFigures([{ status: ' ' }])).toEqual([
      { value: '1', label: 'Claims checked' },
      { value: '1', label: 'No status' },
    ])
    expect(payFigures([])).toEqual([{ value: '0', label: 'Claims checked' }])
  })
})

describe('statusTone', () => {
  it('matches whole words, case-insensitive', () => {
    expect(statusTone('Matched')).toBe('ok')
    expect(statusTone('Offer received')).toBe('ok')
    expect(statusTone('Dispute')).toBe('alert')
    expect(statusTone('In review')).toBe('review')
    expect(statusTone('Renewal due')).toBe('review')
    expect(statusTone('Application in progress')).toBe('info')
    expect(statusTone('New enquiry')).toBe('neutral')
    expect(statusTone('Unmatched')).toBe('neutral')
    expect(statusTone(null)).toBe('neutral')
  })
})

describe('buildPreviewView', () => {
  it('final state shows every row with its real status and the counted figures', () => {
    const v = buildPreviewView('pay', PREVIEW_SEED)
    expect(v.rows).toHaveLength(5)
    expect(v.rows.map((r) => r.pills[0].text)).toEqual([
      'Matched',
      'In review',
      'Matched',
      'Matched',
      'Dispute',
    ])
    expect(v.figures[0]).toEqual({ value: '5', label: 'Claims checked' })
    expect(v.progress).toBe(100)
    expect(v.chip).toEqual({ text: 'Verification complete', tone: 'ok' })
  })

  it('Pay step 0 shows every claim awaiting check', () => {
    const v = buildPreviewView('pay', PREVIEW_SEED, 0)
    expect(v.rows.every((r) => r.pills[0].text === 'Awaiting check')).toBe(true)
    expect(v.chip?.tone).toBe('start')
    expect(v.progress).toBe(0)
  })

  it('Planner adds activities step by step and totals the cost', () => {
    const v = buildPreviewView('planner', PREVIEW_SEED, 2)
    expect(v.rows.filter((r) => !r.dim)).toHaveLength(2)
    expect(v.figures[2]).toEqual({ value: '£2,070', label: 'estimated cost' })
    expect(v.trip?.approval).toBe('Draft')
    expect(buildPreviewView('planner', PREVIEW_SEED).figures[2].value).toBe('£4,850')
  })

  it('Manage checks agencies one by one and scales the figures', () => {
    const v = buildPreviewView('manage', PREVIEW_SEED, 3)
    expect(v.rows[0].pills.map((p) => p.text)).toEqual(['Active', 'Up to date'])
    expect(v.rows[2].pills[0].text).toBe('Checking…')
    expect(v.figures[0].value).toBe(String(Math.round((124 * 2) / 5)))
  })

  it('CRM brings students in one by one and leaves the figures alone (spec 20 CF-10)', () => {
    const final = buildPreviewView('crm', PREVIEW_SEED)
    const v = buildPreviewView('crm', PREVIEW_SEED, 3)
    expect(v.rows.map((r) => r.dim)).toEqual(final.rows.map((_, i) => i >= 2))
    expect(v.rows[0]).toEqual(final.rows[0])
    expect(v.rows[2].pills[0].text).toBe('Updating…')
    expect(v.figures).toEqual(final.figures)
  })

  it('CRM ends on every student with their stage', () => {
    const final = buildPreviewView('crm', PREVIEW_SEED)
    expect(final.rows.map((r) => [r.dim, r.pills[0].text])).toEqual(
      PREVIEW_SEED.crm.students.slice(0, 5).map((s) => [false, s.stage]),
    )
    expect(final.footnote).toBe('Showing the latest records')
  })

  it('never shows more than 5 rows', () => {
    const six = { ...PREVIEW_SEED, pay: { ...PREVIEW_SEED.pay, claims: [...PREVIEW_SEED.pay.claims, PREVIEW_SEED.pay.claims[0]] } }
    expect(buildPreviewView('pay', six).rows).toHaveLength(5)
  })
})

describe('timing and order', () => {
  it('matches the prototype', () => {
    expect(PREVIEW_ORDER).toEqual(['pay', 'manage', 'planner', 'crm'])
    expect(dwell('pay')).toBe(11000)
    expect(dwell('crm')).toBe(9000)
    expect([1, 2, 3].map(stepDelay)).toEqual([1000, 700, 550])
  })
})

describe('card destinations', () => {
  it('accepts only published, non-archived targets', () => {
    expect(isCardTargetLive({ _status: 'published' })).toBe(true)
    expect(isCardTargetLive({ _status: 'draft' })).toBe(false)
    expect(isCardTargetLive({ _status: 'published', archived: true })).toBe(false)
    expect(isCardTargetLive(null)).toBe(false)
  })

  it('external buttons must be https', () => {
    expect(isHttpsUrl('https://example.com/x')).toBe(true)
    expect(isHttpsUrl('http://example.com')).toBe(false)
    expect(isHttpsUrl('javascript:alert(1)')).toBe(false)
    expect(isHttpsUrl('example.com')).toBe(false)
  })

  it('rich-text links follow FR-PB-12', () => {
    for (const ok of ['https://a.test', 'mailto:a@b.test', 'tel:+44 114 272 5444', '#section', '/about/']) {
      expect(isAllowedRichTextHref(ok)).toBe(true)
    }
    for (const bad of ['http://a.test', 'javascript:alert(1)', '//evil.test', 'ftp://a.test', '']) {
      expect(isAllowedRichTextHref(bad)).toBe(false)
    }
  })

  it('builds target routes and the publish message', () => {
    expect(cardTargetHref('events', { slug: 'icef-berlin-2025' })).toBe('/events-and-insights/icef-berlin-2025/')
    expect(cardTargetHref('site-pages', { route: '/about/' })).toBe('/about/')
    expect(unpublishedTargetMessage('ICEF Berlin')).toContain('"ICEF Berlin", which isn\'t published')
  })
})

describe('revalidation coverage (#18)', async () => {
  const tagHooks = await import('@/payload/hooks/revalidateTag')
  const pageHooks = await import('@/payload/hooks/revalidatePage')
  const productHooks = await import('@/payload/hooks/revalidateProductPage')
  const shellHooks = await import('@/payload/hooks/revalidateSiteShell')
  const mediaHooks = await import('@/payload/hooks/revalidateMedia')
  const previewsGlobal = await import('@/payload/globals/ProductPreviews')
  const known = new Set<unknown>(
    [tagHooks, pageHooks, productHooks, shellHooks, mediaHooks]
      .flatMap((mod) => Object.values(mod))
      .filter((value) => typeof value === 'function')
      .concat(previewsGlobal.revalidatePreviews),
  )

  // Collections whose data never appears on a public page (private records and admin data).
  const PRIVATE = new Set(['users', 'roles', 'audit-log', 'submissions', 'registrations', 'brochure-requests'])

  const collections = [
    (await import('@/payload/collections/PreviewCards')).PreviewCards,
    (await import('@/payload/collections/Statistics')).Statistics,
    (await import('@/payload/collections/PlacementSlots')).PlacementSlots,
    (await import('@/payload/collections/SitePages')).SitePages,
    (await import('@/payload/collections/Products')).Products,
    (await import('@/payload/collections/Organisations')).Organisations,
    (await import('@/payload/collections/Testimonials')).Testimonials,
    (await import('@/payload/collections/Events')).Events,
    (await import('@/payload/collections/Brochures')).Brochures,
    (await import('@/payload/collections/BrochureFiles')).BrochureFiles,
    (await import('@/payload/collections/Media')).Media,
  ]
  const globals = [
    previewsGlobal.ProductPreviews,
    (await import('@/payload/globals/SiteSettings')).SiteSettings,
    (await import('@/payload/globals/Navigation')).Navigation,
  ]

  it.each(collections.map((c) => [c.slug, c] as const))(
    '%s revalidates after change and delete',
    (slug, config) => {
      expect(PRIVATE.has(slug)).toBe(false)
      expect(config.hooks?.afterChange?.some((hook) => known.has(hook))).toBe(true)
      expect(config.hooks?.afterDelete?.some((hook) => known.has(hook))).toBe(true)
    },
  )

  it.each(globals.map((g) => [g.slug, g] as const))('%s revalidates after change', (_slug, config) => {
    expect(config.hooks?.afterChange?.some((hook) => known.has(hook))).toBe(true)
  })
})
