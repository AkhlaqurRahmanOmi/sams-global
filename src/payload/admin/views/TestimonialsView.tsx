import { Gutter } from '@payloadcms/ui'
import type { DocumentViewServerProps, ListViewServerProps } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'
import { getViewAsContext } from '@/lib/admin/viewAsServer'

import {
  TestimonialsClient,
  type TestimonialEditorItem,
  type TestimonialOrgOption,
  type TestimonialProductOption,
} from './TestimonialsClient'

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

function extractOrderIds(globalDoc: unknown): string[] {
  const row = globalDoc && typeof globalDoc === 'object' ? (globalDoc as Record<string, unknown>) : null
  if (!row || !Array.isArray(row.order)) return []
  return row.order
    .map((entry) => relId(entry))
    .filter((id): id is string => Boolean(id))
}

function normalizeOrder(knownIds: readonly string[], rawIds: readonly string[]): string[] {
  const knownSet = new Set(knownIds)
  const seen = new Set<string>()
  const out: string[] = []
  for (const id of rawIds) {
    if (knownSet.has(id) && !seen.has(id)) {
      seen.add(id)
      out.push(id)
    }
  }
  for (const id of knownIds) {
    if (!seen.has(id)) {
      seen.add(id)
      out.push(id)
    }
  }
  return out
}

function hasDraftDiff(draft: Record<string, unknown>, live: Record<string, unknown> | null): boolean {
  if (!live || live._status !== 'published') return false
  return (
    str(draft.quote) !== str(live.quote) ||
    relId(draft.organisation) !== relId(live.organisation) ||
    relId(draft.product) !== relId(live.product) ||
    str(draft.reviewState) !== str(live.reviewState) ||
    str(draft.reviewNote) !== str(live.reviewNote) ||
    str(draft.type) !== str(live.type) ||
    str(draft.speakerName) !== str(live.speakerName) ||
    str(draft.speakerRole) !== str(live.speakerRole) ||
    str(draft.youtubeId) !== str(live.youtubeId) ||
    str(draft.duration) !== str(live.duration) ||
    relId(draft.cover) !== relId(live.cover) ||
    str(draft.coverAlt) !== str(live.coverAlt) ||
    str(draft.transcript) !== str(live.transcript) ||
    Boolean(draft.captionsOnYouTube) !== Boolean(live.captionsOnYouTube) ||
    Boolean(draft.archived) !== Boolean(live.archived)
  )
}

/**
 * Custom Testimonials list + editor + draftable order screen (spec 19 AD-7, Task B8).
 */
