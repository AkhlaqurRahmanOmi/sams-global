import { revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

export function pageCacheTag(key: string): string {
  return `page:${key}`
}

export const revalidatePageAfterChange: CollectionAfterChangeHook = ({ doc, req: { context } }) => {
  if (!context?.disableRevalidate && doc?.key && typeof doc.key === 'string') {
    revalidateTag(pageCacheTag(doc.key), { expire: 0 })
  }

  return doc
}

export const revalidatePageAfterDelete: CollectionAfterDeleteHook = ({ doc, req: { context } }) => {
  if (!context?.disableRevalidate && doc?.key && typeof doc.key === 'string') {
    revalidateTag(pageCacheTag(doc.key), { expire: 0 })
  }

  return doc
}
