import { readFileSync } from 'node:fs'
import path from 'node:path'

import type { CollectionConfig, GlobalConfig } from 'payload'
import { describe, expect, it } from 'vitest'

import { GUIDES, guideById } from '@/lib/admin/help/guides'
import { SEARCH_TRIES, searchGuides } from '@/lib/admin/help/search'
import { buildNav, entityKey, listedKeys, type NavEntity, OTHER_GROUP_LABEL } from '@/lib/admin/nav'
import { attentionSpecs, auditHref, shortcutsFor, windows } from '@/lib/admin/overview'
import { TIPS } from '@/lib/admin/tips'
import {
  applyAdminUiToCollection,
  applyAdminUiToGlobal,
  CONFIRM_PUBLISH_COMPONENT,
  LIST_SETTINGS,
} from '@/payload/admin/applyAdminUi'
import { PAYLOAD_PUBLISH_BUTTON_ID, publishConfirmText } from '@/lib/admin/publish'
import { ADMIN_TRANSLATIONS } from '@/payload/admin/translations'

async function allCollections(): Promise<CollectionConfig[]> {
  return [
    (await import('@/payload/collections/PreviewCards')).PreviewCards,
    (await import('@/payload/collections/Statistics')).Statistics,
    (await import('@/payload/collections/PlacementSlots')).PlacementSlots,
    (await import('@/payload/collections/SitePages')).SitePages,
    (await import('@/payload/collections/Products')).Products,
    (await import('@/payload/collections/Organisations')).Organisations,
    (await import('@/payload/collections/Testimonials')).Testimonials,
    (await import('@/payload/collections/Events')).Events,
    (await import('@/payload/collections/Registrations')).Registrations,
    (await import('@/payload/collections/Brochures')).Brochures,
    (await import('@/payload/collections/BrochureFiles')).BrochureFiles,
    (await import('@/payload/collections/BrochureRequests')).BrochureRequests,
    (await import('@/payload/collections/Submissions')).Submissions,
    (await import('@/payload/collections/CrmTrials')).CrmTrials,
    (await import('@/payload/collections/Media')).Media,
    (await import('@/payload/collections/Users')).Users,
    (await import('@/payload/collections/Roles')).Roles,
    (await import('@/payload/collections/AuditLog')).AuditLog,
  ]
}

async function allGlobals(): Promise<GlobalConfig[]> {
  return [
    (await import('@/payload/globals/ProductPreviews')).ProductPreviews,
    (await import('@/payload/globals/CrmPricing')).CrmPricing,
    (await import('@/payload/globals/SiteSettings')).SiteSettings,
    (await import('@/payload/globals/Navigation')).Navigation,
  ]
}

function hasDrafts(v: unknown): boolean {
  return Boolean(v && typeof v === 'object' && (v as { drafts?: unknown }).drafts)
}

const admin = { role: { fullAccess: true }, accountStatus: 'active' }
const brochuresOnly = { role: { permissions: ['brochures.publish'] }, accountStatus: 'active' }

describe('sidebar model (R3)', () => {
  it('lists every configured collection and global exactly once', async () => {
    const keys = [
      ...(await allCollections()).map((c) => `collection:${c.slug}`),
      ...(await allGlobals()).map((g) => `global:${g.slug}`),
    ].sort()
    expect([...listedKeys()].sort()).toEqual(keys)
  })

  const entities: NavEntity[] = [
    { kind: 'collection', slug: 'events', label: 'Events' },
    { kind: 'collection', slug: 'brochures', label: 'Brochures' },
    { kind: 'global', slug: 'product-previews', label: 'Product previews' },
    { kind: 'collection', slug: 'extra', label: 'Extra' },
  ]

  it('shows only readable entities, in group order, and marks the current one', () => {
    const groups = buildNav({
      entities,
      readable: new Set(['collection:brochures', 'global:product-previews']),
      currentKey: 'collection:brochures',
    })
    expect(groups.map((g) => g.label)).toEqual(['Homepage', 'Brochures'])
    expect(groups[1].items[0]).toMatchObject({
      href: '/admin/collections/brochures',
      current: true,
    })
    expect(groups[0].items[0]).toMatchObject({ href: '/admin/globals/product-previews', current: false })
  })

  it('puts readable entities missing from the groups under Other', () => {
    const groups = buildNav({ entities, readable: new Set(entities.map(entityKey)) })
    expect(groups.at(-1)?.label).toBe(OTHER_GROUP_LABEL)
    expect(groups.at(-1)?.items.map((i) => i.slug)).toEqual(['extra'])
  })

  it('shows nothing when nothing is readable', () => {
    expect(buildNav({ entities, readable: new Set() })).toEqual([])
  })
})

