import { Gutter } from '@payloadcms/ui'
import type { DocumentViewServerProps, ListViewServerProps } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'
import { getViewAsContext } from '@/lib/admin/viewAsServer'
import {
  CARD_TARGET_COLLECTIONS,
  type CardTargetCollection,
  isCardTargetLive,
} from '@/lib/previews/destination'
import { lexicalToMarkdown } from '@/lib/richtext/paste'
import { SITE_PAGE_KEY_OPTIONS } from '@/payload/fields/hero'

import {
  PreviewCardsClient,
  type MediaPhotoOption,
  type PreviewCardEditorItem,
  type TargetDestinationOption,
} from './PreviewCardsClient'

type CombinedProps = Partial<ListViewServerProps & DocumentViewServerProps>

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

function num(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback
}

function relObj(v: unknown): Record<string, unknown> | null {
  return v && typeof v === 'object' ? (v as Record<string, unknown>) : null
}

function relId(v: unknown): string {
  if (typeof v === 'string' && v.trim()) return v
  const obj = relObj(v)
  return obj && obj.id != null ? String(obj.id) : ''
}

function singleParam(v: unknown): string {
  if (Array.isArray(v)) return typeof v[0] === 'string' ? v[0] : ''
  return typeof v === 'string' ? v : ''
}

/**
 * Custom combined list + editor view for Preview cards (spec 19 AD-3, Task C3).
 */
export async function PreviewCardsView(props: CombinedProps) {
  const req = props.initPageResult?.req
  const payload = props.payload ?? req?.payload
  if (!payload) return null

  const { effectiveUser } = await getViewAsContext(
    payload,
    (props.user ?? req?.user ?? null) as AccessUser | null,
    req?.headers ?? null,
  )

  const canEdit = can(effectiveUser, 'homepage.edit')
  const canPublish = can(effectiveUser, 'homepage.publish')

  const [cardsRes, liveRes, mediaRes, ...targetResults] = await Promise.all([
    payload
      .find({
        collection: 'preview-cards',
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
        collection: 'preview-cards',
        draft: false,
        where: { _status: { equals: 'published' } },
        pagination: false,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null),
    payload
      .find({
        collection: 'media',
        where: { mimeType: { contains: 'image' } },
        sort: '-createdAt',
        limit: 60,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null),
    ...CARD_TARGET_COLLECTIONS.map((coll) =>
      payload
        .find({
          collection: coll,
          draft: true,
          pagination: false,
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null),
    ),
  ])

  const liveSet = new Set(
    (liveRes?.docs ?? [])
      .filter((d) => (d as unknown as { _status?: string })._status === 'published')
      .map((d) => String((d as unknown as { id?: string }).id ?? '')),
  )

  const destinations: TargetDestinationOption[] = []
  CARD_TARGET_COLLECTIONS.forEach((coll, idx) => {
    const res = targetResults[idx]
    for (const doc of res?.docs ?? []) {
      const row = doc as unknown as Record<string, unknown>
      if (coll === 'events' && row.type === 'article') continue
      const label = str(row.title || row.name || row.slug || row.route || row.id)
      const isLive = isCardTargetLive(row as { _status?: string; archived?: boolean })
      destinations.push({
        value: `${coll}:${String(row.id)}`,
        relationTo: coll as CardTargetCollection,
        id: String(row.id),
        label: isLive ? `${label} (${coll})` : `${label} (${coll} · draft)`,
        isLive,
      })
    }
  })

  const photos: MediaPhotoOption[] = (mediaRes?.docs ?? []).map((m) => {
    const row = m as unknown as Record<string, unknown>
    return {
      id: String(row.id),
      label: str(row.filename || row.alt || row.id),
      alt: str(row.alt),
      url: str(row.url).replace(/\/+$/, ''),
    }
  })

  const cards: PreviewCardEditorItem[] = (cardsRes?.docs ?? []).map((c) => {
    const row = c as unknown as Record<string, unknown>
    const id = String(row.id)
    const imgObj = relObj(row.image)
    const cropObj = relObj(row.crop) ?? {}
    const linkObj = relObj(row.link) ?? {}
    const internalObj = relObj(linkObj.internal) ?? {}

    return {
      id,
      name: str(row.name),
      eyebrow: str(row.eyebrow),
      title: str(row.title),
      subtitle: str(row.subtitle),
      details: str(row.details),
      bodyMarkdown: lexicalToMarkdown(row.body),
      imageId: relId(row.image) || null,
      imageUrl: str(imgObj?.url).replace(/\/+$/, ''),
      imageAlt: str(imgObj?.alt),
      cropX: num(cropObj.x, 50),
      cropY: num(cropObj.y, 50),
      cropZoom: num(cropObj.zoom, 1),
      buttonLabel: str(row.buttonLabel),
      linkType: linkObj.type === 'external' ? 'external' : 'internal',
      internalTarget:
        internalObj.relationTo && internalObj.value
          ? `${str(internalObj.relationTo)}:${relId(internalObj.value)}`
          : '',
      externalUrl: str(linkObj.external),
      showOnHome: Boolean(row.showOnHome),
      showOnPages: Array.isArray(row.showOnPages)
        ? row.showOnPages.filter((p): p is string => typeof p === 'string')
        : [],
      sortOrder: num(row.sortOrder, 0),
      archived: Boolean(row.archived),
      status: row._status === 'published' ? 'published' : 'draft',
      hasLive: liveSet.has(id),
    }
  })

  const routeSegs = Array.isArray(props.routeSegments) ? props.routeSegments : []
  const isCreate = routeSegs.includes('create') || singleParam(props.searchParams?.new) === '1'
  const docId = props.doc?.id != null ? String(props.doc.id) : singleParam(props.searchParams?.id)

  const initialSelectedId = isCreate
    ? '__new__'
    : docId && cards.some((c) => c.id === docId)
      ? docId
      : (cards[0]?.id ?? '__new__')

  return (
    <Gutter>
      <PreviewCardsClient
        initialCards={cards}
        initialSelectedId={initialSelectedId}
        photos={photos}
        destinations={destinations}
        pageOptions={SITE_PAGE_KEY_OPTIONS.filter((o) => o.value !== 'home')}
        canEdit={canEdit}
        canPublish={canPublish}
      />
    </Gutter>
  )
}
