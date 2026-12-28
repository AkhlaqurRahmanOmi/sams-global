import { revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'

import { PRODUCT_PREVIEWS_CACHE_TAG } from '../globals/ProductPreviews'
import { SITE_PAGE_KEYS } from '../fields/hero'
import { pageCacheTag } from './revalidatePage'
import { productPageCacheTag } from './revalidateProductPage'
import { SITE_SHELL_CACHE_TAG } from './revalidateSiteShell'
import {
  BROCHURES_CACHE_TAG,
  EVENTS_CACHE_TAG,
  ORGANISATIONS_CACHE_TAG,
  PREVIEW_CARDS_CACHE_TAG,
  STATISTICS_CACHE_TAG,
  TESTIMONIALS_CACHE_TAG,
} from './revalidateTag'

/**
 * Spec 15 (#18): a media file can appear on any public page (heroes, logos, covers, cards, share images),
 * so changing or deleting one clears every public content tag.
 */
async function revalidateAllContent(req: PayloadRequest): Promise<void> {
  const tags = [
    SITE_SHELL_CACHE_TAG,
    ORGANISATIONS_CACHE_TAG,
    TESTIMONIALS_CACHE_TAG,
    EVENTS_CACHE_TAG,
    BROCHURES_CACHE_TAG,
    STATISTICS_CACHE_TAG,
    PREVIEW_CARDS_CACHE_TAG,
    PRODUCT_PREVIEWS_CACHE_TAG,
    ...SITE_PAGE_KEYS.map(pageCacheTag),
  ]
  const products = await req.payload.find({
    collection: 'products',
    depth: 0,
    limit: 100,
    pagination: false,
    overrideAccess: true,
    req,
    select: { slug: true },
  })
  for (const product of products.docs) {
    if (product.slug) tags.push(productPageCacheTag(product.slug))
  }
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 })
  }
}

export const revalidateMediaAfterChange: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  // A new upload is not on any page yet.
  if (operation === 'update' && !req.context?.disableRevalidate) {
    await revalidateAllContent(req)
  }
  return doc
}

export const revalidateMediaAfterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  if (!req.context?.disableRevalidate) {
    await revalidateAllContent(req)
  }
  return doc
}
