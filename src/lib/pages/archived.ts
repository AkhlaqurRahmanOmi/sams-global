import { unstable_cache } from 'next/cache'

import { getPayloadClient } from '../payload'
import { normalizePageSlug } from './slug'

export const ARCHIVED_PAGES_TAG = 'pages'

export async function fetchArchivedPageSlugs(): Promise<string[]> {
  try {
    const payload = await getPayloadClient()
    const found = await payload.find({
      collection: 'pages',
      depth: 0,
      pagination: false,
      limit: 1000,
      overrideAccess: true,
      select: { slug: true },
      where: {
        and: [{ archived: { equals: true } }, { replacementOf: { exists: false } }],
      },
    })
    return (found.docs as Array<{ slug?: string | null }>)
      .map((d) => (d.slug ? normalizePageSlug(d.slug) : ''))
      .filter(Boolean)
  } catch {
    return []
  }
}

/** Cached lookup of archived page slugs, revalidated via `revalidateTag('pages', { expire: 0 })` (F6). */
export const getArchivedPageSlugs = unstable_cache(
  fetchArchivedPageSlugs,
  ['pages', 'archived', 'v1'],
  { tags: [ARCHIVED_PAGES_TAG] },
)
