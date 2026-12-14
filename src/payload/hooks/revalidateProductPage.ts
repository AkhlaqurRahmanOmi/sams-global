import { revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

export function productPageCacheTag(slug: string): string {
  return `product:${slug}`
}

export const revalidateProductPageAfterChange: CollectionAfterChangeHook = ({
  doc,
  previousDoc,
  req: { context },
}) => {
  if (context?.disableRevalidate) {
    return doc
  }

  if (doc?.slug && typeof doc.slug === 'string') {
    revalidateTag(productPageCacheTag(doc.slug), { expire: 0 })
  }

  if (
    previousDoc?.slug &&
    typeof previousDoc.slug === 'string' &&
    previousDoc.slug !== doc?.slug
  ) {
    revalidateTag(productPageCacheTag(previousDoc.slug), { expire: 0 })
  }

  return doc
}

export const revalidateProductPageAfterDelete: CollectionAfterDeleteHook = ({
  doc,
  req: { context },
}) => {
  if (!context?.disableRevalidate && doc?.slug && typeof doc.slug === 'string') {
    revalidateTag(productPageCacheTag(doc.slug), { expire: 0 })
  }

  return doc
}
