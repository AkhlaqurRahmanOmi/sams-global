import { unstable_cache } from 'next/cache'

import {
  ORGANISATIONS_CACHE_TAG,
  TESTIMONIALS_CACHE_TAG,
} from '@/payload/hooks/revalidateTag'
import type { Media, Organisation, Product, Testimonial } from '@/payload-types'

import { toPublicOrganisation, type PublicOrganisation } from './organisations'
import { getPayloadClient } from './payload'
import { checkYouTubeVideos } from './testimonials/availability'
import { isYouTubeId, youtubeThumbnailUrl, youtubeWatchUrl } from './testimonials/youtube'

export interface PublicQuote {
  id: string
  quote: string
  organisation: PublicOrganisation
  productName: string
  productSlug: string | null
}

export interface PublicVideoCover {
  src: string
  width: number
  height: number
  /** `true` when the cover is the YouTube thumbnail (no uploaded cover). */
  fromYouTube: boolean
}

/** A published video testimonial (spec 19 Stage G; FR-TS as changed 2026-12-20). */
export interface PublicVideo {
  id: string
  organisation: PublicOrganisation
  productName: string
  productSlug: string | null
  quote: string | null
  speakerName: string | null
  speakerRole: string | null
  youtubeId: string
  watchUrl: string
  duration: string | null
  cover: PublicVideoCover
  coverAlt: string
  transcript: string
  /** `false` when YouTube reports the video removed or private ("This video is no longer available"). */
  available: boolean
}

export interface PublishedTestimonials {
  quotes: PublicQuote[]
  videos: PublicVideo[]
}

function trimOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function isPopulatedOrganisation(
  value: string | Organisation | null | undefined,
): value is Organisation {
  return Boolean(value && typeof value !== 'string' && value._status !== 'draft')
}

function isPopulatedProduct(value: string | Product | null | undefined): value is Product {
  return Boolean(value && typeof value !== 'string' && value._status !== 'draft')
}

function serializeQuote(doc: Testimonial): PublicQuote | null {
  if (doc.type === 'video' || !doc.quote || !isPopulatedOrganisation(doc.organisation)) {
    return null
  }

  const product = isPopulatedProduct(doc.product) ? doc.product : null

  return {
    id: doc.id,
    // FR-TS-3: quote wording is stored and rendered verbatim without trimming or rewriting.
    quote: doc.quote,
    organisation: toPublicOrganisation(doc.organisation),
    productName: product ? product.name : 'SAMS Global',
    productSlug: product ? product.slug : null,
  }
}

function resolveCover(doc: Testimonial, youtubeId: string): PublicVideoCover {
  const media: string | Media | null | undefined = doc.cover
  if (media && typeof media !== 'string' && media.url) {
    return {
      src: media.url.replace(/\/+$/, ''),
      width: typeof media.width === 'number' && media.width > 0 ? media.width : 1280,
      height: typeof media.height === 'number' && media.height > 0 ? media.height : 720,
      fromYouTube: false,
    }
  }
  return { src: youtubeThumbnailUrl(youtubeId), width: 480, height: 360, fromYouTube: true }
}

/** Only complete, published video rows are shown (the publish gate makes this the normal case). */
export function serializeVideo(doc: Testimonial, available = true): PublicVideo | null {
  if (doc.type !== 'video' || !isPopulatedOrganisation(doc.organisation)) return null
  const youtubeId = doc.youtubeId
  const coverAlt = trimOrNull(doc.coverAlt)
  const transcript = trimOrNull(doc.transcript)
  if (!isYouTubeId(youtubeId) || !coverAlt || !transcript) return null

  const product = isPopulatedProduct(doc.product) ? doc.product : null

  return {
    id: doc.id,
    organisation: toPublicOrganisation(doc.organisation),
    productName: product ? product.name : 'SAMS Global',
    productSlug: product ? product.slug : null,
    // FR-TS-3: verbatim.
    quote: doc.quote && doc.quote.trim() ? doc.quote : null,
    speakerName: trimOrNull(doc.speakerName),
    speakerRole: trimOrNull(doc.speakerRole),
    youtubeId,
    watchUrl: youtubeWatchUrl(youtubeId),
    duration: trimOrNull(doc.duration),
    cover: resolveCover(doc, youtubeId),
    coverAlt,
    transcript,
    available,
  }
}

export function sortQuotesByOrder<T extends { id: string }>(
  quotes: readonly T[],
  orderedIds: readonly string[],
): T[] {
  if (!orderedIds.length) return [...quotes]
  const rank = new Map<string, number>()
  orderedIds.forEach((id, index) => {
    if (id && !rank.has(id)) rank.set(id, index)
  })
  return [...quotes].sort((a, b) => {
    const ra = rank.get(a.id)
    const rb = rank.get(b.id)
    if (ra !== undefined && rb !== undefined) return ra - rb
    if (ra !== undefined) return -1
    if (rb !== undefined) return 1
    return 0
  })
}

/** FR-TS-1: About and /what-our-partners-say/ both read these same published rows. */
export async function fetchPublishedTestimonials(): Promise<PublishedTestimonials> {
  const payload = await getPayloadClient()

  const [result, orderGlobal] = await Promise.all([
    payload.find({
      collection: 'testimonials',
      depth: 2,
      draft: false,
      limit: 100,
      sort: 'sortOrder',
      where: {
        and: [
          {
            _status: {
              equals: 'published',
            },
          },
          {
            archived: {
              not_equals: true,
            },
          },
          {
            reviewState: {
              equals: 'approved',
            },
          },
        ],
      },
    }),
    payload
      .findGlobal({
        slug: 'testimonial-order',
        depth: 0,
        draft: false,
        overrideAccess: true,
      })
      .catch(() => null),
  ])

  const quotes = result.docs
    .map(serializeQuote)
    .filter((item): item is PublicQuote => item !== null)

  const videoIds = result.docs
    .filter((doc) => doc.type === 'video' && isYouTubeId(doc.youtubeId))
    .map((doc) => doc.youtubeId as string)
  const availability = await checkYouTubeVideos(videoIds)
  const videos = result.docs
    .map((doc) => serializeVideo(doc, doc.youtubeId ? availability.get(doc.youtubeId) !== false : true))
    .filter((item): item is PublicVideo => item !== null)

  const orderRec = orderGlobal as unknown as {
    _status?: string
    order?: Array<string | { id?: string }>
  } | null
  const orderedIds =
    orderRec && (!orderRec._status || orderRec._status === 'published') && Array.isArray(orderRec.order)
      ? orderRec.order
          .map((item) => (typeof item === 'string' ? item : item?.id ? String(item.id) : ''))
          .filter(Boolean)
      : []

  return {
    quotes: sortQuotesByOrder(quotes, orderedIds),
    videos: sortQuotesByOrder(videos, orderedIds),
  }
}

export async function fetchPublishedQuotes(): Promise<PublicQuote[]> {
  return (await fetchPublishedTestimonials()).quotes
}

export const getPublishedTestimonials = unstable_cache(
  fetchPublishedTestimonials,
  ['published-testimonials', 'v1'],
  {
    tags: [TESTIMONIALS_CACHE_TAG, ORGANISATIONS_CACHE_TAG],
    // A removed or private YouTube video is noticed within a day.
    revalidate: 86400,
  },
)

export const getPublishedQuotes = unstable_cache(
  fetchPublishedQuotes,
  ['published-quotes', 'v1'],
  {
    tags: [TESTIMONIALS_CACHE_TAG, ORGANISATIONS_CACHE_TAG],
  },
)
