/**
 * Admin Overview data (spec 19, AD-1, Q-AD-3, Q-AD-7). Pure parts (shortcuts, windows, row model)
 * are tested; the loader runs counts with the effective user's access (`overrideAccess: false`).
 */
import type { Payload, Where } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'

export type Shortcut = {
  key: string
  title: string
  text: string
  href: string
  glyph: string
  permission: string
}

export const SHORTCUTS: readonly Shortcut[] = [
  {
    key: 'homepage-feature',
    title: 'Update homepage feature',
    text: 'Choose featured upcoming events or set the fallback card.',
    href: '/admin/homepage-feature',
    glyph: '★',
    permission: 'homepage.edit',
  },
  {
    key: 'brochure',
    title: 'Replace a brochure',
    text: 'Upload a new PDF and keep the same page and request history.',
    href: '/admin/collections/brochures',
    glyph: '⇅',
    permission: 'brochures.edit',
  },
  {
    key: 'event',
    title: 'Create an event',
    text: 'Webinars, events we’re attending and our own in-person events.',
    href: '/admin/collections/events/create',
    glyph: '＋',
    permission: 'events.edit',
  },
  {
    key: 'copy',
    title: 'Edit website copy',
    text: 'Headings, copy and actions on the audience pages.',
    href: '/admin/collections/pages',
    glyph: '✎',
    permission: 'pages.edit',
  },
]

export function shortcutsFor(user: AccessUser | null | undefined): Shortcut[] {
  return SHORTCUTS.filter((s) => can(user, s.permission))
}

export const RECENT_DAYS = 7
export const UPCOMING_DAYS = 14
const DAY_MS = 24 * 60 * 60 * 1000

export function windows(now: Date): { since: string; now: string; until: string } {
  return {
    since: new Date(now.getTime() - RECENT_DAYS * DAY_MS).toISOString(),
    now: now.toISOString(),
    until: new Date(now.getTime() + UPCOMING_DAYS * DAY_MS).toISOString(),
  }
}

export const DRAFT_COLLECTIONS: readonly { slug: string; label: string; area: string }[] = [
  { slug: 'site-pages', label: 'Pages', area: 'pages' },
  { slug: 'products', label: 'Products', area: 'pages' },
  { slug: 'organisations', label: 'Partners', area: 'pages' },
  { slug: 'testimonials', label: 'Testimonials', area: 'pages' },
  { slug: 'events', label: 'Events', area: 'events' },
  { slug: 'brochures', label: 'Brochures', area: 'brochures' },
  { slug: 'preview-cards', label: 'Preview cards', area: 'homepage' },
  { slug: 'statistics', label: 'Statistics', area: 'homepage' },
]

export type AttentionRow = {
  key: string
  label: string
  count: number
  href: string
  tone: 'review' | 'info' | 'alert'
}

type CountSpec = {
  key: string
  permission: string
  collection: string
  where: Where
  label: (n: number) => string
  href: string
  tone: AttentionRow['tone']
}

export function attentionSpecs(now: Date): CountSpec[] {
  const w = windows(now)
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
  const drafts: CountSpec[] = DRAFT_COLLECTIONS.map((c) => ({
    key: `drafts:${c.slug}`,
    permission: `${c.area}.edit`,
    collection: c.slug,
    where: { _status: { equals: 'draft' } },
    label: (n) => `${c.label}: ${plural(n, 'draft not published yet', 'drafts not published yet')}`,
    href: `/admin/collections/${c.slug}?where[_status][equals]=draft`,
    tone: 'review',
  }))
  return [
    ...drafts,
    {
      key: 'submissions',
      permission: 'submissions.view',
      collection: 'submissions',
      where: { createdAt: { greater_than: w.since } },
      label: (n) => `${plural(n, 'new enquiry', 'new enquiries')} in the last ${RECENT_DAYS} days`,
      href: '/admin/collections/submissions',
      tone: 'info',
    },
    {
      key: 'registrations',
      permission: 'registrations.view',
      collection: 'registrations',
      where: { createdAt: { greater_than: w.since } },
      label: (n) =>
        `${plural(n, 'event registration', 'event registrations')} in the last ${RECENT_DAYS} days`,
      href: '/admin/collections/registrations',
      tone: 'info',
    },
    {
      key: 'brochure-requests',
      permission: 'brochureRequests.view',
      collection: 'brochure-requests',
      where: { createdAt: { greater_than: w.since } },
      label: (n) =>
        `${plural(n, 'brochure request', 'brochure requests')} in the last ${RECENT_DAYS} days`,
      href: '/admin/collections/brochure-requests',
      tone: 'info',
    },
    {
      key: 'upcoming-events',
      permission: 'events.edit',
      collection: 'events',
      where: {
        and: [
          { startDate: { greater_than_equal: w.now } },
          { startDate: { less_than_equal: w.until } },
          { archived: { not_equals: true } },
        ],
      },
      label: (n) =>
        `${plural(n, 'event starts', 'events start')} in the next ${UPCOMING_DAYS} days`,
      href: '/admin/collections/events',
      tone: 'info',
    },
    {
      key: 'placeholder-stats',
      permission: 'homepage.edit',
      collection: 'statistics',
      where: { illustrative: { equals: true } },
      label: (n) => `${plural(n, 'statistic is', 'statistics are')} still a placeholder`,
      href: '/admin/collections/statistics?where[illustrative][equals]=true',
      tone: 'alert',
    },
  ]
}

