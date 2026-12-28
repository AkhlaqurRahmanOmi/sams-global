import { Gutter } from '@payloadcms/ui'
import type { DocumentViewServerProps, ListViewServerProps } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'
import { formatSize } from '@/lib/brochures/pdf'
import { getViewAsContext } from '@/lib/admin/viewAsServer'

import { BrochuresClient, type BrochureEditorItem, type BrochureRequestItem, type BrochureVersionItem, type ProductOption } from './BrochuresClient'

type CombinedProps = Partial<ListViewServerProps & DocumentViewServerProps>

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

function num(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback
}

function relObj(v: unknown): Record<string, unknown> | null {
  return v && typeof v === 'object' ? (v as Record<string, unknown>) : null
}

function relId(v: unknown): string | null {
  if (typeof v === 'string' && v.trim()) return v
  const obj = relObj(v)
  return obj && obj.id != null ? String(obj.id) : null
}

function singleParam(v: unknown): string {
  if (Array.isArray(v)) return typeof v[0] === 'string' ? v[0] : ''
  return typeof v === 'string' ? v : ''
}

function mediaInfo(v: unknown): { id: string | null; url: string; alt: string } {
  const obj = relObj(v)
  if (!obj) return { id: relId(v), url: '', alt: '' }
  return {
    id: obj.id != null ? String(obj.id) : null,
    url: str(obj.url),
    alt: str(obj.alt),
  }
}

function fileInfo(v: unknown): {
  id: string | null
  filename: string
  filesize: number
  pageCount: number | null
  pageOneCoverId: string | null
  pageOneCoverUrl: string
  updatedAt: string
} {
  const obj = relObj(v)
  if (!obj) {
    return {
      id: relId(v),
      filename: '',
      filesize: 0,
      pageCount: null,
      pageOneCoverId: null,
      pageOneCoverUrl: '',
      updatedAt: '',
    }
  }
  const poc = mediaInfo(obj.pageOneCover)
  return {
    id: obj.id != null ? String(obj.id) : null,
    filename: str(obj.filename),
    filesize: num(obj.filesize, 0),
    pageCount: typeof obj.pageCount === 'number' ? obj.pageCount : null,
    pageOneCoverId: poc.id,
    pageOneCoverUrl: poc.url,
    updatedAt: str(obj.updatedAt),
  }
}

function diffDraftVsLive(draft: Record<string, unknown>, live: Record<string, unknown> | null): boolean {
  if (!live || live._status !== 'published') return false
  return (
    str(draft.title) !== str(live.title) ||
    str(draft.slug) !== str(live.slug) ||
    str(draft.group) !== str(live.group) ||
    str(draft.shortDescription) !== str(live.shortDescription) ||
    str(draft.edition) !== str(live.edition) ||
    Boolean(draft.featured) !== Boolean(live.featured) ||
    Boolean(draft.useCoverFromPdf) !== Boolean(live.useCoverFromPdf) ||
    relId(draft.product) !== relId(live.product) ||
    relId(draft.cover) !== relId(live.cover) ||
    relId(draft.file) !== relId(live.file)
  )
}

/**
 * Unified Brochures screen (spec 19 AD-9, Tasks B4, B6 & B7).
 * Mounted on both `list` and `edit.root` so editors never bounce between separate screens.
 */
