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

export async function fetchPublishedQuotes(): Promise<PublicQuote[]> {
  const payload = await getPayloadClient()

  const result = await payload.find({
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
  })

  return result.docs
    .map(serializeQuote)
    .filter((item): item is PublicQuote => item !== null)
}

export const getPublishedQuotes = unstable_cache(
  fetchPublishedQuotes,
  ['published-quotes', 'v1'],
  {
    tags: [TESTIMONIALS_CACHE_TAG, ORGANISATIONS_CACHE_TAG],
  },
)