export async function TestimonialsView(props: CombinedProps) {
  const req = props.initPageResult?.req
  const payload = props.payload ?? req?.payload
  if (!payload) return null

  const { effectiveUser } = await getViewAsContext(
    payload,
    (props.user ?? req?.user ?? null) as AccessUser | null,
    req?.headers ?? null,
  )

  const canEdit = can(effectiveUser, 'pages.edit')
  const canPublish = can(effectiveUser, 'pages.publish')
  const canArchive = canPublish && can(effectiveUser, 'testimonials.archive')

  const [draftRes, liveRes, orgsRes, productsRes, orderDraftDoc, orderLiveDoc] = await Promise.all([
    payload
      .find({
        collection: 'testimonials',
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
        collection: 'testimonials',
        draft: false,
        where: { _status: { equals: 'published' } },
        pagination: false,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null),
    payload
      .find({
        collection: 'organisations',
        draft: true,
        sort: 'name',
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
      .findGlobal({
        slug: 'testimonial-order',
        draft: true,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null),
    payload
      .findGlobal({
        slug: 'testimonial-order',
        draft: false,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null),
  ])

  const liveById = new Map<string, Record<string, unknown>>()
  for (const doc of liveRes?.docs ?? []) {
    const row = doc as unknown as Record<string, unknown>
    if (row.id != null) liveById.set(String(row.id), row)
  }

  const items: TestimonialEditorItem[] = (draftRes?.docs ?? []).map((d) => {
    const row = d as unknown as Record<string, unknown>
    const id = String(row.id)
    const live = liveById.get(id) ?? null
    const org = relObj(row.organisation)
    const logoObj = org ? relObj(org.logo) : null
    const prod = relObj(row.product)
    const cover = relObj(row.cover)
    return {
      id,
      type: row.type === 'video' ? 'video' : 'quote',
      organisationId: relId(row.organisation) ?? '',
      organisationName: str(org?.name),
      organisationLogoUrl: str(logoObj?.url),
      productId: relId(row.product) ?? '',
      productName: str(prod?.name || prod?.title),
      quote: str(row.quote),
      reviewState: row.reviewState === 'approved' ? 'approved' : 'check',
      reviewNote: str(row.reviewNote),
      speakerName: str(row.speakerName),
      speakerRole: str(row.speakerRole),
      youtubeUrl: str(row.youtubeUrl),
      youtubeId: str(row.youtubeId),
      duration: str(row.duration),
      coverId: relId(row.cover) ?? '',
      coverUrl: str(cover?.url).replace(/\/+$/, ''),
      coverAlt: str(row.coverAlt),
      transcript: str(row.transcript),
      captionsOnYouTube: Boolean(row.captionsOnYouTube),
      archived: Boolean(row.archived),
      sortOrder: num(row.sortOrder, 0),
      status: row._status === 'published' ? 'published' : 'draft',
      hasLive: Boolean(live),
      hasPendingChanges: live ? hasDraftDiff(row, live) : false,
      updatedAt: str(row.updatedAt),
    }
  })

  const orgs: TestimonialOrgOption[] = (orgsRes?.docs ?? []).map((o) => {
    const row = o as unknown as Record<string, unknown>
    const logo = relObj(row.logo)
    return {
      id: String(row.id),
      name: str(row.name),
      logoUrl: str(logo?.url),
    }
  })

  const products: TestimonialProductOption[] = (productsRes?.docs ?? []).map((p) => {
    const row = p as unknown as Record<string, unknown>
    return {
      id: String(row.id),
      name: str(row.name || row.title),
    }
  })

  const allIds = items.map((t) => t.id)
  const rawLiveRec =
    orderLiveDoc && typeof orderLiveDoc === 'object'
      ? (orderLiveDoc as unknown as { _status?: string })
      : null
  const rawLiveOrder =
    rawLiveRec && (!rawLiveRec._status || rawLiveRec._status === 'published')
      ? extractOrderIds(orderLiveDoc)
      : []
  const rawDraftOrder = extractOrderIds(orderDraftDoc)

  const publishedOrder = normalizeOrder(allIds, rawLiveOrder.length ? rawLiveOrder : allIds)
  const draftOrder = normalizeOrder(
    allIds,
    rawDraftOrder.length ? rawDraftOrder : publishedOrder,
  )

  const routeSegs = Array.isArray(props.routeSegments) ? props.routeSegments : []
  const isCreateRoute = routeSegs.includes('create') || singleParam(props.searchParams?.new) === '1'
  const createType = singleParam(props.searchParams?.type) === 'video' ? 'video' : 'quote'
  const docId = props.doc?.id != null ? String(props.doc.id) : singleParam(props.searchParams?.id)

  const initialSelectedId = isCreateRoute
    ? '__new__'
    : docId && items.some((t) => t.id === docId)
      ? docId
      : ''

  return (
    <Gutter>
      <TestimonialsClient
        initialItems={items}
        initialPublishedOrder={publishedOrder}
        initialDraftOrder={draftOrder}
        organisations={orgs}
        products={products}
        initialSelectedId={initialSelectedId}
        initialCreateType={createType}
        canEdit={canEdit}
        canPublish={canPublish}
        canArchive={canArchive}
      />
    </Gutter>
  )
}
