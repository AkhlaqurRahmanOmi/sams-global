/**
 * Admin Overview data (spec 16, R4). Pure parts (shortcuts, windows, row model) are tested; the loader
 * runs every count with the signed-in user's access (`overrideAccess: false`), never as an admin.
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
    key: 'event',
    title: 'Create an event',
    text: 'A webinar, a fair or your own event.',
    href: '/admin/collections/events/create',
    glyph: '◷',
    permission: 'events.edit',
  },
  {
    key: 'brochure',
    title: 'Replace a brochure',
    text: 'Upload a new PDF for a product brochure.',
    href: '/admin/collections/brochures',
    glyph: '▤',
    permission: 'brochures.edit',
  },
  {
    key: 'copy',
    title: 'Edit website copy',
    text: 'Headings and text on the main pages.',
    href: '/admin/collections/site-pages',
    glyph: '✎',
    permission: 'pages.edit',
  },
  {
    key: 'previews',
    title: 'Update product previews',
    text: 'The “See SAMS in action” samples on the homepage.',
    href: '/admin/globals/product-previews',
    glyph: '▦',
    permission: 'homepage.edit',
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

/** Collections with drafts whose never-published records count as "not published yet". */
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
      label: (n) => `${plural(n, 'event registration', 'event registrations')} in the last ${RECENT_DAYS} days`,
      href: '/admin/collections/registrations',
      tone: 'info',
    },
    {
      key: 'brochure-requests',
      permission: 'brochureRequests.view',
      collection: 'brochure-requests',
      where: { createdAt: { greater_than: w.since } },
      label: (n) => `${plural(n, 'brochure request', 'brochure requests')} in the last ${RECENT_DAYS} days`,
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
      label: (n) => `${plural(n, 'event starts', 'events start')} in the next ${UPCOMING_DAYS} days`,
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

export type OverviewData = {
  shortcuts: Shortcut[]
  attention: AttentionRow[]
  recent: RecentChange[] | null
}

export function auditHref(entityType: unknown, entityId: unknown, action: unknown): string | null {
  if (typeof entityType !== 'string' || typeof entityId !== 'string' || !entityId) return null
  if (typeof action === 'string' && action.endsWith('delete')) return null
  if (entityType.startsWith('global:')) return `/admin/globals/${entityType.slice('global:'.length)}`
  return `/admin/collections/${entityType}/${entityId}`
}

export async function loadOverview(
  payload: Payload,
  user: AccessUser & Record<string, unknown>,
  now = new Date(),
): Promise<OverviewData> {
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
    .map((s, i) => ({ key: s.key, label: s.label(counts[i]), count: counts[i], href: s.href, tone: s.tone }))
    .filter((r) => r.count > 0)

  let recent: RecentChange[] | null = null
  if (can(user, 'audit.view')) {
    const res = await payload
      .find({
        collection: 'audit-log',
        limit: 8,
        sort: '-createdAt',
        depth: 0,
        overrideAccess: false,
        user,
      })
      .catch(() => null)
    recent = (res?.docs ?? []).map((d) => {
      const row = d as unknown as Record<string, unknown>
      return {
        id: String(row.id),
        item: typeof row.entityLabel === 'string' && row.entityLabel ? row.entityLabel : String(row.entityType ?? ''),
        href: auditHref(row.entityType, row.entityId, row.action),
        who: typeof row.userEmail === 'string' ? row.userEmail : '',
        when: typeof row.createdAt === 'string' ? row.createdAt : '',
        action: typeof row.action === 'string' ? row.action : '',
      }
    })
  }

  return { shortcuts: shortcutsFor(user), attention, recent }
}
