import { Gutter, SetStepNav } from '@payloadcms/ui'
import type { DocumentViewServerProps } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'
import { getViewAsContext } from '@/lib/admin/viewAsServer'
import { toCreatedPageContent } from '@/lib/pages/serialize'
import type { ExistingPageSlugEntry } from '@/lib/pages/slug'
import { buildStarterPage } from '@/lib/pages/starters'
import { formatStat, type StatFormat } from '@/lib/statistics/format'

import type { PageBrochureOption, PageMediaOption, PageStatOption } from './BlockEditor'
import { type PageEditorMeta, PagesEditClient } from './PagesEditClient'

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

function relId(v: unknown): string | null {
  if (typeof v === 'string' && v.trim()) return v
  if (v && typeof v === 'object' && 'id' in v && v.id != null) return String(v.id)
  return null
}

/**
 * Custom edit.root view for created Pages (`F8`, FR-PG / FR-PB): Page Builder with live preview,
 * hero crop, section/block editing, and audited lifecycle controls.
 */
export async function PagesEditView({
  doc,
  hasPublishedDoc,
  initPageResult,
  user,
}: DocumentViewServerProps) {
  const { req } = initPageResult
  const payload = req.payload
  const { effectiveUser, viewingAsRole, isAdmin } = await getViewAsContext(
    payload,
    (user ?? req?.user ?? null) as AccessUser | null,
    req?.headers ?? null,
  )

  const canEdit = can(effectiveUser, 'pages.edit')
  const canPublish = can(effectiveUser, 'pages.publish')

  const rawPassed = (doc ?? {}) as Record<string, unknown>
  const docId = rawPassed.id != null ? String(rawPassed.id) : null

  const hydratedDoc = docId
    ? ((await payload
        .findByID({
          collection: 'pages',
          id: docId,
          depth: 2,
          draft: true,
          overrideAccess: false,
          user: effectiveUser ?? undefined,
        })
        .catch(() => rawPassed)) as Record<string, unknown>)
    : null

  const [mediaRes, brochuresRes, statsRes, pagesRes] = await Promise.all([
    payload
      .find({
        collection: 'media',
        sort: '-createdAt',
        limit: 80,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null),
    payload
      .find({
        collection: 'brochures',
        limit: 200,
        depth: 0,
        overrideAccess: true,
        where: { _status: { equals: 'published' } },
      })
      .catch(() => null),
    payload
      .find({
        collection: 'statistics',
        limit: 200,
        depth: 0,
        overrideAccess: true,
        where: {
          and: [{ _status: { equals: 'published' } }, { archived: { not_equals: true } }],
        },
      })
      .catch(() => null),
    payload
      .find({
        collection: 'pages',
        limit: 500,
        depth: 0,
        draft: true,
        overrideAccess: true,
      })
      .catch(() => null),
  ])

  const allPages = (pagesRes?.docs ?? []) as unknown as Array<Record<string, unknown>>
  const pagesById = new Map<string, Record<string, unknown>>()
  for (const p of allPages) {
    pagesById.set(String(p.id), p)
  }

  const replacementTargetId = hydratedDoc ? relId(hydratedDoc.replacementOf) : null
  const replacementTarget = replacementTargetId ? pagesById.get(replacementTargetId) : undefined

  let openReplacementId: string | null = null
  if (docId && !replacementTargetId) {
    const match = allPages.find((p) => relId(p.replacementOf) === docId)
    if (match?.id != null) openReplacementId = String(match.id)
  }

  const initialContent = hydratedDoc
    ? toCreatedPageContent(hydratedDoc)
    : buildStarterPage('blank', 'New landing page', '')

  const metaObj =
    hydratedDoc?.meta && typeof hydratedDoc.meta === 'object'
      ? (hydratedDoc.meta as Record<string, unknown>)
      : {}

  const initialMeta: PageEditorMeta = {
    id: docId,
    status: hydratedDoc?._status === 'published' ? 'published' : 'draft',
    hasPublishedDoc: Boolean(hasPublishedDoc),
    archived: Boolean(hydratedDoc?.archived),
    everPublished: Boolean(hydratedDoc?.everPublished),
    inNav: Boolean(hydratedDoc?.inNav),
    navLabel: str(hydratedDoc?.navLabel),
    replacementOf: replacementTarget
      ? {
          id: String(replacementTarget.id),
          title: str(replacementTarget.title, 'Original page'),
          slug: str(replacementTarget.slug),
        }
      : null,
    openReplacementId,
    metaTitle: str(metaObj.title),
    metaDescription: str(metaObj.description),
  }

  const mediaOptions: PageMediaOption[] = (mediaRes?.docs ?? [])
    .map((m) => {
      const row = m as unknown as Record<string, unknown>
      const url = str(row.url).replace(/\/+$/, '')
      const mime = str(row.mimeType)
      if (!url || (mime && !mime.startsWith('image/'))) return null
      return {
        id: String(row.id),
        url,
        alt: str(row.alt),
        filename: str(row.filename, str(row.id)),
      }
    })
    .filter((v): v is PageMediaOption => Boolean(v))

  const brochures: PageBrochureOption[] = (brochuresRes?.docs ?? []).map((b) => {
    const row = b as unknown as Record<string, unknown>
    return {
      slug: str(row.slug),
      title: str(row.title, str(row.slug)),
    }
  })

  const statistics: PageStatOption[] = (statsRes?.docs ?? []).map((s) => {
    const row = s as unknown as Record<string, unknown>
    const fmt = (str(row.format, 'number') as StatFormat) || 'number'
    const numVal = typeof row.value === 'number' ? row.value : 0
    return {
      id: String(row.id),
      value: formatStat({ value: numVal, format: fmt }),
      label: str(row.label, str(row.key)),
    }
  })

  const existingPages: ExistingPageSlugEntry[] = allPages.map((p) => ({
    id: String(p.id),
    slug: str(p.slug),
    title: str(p.title),
    _status: str(p._status),
    archived: Boolean(p.archived),
    replacementOf: relId(p.replacementOf),
  }))

  return (
    <Gutter className="c-adm-pages">
      <SetStepNav
        nav={[
          { label: 'Pages', url: '/admin/collections/pages' },
          { label: initialContent.title || 'New page' },
        ]}
      />
      <PagesEditClient
        initialContent={initialContent}
        initialMeta={initialMeta}
        mediaOptions={mediaOptions}
        brochures={brochures}
        statistics={statistics}
        existingPages={existingPages}
        canEdit={canEdit}
        canPublish={canPublish}
        isAdmin={isAdmin}
        readOnlyViewAs={Boolean(viewingAsRole)}
      />
    </Gutter>
  )
}