export async function BrochuresView(props: CombinedProps) {
  const req = props.initPageResult?.req
  const payload = props.payload ?? req?.payload
  if (!payload) return null

  const { effectiveUser } = await getViewAsContext(
    payload,
    (props.user ?? req?.user ?? null) as AccessUser | null,
    req?.headers ?? null,
  )

  const canEdit = can(effectiveUser, 'brochures.edit')
  const canPublish = can(effectiveUser, 'brochures.publish')
  const canViewRequests = can(effectiveUser, 'brochureRequests.view')
  const canExportRequests = can(effectiveUser, 'brochureRequests.export')

  const [draftRes, liveRes, productsRes, versionsRes, requestsRes] = await Promise.all([
    payload
      .find({
        collection: 'brochures',
        draft: true,
        sort: 'sortOrder',
        pagination: false,
        depth: 2,
        overrideAccess: false,
        user: effectiveUser ?? undefined,
      })
      .catch(() => null),
    payload
      .find({
        collection: 'brochures',
        draft: false,
        where: { _status: { equals: 'published' } },
        pagination: false,
        depth: 1,
        overrideAccess: true,
      })
      .catch(() => null),
    payload
      .find({
        collection: 'products',
        draft: true,
        sort: 'sortOrder',
        pagination: false,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null),
    payload
      .find({
        collection: 'brochure-versions',
        sort: '-version',
        pagination: false,
        depth: 1,
        overrideAccess: true,
      })
      .catch(() => null),
    canViewRequests
      ? payload
          .find({
            collection: 'brochure-requests',
            sort: '-createdAt',
            pagination: false,
            depth: 0,
            overrideAccess: false,
            user: effectiveUser ?? undefined,
          })
          .catch(() => null)
      : Promise.resolve(null),
  ])

  const liveById = new Map<string, Record<string, unknown>>()
  for (const d of liveRes?.docs ?? []) {
    const row = d as unknown as Record<string, unknown>
    if (row.id != null) liveById.set(String(row.id), row)
  }

  const versionsByBrochure = new Map<string, BrochureVersionItem[]>()
  for (const v of versionsRes?.docs ?? []) {
    const row = v as unknown as Record<string, unknown>
    const bid = relId(row.brochure)
    if (!bid) continue
    const f = fileInfo(row.file)
    const list = versionsByBrochure.get(bid) ?? []
    list.push({
      id: String(row.id),
      version: num(row.version, 1),
      filename: f.filename,
      sizeLabel: f.filesize > 0 ? formatSize(f.filesize) : num(row.sizeBytes) > 0 ? formatSize(num(row.sizeBytes)) : '',
      pageCount: typeof row.pageCount === 'number' ? row.pageCount : f.pageCount,
      publishedAt: str(row.publishedAt),
    })
    versionsByBrochure.set(bid, list)
  }

  const requests: BrochureRequestItem[] = (requestsRes?.docs ?? []).map((r) => {
    const row = r as unknown as Record<string, unknown>
    return {
      id: String(row.id),
      brochureId: relId(row.brochure) ?? '',
      brochureVersion: num(row.version, 1),
      name: str(row.name),
      email: str(row.email),
      organisation: str(row.organisation),
      createdAt: str(row.createdAt),
    }
  })

  const brochures: BrochureEditorItem[] = (draftRes?.docs ?? []).map((d) => {
    const row = d as unknown as Record<string, unknown>
    const id = String(row.id)
    const live = liveById.get(id) ?? null
    const cover = mediaInfo(row.cover)
    const pageOne = mediaInfo(row.pageOneCover)
    const file = fileInfo(row.file)
    const liveFile = live ? fileInfo(live.file) : null
    const versionNum = num(row.version, 1)
    const liveVersionNum = live ? num(live.version, versionNum) : null
    const hasPendingChanges = live ? diffDraftVsLive(row, live) : false
    const effectivePageCount =
      typeof row.pageCount === 'number' ? row.pageCount : file.pageCount
    const effectivePageOneId = pageOne.id ?? file.pageOneCoverId
    const effectivePageOneUrl = pageOne.url || file.pageOneCoverUrl

    return {
      id,
      title: str(row.title),
      slug: str(row.slug),
      group: row.group === 'agencies' ? 'agencies' : 'institutions',
      featured: Boolean(row.featured),
      productId: relId(row.product) ?? '',
      shortDescription: str(row.shortDescription),
      edition: str(row.edition),
      sortOrder: num(row.sortOrder, 0),
      status: row._status === 'published' ? 'published' : 'draft',
      hasLive: Boolean(live),
      hasPendingChanges,
      slugLocked: Boolean(live) || row._status === 'published',
      version: versionNum,
      liveVersion: liveVersionNum,
      liveFilename: liveFile?.filename ?? '',
      pageCount: effectivePageCount,
      coverId: cover.id,
      coverUrl: cover.url,
      coverAlt: cover.alt,
      useCoverFromPdf: row.useCoverFromPdf !== false,
      pageOneCoverId: effectivePageOneId,
      pageOneCoverUrl: effectivePageOneUrl,
      fileId: file.id,
      filename: file.filename,
      filesize: file.filesize,
      sizeLabel: file.filesize > 0 ? formatSize(file.filesize) : '',
      pendingPdfReplace: Boolean(liveFile?.id && file.id && liveFile.id !== file.id),
      updatedAt: str(row.updatedAt),
      versions: versionsByBrochure.get(id) ?? [],
    }
  })

  const products: ProductOption[] = (productsRes?.docs ?? []).map((p) => {
    const row = p as unknown as Record<string, unknown>
    return {
      id: String(row.id),
      name: str(row.name || row.title),
      audience: row.audience === 'agencies' ? 'agencies' : 'institutions',
    }
  })

  const routeSegs = Array.isArray(props.routeSegments) ? props.routeSegments : []
  const isCreateRoute = routeSegs.includes('create') || singleParam(props.searchParams?.new) === '1'
  const docId = props.doc?.id != null ? String(props.doc.id) : singleParam(props.searchParams?.id)

  const initialSelectedId = isCreateRoute
    ? '__new__'
    : docId && brochures.some((b) => b.id === docId)
      ? docId
      : (brochures[0]?.id ?? '__new__')

  return (
    <Gutter>
      <BrochuresClient
        initialBrochures={brochures}
        initialRequests={requests}
        products={products}
        initialSelectedId={initialSelectedId}
        canEdit={canEdit}
        canPublish={canPublish}
        canViewRequests={canViewRequests}
        canExportRequests={canExportRequests}
      />
    </Gutter>
  )
}
