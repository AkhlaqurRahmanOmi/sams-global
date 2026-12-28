import { Gutter } from '@payloadcms/ui'
import type { ListViewServerProps } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'
import type { ExistingPageSlugEntry } from '@/lib/pages/slug'
import { PAGE_STARTERS } from '@/lib/pages/starters'
import { getViewAsContext } from '@/lib/admin/viewAsServer'

import { AdminPageHeader } from '../organisms/AdminPageHeader'
import { type PageListRow, PagesListClient } from './PagesListClient'

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

function normalizeRouteKey(raw: string): string {
  const clean = raw.trim().split('?')[0]?.split('#')[0] ?? ''
  if (!clean.startsWith('/')) return ''
  if (clean === '/') return '/'
  return `/${clean.replace(/^\/+|\/+$/g, '')}/`
}

function addLinkSource(map: Map<string, string[]>, href: unknown, sourceLabel: string) {
  if (typeof href !== 'string') return
  const key = normalizeRouteKey(href)
  if (!key) return
  const existing = map.get(key) ?? []
  if (!existing.includes(sourceLabel)) {
    existing.push(sourceLabel)
    map.set(key, existing)
  }
}

const STARTER_LABELS = new Map<string, string>(PAGE_STARTERS.map((s) => [s.key, s.label]))

/**
 * Custom Pages list view (`F7`): unified built-in `site-pages` and created `pages`, showing links,
 * where each page is linked from, statuses, archived toggle, and page starter creation.
 */
