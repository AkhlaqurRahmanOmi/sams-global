import { readFileSync } from 'node:fs'
import path from 'node:path'

import { APIError, type CollectionConfig, type GlobalConfig, type PayloadRequest } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { GUIDES, guideById } from '@/lib/admin/help/guides'
import { SEARCH_TRIES, searchGuides } from '@/lib/admin/help/search'
import { buildHeaderState } from '@/lib/admin/header'
import { buildNav, canReadNavKey, entityKey, listedKeys, type NavEntity, OTHER_GROUP_LABEL } from '@/lib/admin/nav'
import { attentionSpecs, auditHref, shortcutsFor, windows } from '@/lib/admin/overview'
import { PAYLOAD_PUBLISH_BUTTON_ID, publishConfirmText } from '@/lib/admin/publish'
import { TIPS } from '@/lib/admin/tips'
import {
  parseViewAsCookie,
  resolveViewAsUser,
  shouldBlockViewAsWrite,
  VIEW_AS_COOKIE,
} from '@/lib/admin/viewAs'
import {
  applyAdminUiToCollection,
  applyAdminUiToGlobal,
  CONFIRM_PUBLISH_COMPONENT,
  LIST_SETTINGS,
} from '@/payload/admin/applyAdminUi'
import { ADMIN_TRANSLATIONS } from '@/payload/admin/translations'
import { viewAsEndpoint } from '@/payload/endpoints/viewAs'

async function allCollections(): Promise<CollectionConfig[]> {
  return [
    (await import('@/payload/collections/PreviewCards')).PreviewCards,
    (await import('@/payload/collections/Statistics')).Statistics,
    (await import('@/payload/collections/PlacementSlots')).PlacementSlots,
    (await import('@/payload/collections/SitePages')).SitePages,
    (await import('@/payload/collections/Pages')).Pages,
    (await import('@/payload/collections/Products')).Products,
    (await import('@/payload/collections/Organisations')).Organisations,
    (await import('@/payload/collections/Testimonials')).Testimonials,
    (await import('@/payload/collections/Events')).Events,
    (await import('@/payload/collections/Registrations')).Registrations,
    (await import('@/payload/collections/EmailLog')).EmailLog,
    (await import('@/payload/collections/EmailReminders')).EmailReminders,
    (await import('@/payload/collections/Brochures')).Brochures,
    (await import('@/payload/collections/BrochureFiles')).BrochureFiles,
    (await import('@/payload/collections/BrochureVersions')).BrochureVersions,
    (await import('@/payload/collections/BrochureRequests')).BrochureRequests,
    (await import('@/payload/collections/Submissions')).Submissions,
    (await import('@/payload/collections/CrmTrials')).CrmTrials,
    (await import('@/payload/collections/CalculatorCodes')).CalculatorCodes,
    (await import('@/payload/collections/CalculatorEnquiries')).CalculatorEnquiries,
    (await import('@/payload/collections/Media')).Media,
    (await import('@/payload/collections/Users')).Users,
    (await import('@/payload/collections/Roles')).Roles,
    (await import('@/payload/collections/AuditLog')).AuditLog,
  ]
}

async function allGlobals(): Promise<GlobalConfig[]> {
  return [
    (await import('@/payload/globals/ProductPreviews')).ProductPreviews,
    (await import('@/payload/globals/HomepageFeature')).HomepageFeature,
    (await import('@/payload/globals/TestimonialOrder')).TestimonialOrder,
    (await import('@/payload/globals/CrmPricing')).CrmPricing,
    (await import('@/payload/globals/CalculatorSettings')).CalculatorSettings,
    (await import('@/payload/globals/SiteSettings')).SiteSettings,
    (await import('@/payload/globals/Navigation')).Navigation,
  ]
}

function hasDrafts(v: unknown): boolean {
  return Boolean(v && typeof v === 'object' && (v as { drafts?: unknown }).drafts)
}

const admin = { id: 'u-admin', role: { id: 'r-admin', name: 'Administrator', fullAccess: true }, accountStatus: 'active' }
const brochuresOnly = {
  id: 'u-brochures',
  role: { id: 'r-brochures', name: 'Brochures editor', permissions: ['brochures.publish'] },
  accountStatus: 'active',
}

