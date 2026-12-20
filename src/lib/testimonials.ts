import { unstable_cache } from 'next/cache'

import {
  ORGANISATIONS_CACHE_TAG,
  TESTIMONIALS_CACHE_TAG,
} from '@/payload/hooks/revalidateTag'
import type { Organisation, Product, Testimonial } from '@/payload-types'

import { toPublicOrganisation, type PublicOrganisation } from './organisations'
import { getPayloadClient } from './payload'

export interface PublicQuote {
  id: string
  quote: string
  organisation: PublicOrganisation
  productName: string
  productSlug: string | null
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
  if (!doc.quote || !isPopulatedOrganisation(doc.organisation)) {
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

export function sortQuotesByOrder(
  quotes: readonly PublicQuote[],
  orderedIds: readonly string[],
): PublicQuote[] {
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

export async function fetchPublishedQuotes(): Promise<PublicQuote[]> {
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

  return sortQuotesByOrder(quotes, orderedIds)
}

export const getPublishedQuotes = unstable_cache(
  fetchPublishedQuotes,
  ['published-quotes', 'v1'],
  {
    tags: [TESTIMONIALS_CACHE_TAG, ORGANISATIONS_CACHE_TAG],
  },
)