export async function PagesListView({ payload, searchParams, user }: ListViewServerProps) {
  const { effectiveUser } = await getViewAsContext(
    payload,
    (user ?? null) as AccessUser | null,
  )

  const canEdit = can(effectiveUser, 'pages.edit')
  const openCreate = searchParams?.create === '1'

  const [sitePagesRes, createdRes, navGlobal, cardsRes] = await Promise.all([
    payload
      .find({
        collection: 'site-pages',
        sort: 'name',
        pagination: false,
        depth: 0,
        draft: true,
        overrideAccess: false,
        user: effectiveUser ?? undefined,
      })
      .catch(() => null),
    payload
      .find({
        collection: 'pages',
        sort: '-updatedAt',
        pagination: false,
        depth: 0,
        draft: true,
        overrideAccess: false,
        user: effectiveUser ?? undefined,
      })
      .catch(() => null),
    payload.findGlobal({ slug: 'navigation', depth: 0, overrideAccess: true }).catch(() => null),
    payload
      .find({
        collection: 'preview-cards',
        pagination: false,
        depth: 0,
        draft: true,
        overrideAccess: true,
      })
      .catch(() => null),
  ])

  const linkedFromMap = new Map<string, string[]>()
  const nav = (navGlobal ?? {}) as Record<string, unknown>
  if (Array.isArray(nav.main)) {
    for (const item of nav.main as Array<Record<string, unknown>>) {
      addLinkSource(linkedFromMap, item.href, 'Main navigation')
    }
  }
  if (Array.isArray(nav.footerColumns)) {
    for (const col of nav.footerColumns as Array<Record<string, unknown>>) {
      const colName = str(col.heading, 'Footer')
      addLinkSource(linkedFromMap, col.headingHref, `Footer (${colName})`)
      if (Array.isArray(col.links)) {
        for (const link of col.links as Array<Record<string, unknown>>) {
          addLinkSource(linkedFromMap, link.href, `Footer (${colName})`)
        }
      }
    }
  }
  if (Array.isArray(nav.legal)) {
    for (const link of nav.legal as Array<Record<string, unknown>>) {
      addLinkSource(linkedFromMap, link.href, 'Footer legal')
    }
  }

  for (const rawCard of (cardsRes?.docs ?? []) as unknown as Array<Record<string, unknown>>) {
    if (rawCard.archived) continue
    const cardName = str(rawCard.title) || str(rawCard.name) || 'Preview card'
    const link =
      rawCard.link && typeof rawCard.link === 'object'
        ? (rawCard.link as Record<string, unknown>)
        : {}
    const href = link.type === 'external' ? link.external : link.internal
    addLinkSource(linkedFromMap, href, `Card: ${cardName}`)
  }

  const builtInRows: PageListRow[] = (sitePagesRes?.docs ?? []).map((doc: unknown) => {
    const row = doc as unknown as Record<string, unknown>
    const id = String(row.id)
    const route = normalizeRouteKey(str(row.route, '/')) || '/'
    const isDraft = row._status === 'draft'
    return {
      key: `builtin:${id}`,
      id,
      kind: 'builtin',
      title: str(row.name, str(row.key, id)),
      typeLabel: 'Built-in page',
      route,
      linkedFrom: linkedFromMap.get(route) ?? [],
      statusLabel: isDraft ? 'Draft' : 'Published',
      statusTone: isDraft ? 'draft' : 'published',
      isDraft,
      isArchived: false,
      isReplacement: false,
      inNav: false,
      editHref: `/admin/collections/site-pages/${id}`,
    }
  })

  const createdDocs = (createdRes?.docs ?? []) as unknown as Array<Record<string, unknown>>
  const createdById = new Map<string, Record<string, unknown>>()
  for (const d of createdDocs) {
    createdById.set(String(d.id), d)
  }

  const createdRows: PageListRow[] = createdDocs.map((row) => {
    const id = String(row.id)
    const slug = str(row.slug)
    const route = slug ? `/${slug}/` : '/'
    const isArchived = Boolean(row.archived)
    const isDraft = row._status !== 'published'
    const replacementId =
      row.replacementOf && typeof row.replacementOf === 'object' && 'id' in row.replacementOf
        ? String((row.replacementOf as { id: string | number }).id)
        : row.replacementOf != null
          ? String(row.replacementOf)
          : ''
    const replacementTarget = replacementId ? createdById.get(replacementId) : undefined
    const targetSlug = replacementTarget ? str(replacementTarget.slug) : ''
    const starterLabel = STARTER_LABELS.get(str(row.starter)) ?? 'Custom'

    let statusLabel = 'Published'
    let statusTone: PageListRow['statusTone'] = 'published'
    if (isArchived) {
      statusLabel = 'Archived'
      statusTone = 'archived'
    } else if (isDraft) {
      statusLabel = 'Draft'
      statusTone = 'draft'
    }

    const linkedFrom = [...(linkedFromMap.get(route) ?? [])]
    if (row.inNav && !isArchived && !replacementId && !linkedFrom.includes('Main navigation')) {
      linkedFrom.unshift('Main navigation (auto)')
    }

    return {
      key: `created:${id}`,
      id,
      kind: 'created',
      title: str(row.title, slug || id),
      typeLabel: `Created page · ${starterLabel}`,
      route: replacementId ? (targetSlug ? `/${targetSlug}/ (pending)` : '(pending)') : route,
      linkedFrom,
      statusLabel,
      statusTone,
      isDraft,
      isArchived,
      isReplacement: Boolean(replacementId),
      replacementTargetLabel: targetSlug ? `/${targetSlug}/` : undefined,
      inNav: Boolean(row.inNav),
      editHref: `/admin/collections/pages/${id}`,
    }
  })

  const existingPages: ExistingPageSlugEntry[] = createdDocs.map((row) => ({
    id: String(row.id),
    slug: str(row.slug),
    title: str(row.title),
    _status: str(row._status),
    archived: Boolean(row.archived),
    replacementOf:
      row.replacementOf && typeof row.replacementOf === 'object' && 'id' in row.replacementOf
        ? String((row.replacementOf as { id: string | number }).id)
        : row.replacementOf != null
          ? String(row.replacementOf)
          : null,
  }))

  return (
    <Gutter className="c-adm-pages">
      <AdminPageHeader
        title="Pages"
        helpGuide="pages-edit"
        intro="Built-in site pages and custom landing pages. Published custom pages stay live at their web link; archived pages stop appearing and return HTTP 410."
      />
      <PagesListClient
        rows={[...createdRows, ...builtInRows]}
        existingPages={existingPages}
        canEdit={canEdit}
        initialCreateOpen={openCreate}
      />
    </Gutter>
  )
}