describe('header & demo banner (AD-S1, AD-S6, A4)', () => {
  it('omits the demo pill and banner when NODE_ENV is production', () => {
    expect(buildHeaderState({ nodeEnv: 'production' }).showDemo).toBe(false)
    expect(buildHeaderState({ nodeEnv: 'development' }).showDemo).toBe(true)
    expect(buildHeaderState({ nodeEnv: 'test' }).showDemo).toBe(true)
  })

  it('chooses the screen-specific View link', () => {
    expect(buildHeaderState({ globalSlug: 'product-previews' }).viewLink).toEqual({
      label: 'View live site',
      href: '/',
    })
    expect(buildHeaderState({ collectionSlug: 'testimonials' }).viewLink).toEqual({
      label: 'View What our Partners Say',
      href: '/what-our-partners-say/',
    })
    expect(buildHeaderState({ collectionSlug: 'organisations' }).viewLink).toEqual({
      label: 'View About page',
      href: '/about/',
    })
    expect(buildHeaderState({ segments: ['calculator-enquiries'] }).viewLink).toEqual({
      label: 'View the calculator',
      href: '/products/sams-pay/savings-calculator/',
    })
    expect(buildHeaderState().viewLink).toEqual({ label: 'View website', href: '/' })
  })
})

describe('sidebar model (AD-S2, AD-S3, P-7, A5)', () => {
  it('accounts for every configured collection and global exactly once', async () => {
    const keys = [
      ...(await allCollections()).map((c) => `collection:${c.slug}`),
      ...(await allGlobals()).map((g) => `global:${g.slug}`),
    ].sort()
    const listed = listedKeys()
    expect(new Set(listed).size).toBe(listed.length)
    expect([...listed].sort()).toEqual(keys)
  })

  const entities: NavEntity[] = [
    { kind: 'collection', slug: 'events', label: 'Events' },
    { kind: 'collection', slug: 'brochures', label: 'Brochures' },
    { kind: 'global', slug: 'product-previews', label: 'Product previews' },
    { kind: 'collection', slug: 'extra', label: 'Extra' },
  ]

  it('shows only readable entities, in drawn group order, and marks the current one', () => {
    const groups = buildNav({
      entities,
      readable: new Set(['collection:brochures', 'global:product-previews']),
      currentKey: 'collection:brochures',
    })
    expect(groups.map((g) => g.label)).toEqual(['Website content'])
    expect(groups[0].items.map((i) => i.label)).toEqual(['Product previews', 'Brochures'])
    expect(groups[0].items[0]).toMatchObject({ href: '/admin/globals/product-previews', current: false })
    expect(groups[0].items[1]).toMatchObject({ href: '/admin/collections/brochures', current: true })
  })

  it('puts readable entities missing from NAV_GROUPS under Other', () => {
    const groups = buildNav({ entities, readable: new Set(entities.map(entityKey)) })
    expect(groups.at(-1)?.label).toBe(OTHER_GROUP_LABEL)
    expect(groups.at(-1)?.items.map((i) => i.key)).toEqual(['collection:extra'])
  })

  it('shows nothing when nothing is readable', () => {
    expect(buildNav({ entities, readable: new Set() })).toEqual([])
  })

  it('computes role visibility accurately for View as', () => {
    expect(canReadNavKey(brochuresOnly, 'collection:brochures')).toBe(true)
    expect(canReadNavKey(brochuresOnly, 'collection:media')).toBe(true)
    expect(canReadNavKey(brochuresOnly, 'custom:help')).toBe(true)
    expect(canReadNavKey(brochuresOnly, 'collection:events')).toBe(false)
    expect(canReadNavKey(brochuresOnly, 'collection:users')).toBe(false)
  })
})

