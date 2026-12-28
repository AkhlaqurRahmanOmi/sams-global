import { unstable_cache } from 'next/cache'

import { SITE_PAGE_KEYS, type SitePageKey } from '@/payload/fields/hero'
import { pageCacheTag } from '@/payload/hooks/revalidatePage'
import { SITE_SHELL_CACHE_TAG } from '@/payload/hooks/revalidateSiteShell'
import {
  BROCHURES_CACHE_TAG,
  EVENTS_CACHE_TAG,
  PREVIEW_CARDS_CACHE_TAG,
} from '@/payload/hooks/revalidateTag'
import type { Media, PreviewCard as PreviewCardDoc } from '@/payload-types'

import { getPayloadClient } from './payload'
import {
  type CardTargetCollection,
  cardTargetHref,
  isCardTargetLive,
  isHttpsUrl,
} from './previews/destination'

/** Published preview cards for one place (spec 15, #28). Cards whose target has died are hidden (FR-PB-9). */

export interface PublicPreviewCard {
  id: string
  eyebrow: string | null
  title: string
  subtitle?: string | null
  details: string[]
  body: PreviewCardDoc['body'] | null
  image: { src: string; width: number; height: number; alt: string } | null
  crop: { x: number; y: number; zoom?: number }
  buttonLabel: string
  href: string
  external: boolean
}

const trimOrNull = (value: string | null | undefined): string | null => value?.trim() || null

function serializeImage(media: string | Media | null | undefined, fallbackAlt: string) {
  if (!media || typeof media === 'string' || !media.url) return null
  const large = media.sizes?.large
  const url = large?.url ?? media.url
  return {
    src: url.replace(/\/+$/, ''),
    width: large?.width ?? (typeof media.width === 'number' ? media.width : 1440),
    height: large?.height ?? (typeof media.height === 'number' ? media.height : 960),
    alt: trimOrNull(media.alt) ?? fallbackAlt,
  }
}

/** Resolve the button href, or null when the target is not live. */
export function resolveCardHref(doc: Pick<PreviewCardDoc, 'link'>): { href: string; external: boolean } | null {
  const link = doc.link
  if (link?.type === 'external') {
    return isHttpsUrl(link.external) ? { href: String(link.external).trim(), external: true } : null
  }
  const internal = link?.internal
  if (!internal || typeof internal.value !== 'object' || internal.value === null) return null
  const target = internal.value as unknown as {
    _status?: string | null
    archived?: boolean | null
    type?: string | null
    slug?: string | null
    route?: string | null
  }
  if (!isCardTargetLive(target)) return null
  if (internal.relationTo === 'events' && target.type === 'article') return null
  const href = cardTargetHref(internal.relationTo as CardTargetCollection, target)
  return href ? { href, external: false } : null
}

export function serializeCard(doc: PreviewCardDoc): PublicPreviewCard | null {
  const destination = resolveCardHref(doc)
  if (!destination) return null

  const cropRec = (doc.crop ?? {}) as { x?: number | null; y?: number | null; zoom?: number | null }
  const subtitleVal = (doc as unknown as { subtitle?: string | null }).subtitle

  return {
    id: doc.id,
    eyebrow: trimOrNull(doc.eyebrow),
    title: doc.title,
    subtitle: trimOrNull(subtitleVal),
    details: String(doc.details ?? '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean),
    body: doc.body ?? null,
    image: serializeImage(doc.image, doc.title),
    crop: {
      x: typeof cropRec.x === 'number' ? cropRec.x : 50,
      y: typeof cropRec.y === 'number' ? cropRec.y : 50,
      zoom: typeof cropRec.zoom === 'number' ? cropRec.zoom : 1,
    },
    buttonLabel: doc.buttonLabel,
    ...destination,
  }
}

async function fetchPreviewCards(place: SitePageKey): Promise<PublicPreviewCard[]> {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'preview-cards',
    depth: 1,
    draft: false,
    limit: 20,
    pagination: false,
    sort: 'sortOrder',
    where: {
      and: [
        { _status: { equals: 'published' } },
        { archived: { not_equals: true } },
        place === 'home' ? { showOnHome: { equals: true } } : { showOnPages: { in: [place] } },
      ],
    },
  })

  return result.docs.map(serializeCard).filter((card): card is PublicPreviewCard => card !== null)
}

export async function getPreviewCards(place: SitePageKey): Promise<PublicPreviewCard[]> {
  // Any target's publish state can change, so the cache also listens to their tags.
  const cached = unstable_cache(() => fetchPreviewCards(place), ['preview-cards', 'v1', place], {
    tags: [
      PREVIEW_CARDS_CACHE_TAG,
      EVENTS_CACHE_TAG,
      BROCHURES_CACHE_TAG,
      SITE_SHELL_CACHE_TAG,
      ...SITE_PAGE_KEYS.map(pageCacheTag),
    ],
  })
  return cached()
}