export type RecentChange = {
  id: string
  item: string
  href: string | null
  who: string
  when: string
  action: string
}

export type LastPublishInfo = {
  who: string
  when: string
  item: string | null
}

export type HomepageFeatureState = 'published' | 'draft'

export type OverviewData = {
  shortcuts: Shortcut[]
  homepageFeatureState: HomepageFeatureState | null
  lastPublish: LastPublishInfo | null
  attention: AttentionRow[]
  recent: RecentChange[] | null
}

export function auditHref(entityType: unknown, entityId: unknown, action: unknown): string | null {
  if (typeof entityType !== 'string' || typeof entityId !== 'string' || !entityId) return null
  if (typeof action === 'string' && action.endsWith('delete')) return null
  if (entityType === 'global:homepage-feature') return '/admin/homepage-feature'
  if (entityType.startsWith('global:')) return `/admin/globals/${entityType.slice('global:'.length)}`
  return `/admin/collections/${entityType}/${entityId}`
}

function displayWho(row: Record<string, unknown>, userNames: Map<string, string>): string {
  const rel = row.user
  const uid =
    rel && typeof rel === 'object' && 'id' in rel
      ? String((rel as { id: unknown }).id)
      : typeof rel === 'string' || typeof rel === 'number'
        ? String(rel)
        : null
  if (uid && userNames.has(uid)) return userNames.get(uid) ?? ''
  if (rel && typeof rel === 'object' && 'name' in rel && typeof (rel as { name?: unknown }).name === 'string') {
    const n = (rel as { name: string }).name.trim()
    if (n) return n
  }
  return typeof row.userEmail === 'string' ? row.userEmail : ''
}

export async function loadOverview(
  payload: Payload,
  user: AccessUser & Record<string, unknown>,
  now = new Date(),
): Promise<OverviewData> {
  const shortcuts = shortcutsFor(user)
  const specs = attentionSpecs(now).filter((s) => can(user, s.permission))
  const counts = await Promise.all(
    specs.map((s) =>
      payload
        .count({
          collection: s.collection as Parameters<Payload['count']>[0]['collection'],
          where: s.where,
          overrideAccess: false,
          user,
        })
        .then((r) => r.totalDocs)
        .catch(() => 0),
    ),
  )
  const attention: AttentionRow[] = specs
    .map((s, i) => ({
      key: s.key,
      label: s.label(counts[i]),
      count: counts[i],
      href: s.href,
      tone: s.tone,
    }))
    .filter((r) => r.count > 0)

  let homepageFeatureState: HomepageFeatureState | null = null
  if (can(user, 'homepage.edit')) {
    const hf = await payload
      .findGlobal({
        slug: 'homepage-feature' as never,
        draft: true,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null)
    const status = (hf as { _status?: unknown } | null)?._status
    homepageFeatureState = status === 'published' ? 'published' : 'draft'
  }

  const recentPromise = can(user, 'audit.view')
    ? payload
        .find({
          collection: 'audit-log',
          limit: 8,
          sort: '-createdAt',
          depth: 0,
          overrideAccess: false,
          user,
        })
        .catch(() => null)
    : Promise.resolve(null)

  const lastPubPromise = payload
    .find({
      collection: 'audit-log',
      where: { action: { equals: 'publish' } },
      limit: 1,
      sort: '-createdAt',
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null)

  const [recentRes, lastPubRes] = await Promise.all([recentPromise, lastPubPromise])

  const allAuditDocs = [...(recentRes?.docs ?? []), ...(lastPubRes?.docs ?? [])] as unknown as Record<
    string,
    unknown
  >[]
  const userIds = [
    ...new Set(
      allAuditDocs
        .map((r) => (typeof r.user === 'string' || typeof r.user === 'number' ? String(r.user) : null))
        .filter((v): v is string => Boolean(v)),
    ),
  ]
  const userNames = new Map<string, string>()
  if (userIds.length) {
    const usersRes = await payload
      .find({
        collection: 'users',
        where: { id: { in: userIds } },
        pagination: false,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null)
    for (const u of usersRes?.docs ?? []) {
      const row = u as unknown as Record<string, unknown>
      if (typeof row.name === 'string' && row.name.trim()) {
        userNames.set(String(row.id), row.name.trim())
      }
    }
  }

  let lastPublish: LastPublishInfo | null = null
  const pubRow = (lastPubRes?.docs?.[0] as unknown as Record<string, unknown> | undefined) ?? undefined
  if (pubRow) {
    lastPublish = {
      who: displayWho(pubRow, userNames) || 'Staff',
      when: typeof pubRow.createdAt === 'string' ? pubRow.createdAt : '',
      item: typeof pubRow.entityLabel === 'string' && pubRow.entityLabel ? pubRow.entityLabel : null,
    }
  }

  const recent: RecentChange[] | null = recentRes
    ? recentRes.docs.map((d) => {
        const row = d as unknown as Record<string, unknown>
        return {
          id: String(row.id),
          item:
            typeof row.entityLabel === 'string' && row.entityLabel
              ? row.entityLabel
              : String(row.entityType ?? ''),
          href: auditHref(row.entityType, row.entityId, row.action),
          who: displayWho(row, userNames),
          when: typeof row.createdAt === 'string' ? row.createdAt : '',
          action: typeof row.action === 'string' ? row.action : '',
        }
      })
    : null

  return { shortcuts, homepageFeatureState, lastPublish, attention, recent }
}