describe('view as read-only preview (Q-AD-1, A6)', () => {
  const roles = [
    { id: 'r-admin', name: 'Administrator', fullAccess: true },
    { id: 'r-editor', name: 'Content editor', fullAccess: false, permissions: ['brochures.edit'] },
  ]

  it('parses valid cookie ids and ignores invalid ones', () => {
    expect(parseViewAsCookie(`foo=bar; ${VIEW_AS_COOKIE}=r-editor; baz=1`)).toBe('r-editor')
    expect(parseViewAsCookie(`${VIEW_AS_COOKIE}=bad/value`)).toBeNull()
    expect(parseViewAsCookie(null)).toBeNull()
  })

  it('switches effective role only for administrators', () => {
    const switched = resolveViewAsUser(admin, roles, 'r-editor')
    expect(switched.viewingAsRole?.name).toBe('Content editor')
    expect(switched.effectiveUser?.role).toMatchObject({ id: 'r-editor' })

    const denied = resolveViewAsUser(brochuresOnly, roles, 'r-admin')
    expect(denied.viewingAsRole).toBeNull()
    expect(denied.effectiveUser).toBe(brochuresOnly)
  })

  it('blocks writes under view-as and allows reads', () => {
    expect(shouldBlockViewAsWrite({ operation: 'create', realUser: admin, cookieRoleId: 'r-editor' })).toBe(true)
    expect(shouldBlockViewAsWrite({ operation: 'update', realUser: admin, cookieRoleId: 'r-editor' })).toBe(true)
    expect(shouldBlockViewAsWrite({ operation: 'delete', realUser: admin, cookieRoleId: 'r-editor' })).toBe(true)
    expect(shouldBlockViewAsWrite({ operation: 'read', realUser: admin, cookieRoleId: 'r-editor' })).toBe(false)
    expect(shouldBlockViewAsWrite({ operation: 'update', realUser: brochuresOnly, cookieRoleId: 'r-editor' })).toBe(false)
  })

  it('refuses POST /api/admin/view-as for non-administrators and sets HttpOnly cookie for admins', async () => {
    const nonAdminReq = {
      user: { ...brochuresOnly, collection: 'users' },
      context: {},
      headers: new Headers(),
      json: async () => ({ roleId: 'r-editor' }),
    } as unknown as PayloadRequest

    await expect(viewAsEndpoint.handler(nonAdminReq)).rejects.toMatchObject({ status: 403 })

    const adminReq = {
      user: { ...admin, collection: 'users' },
      context: {},
      headers: new Headers(),
      json: async () => ({ roleId: 'r-editor' }),
      payload: {
        findByID: vi.fn().mockResolvedValue({ id: 'r-editor', name: 'Content editor' }),
      },
    } as unknown as PayloadRequest

    const res = await viewAsEndpoint.handler(adminReq)
    expect(res.status).toBe(200)
    expect(res.headers.get('set-cookie')).toContain(`${VIEW_AS_COOKIE}=r-editor`)
    expect(res.headers.get('set-cookie')).toContain('HttpOnly')
  })

  it('refuses collection writes with 403 via applyAdminUiToCollection beforeOperation hook when viewing as', async () => {
    const events = (await import('@/payload/collections/Events')).Events
    const wired = applyAdminUiToCollection(events)
    const guard = wired.hooks?.beforeOperation?.[0]
    expect(guard).toBeDefined()

    const req = {
      user: { ...admin, collection: 'users' },
      context: {},
      headers: new Headers({ cookie: `${VIEW_AS_COOKIE}=r-editor` }),
    } as unknown as PayloadRequest

    await expect(
      guard!({ operation: 'update', req, args: {}, context: {}, collection: wired } as never),
    ).rejects.toBeInstanceOf(APIError)

    await expect(
      guard!({ operation: 'read', req, args: {}, context: {}, collection: wired } as never),
    ).resolves.toBeUndefined()
  })
})

describe('overview (AD-1, A8)', () => {
  it('filters shortcuts by permission', () => {
    expect(shortcutsFor(admin).map((s) => s.key)).toEqual(['homepage-feature', 'brochure', 'event', 'copy'])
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

  it('links audit rows to the record or custom screen unless deleted', () => {
    expect(auditHref('events', 'abc', 'publish')).toBe('/admin/collections/events/abc')
    expect(auditHref('global:homepage-feature', 'homepage-feature', 'publish')).toBe('/admin/homepage-feature')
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
      expect(
        href === '/admin' ||
          href === '/admin/homepage-feature' ||
          (col && slugs.has(col)) ||
          (glob && globals.has(glob)),
        href,
      ).toBeTruthy()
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
      'homepage-feature',
    ]
    for (const slug of contentSlugs) {
      expect(TIPS[slug], slug).toBeDefined()
      expect(guideById(TIPS[slug].guide), slug).toBeDefined()
    }
  })
})

describe('config wiring (R6, R7, confirmations)', () => {
  it('adds the confirm-before-publish button and view-as guard to every collection and global with drafts', async () => {
    for (const c of (await allCollections()).map(applyAdminUiToCollection)) {
      const button = c.admin?.components?.edit?.PublishButton
      if (hasDrafts(c.versions)) expect(button, c.slug).toBe(CONFIRM_PUBLISH_COMPONENT)
      else expect(button, c.slug).toBeUndefined()
      if (TIPS[c.slug]) expect(c.admin?.components?.Description, c.slug).toBeDefined()
      expect(c.defaultSort ?? c.admin?.defaultColumns, c.slug).toBeDefined()
      expect(c.hooks?.beforeOperation?.length, c.slug).toBeGreaterThan(0)
    }
    const wiredGlobals = (await allGlobals()).map(applyAdminUiToGlobal)
    const previews = wiredGlobals.find((g) => g.slug === 'product-previews')
    const hf = wiredGlobals.find((g) => g.slug === 'homepage-feature')
    expect(previews?.admin?.components?.elements?.PublishButton).toBe(CONFIRM_PUBLISH_COMPONENT)
    expect(hf?.admin?.components?.elements?.PublishButton).toBe(CONFIRM_PUBLISH_COMPONENT)
    for (const g of wiredGlobals) {
      expect(g.hooks?.beforeOperation?.length, g.slug).toBeGreaterThan(0)
    }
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