describe('overview (R4)', () => {
  it('filters shortcuts by permission', () => {
    expect(shortcutsFor(admin).map((s) => s.key)).toEqual(['event', 'brochure', 'copy', 'previews'])
    expect(shortcutsFor(brochuresOnly).map((s) => s.key)).toEqual(['brochure'])
    expect(shortcutsFor(null)).toEqual([])
  })

  it('uses 7-day and 14-day windows', () => {
    const w = windows(new Date('2026-12-13T12:00:00Z'))
    expect(w.since).toBe('2026-12-06T12:00:00.000Z')
    expect(w.until).toBe('2026-12-27T12:00:00.000Z')
  })

  it('has a permission and an admin link for every attention row', () => {
    const specs = attentionSpecs(new Date())
    for (const s of specs) {
      expect(s.permission).toMatch(/^[a-zA-Z]+\.[a-z]+$/)
      expect(s.href.startsWith('/admin/collections/')).toBe(true)
    }
    expect(specs.map((s) => s.label(1))).toContain('1 new enquiry in the last 7 days')
    expect(specs.map((s) => s.label(2))).toContain('2 new enquiries in the last 7 days')
  })

  it('links audit rows to the record unless it was deleted', () => {
    expect(auditHref('events', 'abc', 'publish')).toBe('/admin/collections/events/abc')
    expect(auditHref('events', 'abc', 'delete')).toBeNull()
    expect(auditHref('users', 'abc', 'user.delete')).toBeNull()
    expect(auditHref('submissions', '', 'export')).toBeNull()
  })
})

describe('help (R5, R6)', () => {
  it('has unique guide ids and screen links to real admin screens', async () => {
    const ids = GUIDES.map((g) => g.id)
    expect(new Set(ids).size).toBe(ids.length)
    const slugs = new Set((await allCollections()).map((c) => c.slug))
    const globals = new Set((await allGlobals()).map((g) => g.slug))
    for (const g of GUIDES) {
      const href = g.screen.href
      const col = href.match(/^\/admin\/collections\/([a-z-]+)$/)?.[1]
      const glob = href.match(/^\/admin\/globals\/([a-z-]+)$/)?.[1]
      expect(href === '/admin' || (col && slugs.has(col)) || (glob && globals.has(glob)), href).toBeTruthy()
    }
  })

  it('searches every word, ranks title matches first, and says when nothing matches', () => {
    expect(searchGuides('')).toHaveLength(GUIDES.length)
    expect(searchGuides('brochure pdf')[0].id).toBe('brochures-replace')
    expect(searchGuides('PUBLISH').length).toBeGreaterThan(1)
    expect(searchGuides('zzzz-nothing')).toEqual([])
    for (const t of SEARCH_TRIES) expect(searchGuides(t).length, t).toBeGreaterThan(0)
  })

  it('has a screen tip for every content collection and global, each linked to a guide', async () => {
    const contentSlugs = [
      ...(await allCollections()).map((c) => c.slug).filter((s) => s !== 'audit-log'),
      'product-previews',
    ]
    for (const slug of contentSlugs) {
      expect(TIPS[slug], slug).toBeDefined()
      expect(guideById(TIPS[slug].guide), slug).toBeDefined()
    }
  })
})

describe('config wiring (R6, R7, confirmations)', () => {
  it('adds the confirm-before-publish button to every collection and global with drafts', async () => {
    for (const c of (await allCollections()).map(applyAdminUiToCollection)) {
      const button = c.admin?.components?.edit?.PublishButton
      if (hasDrafts(c.versions)) expect(button, c.slug).toBe(CONFIRM_PUBLISH_COMPONENT)
      else expect(button, c.slug).toBeUndefined()
      if (TIPS[c.slug]) expect(c.admin?.components?.Description, c.slug).toBeDefined()
      expect(c.defaultSort ?? c.admin?.defaultColumns, c.slug).toBeDefined()
    }
    const previews = (await allGlobals()).map(applyAdminUiToGlobal).find((g) => g.slug === 'product-previews')
    expect(previews?.admin?.components?.elements?.PublishButton).toBe(CONFIRM_PUBLISH_COMPONENT)
  })

  it('list settings only name collections that exist', async () => {
    const slugs = new Set((await allCollections()).map((c) => c.slug))
    for (const slug of Object.keys(LIST_SETTINGS)) expect(slugs.has(slug), slug).toBe(true)
  })

  it('publish dialog text names the record', () => {
    expect(publishConfirmText('Spring fair')).toEqual({
      title: 'Publish “Spring fair”?',
      text: 'Visitors will see this version straight away.',
    })
    expect(publishConfirmText('  ').title).toBe('Publish this?')
  })

  it('targets the publish button id Payload 3.95 renders', () => {
    const src = readFileSync(
      path.resolve('node_modules/@payloadcms/ui/dist/elements/PublishButton/index.js'),
      'utf8',
    )
    expect(src).toContain(`buttonId: "${PAYLOAD_PUBLISH_BUTTON_ID}"`)
  })

  it('only overrides translation keys Payload has', async () => {
    const { en } = await import('@payloadcms/translations/languages/en')
    const base = en.translations as unknown as Record<string, Record<string, string>>
    for (const [group, keys] of Object.entries(ADMIN_TRANSLATIONS.en)) {
      for (const key of Object.keys(keys)) expect(base[group]?.[key], `${group}:${key}`).toBeTypeOf('string')
    }
  })
})
