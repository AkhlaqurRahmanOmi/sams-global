import { unstable_cache } from 'next/cache'

import { HOMEPAGE_FEATURE_CACHE_TAG } from '@/payload/globals/HomepageFeature'

import { getPayloadClient } from '../payload'
import type { FeaturedFallback } from './featured'

function relIdAndSlug(rel: unknown): { id: string | null; slug: string | null } {
  if (!rel) return { id: null, slug: null }
  if (typeof rel === 'string' || typeof rel === 'number') {
    return { id: String(rel), slug: null }
  }
  if (typeof rel === 'object') {
    const obj = rel as { id?: unknown; slug?: unknown }
    return {
      id: obj.id != null ? String(obj.id) : null,
      slug: typeof obj.slug === 'string' ? obj.slug : null,
    }
  }
  return { id: null, slug: null }
}

export function serializeFeaturedFallback(doc: unknown): FeaturedFallback {
  if (!doc || typeof doc !== 'object') return { fallbackKind: 'brochure' }
  const row = doc as Record<string, unknown>
  const kind =
    row.fallbackKind === 'event' || row.fallbackKind === 'article' || row.fallbackKind === 'brochure'
      ? row.fallbackKind
      : 'brochure'
  const ev = relIdAndSlug(row.fallbackEvent)
  const br = relIdAndSlug(row.fallbackBrochure)
  return {
    fallbackKind: kind,
    fallbackEventId: ev.id,
    fallbackEventSlug: ev.slug,
    fallbackBrochureId: br.id,
    fallbackBrochureSlug: br.slug,
  }
}

export async function getPublishedHomepageFallback(): Promise<FeaturedFallback> {
  return unstable_cache(
    async (): Promise<FeaturedFallback> => {
      const payload = await getPayloadClient()
      const doc = await payload
        .findGlobal({
          slug: 'homepage-feature' as never,
          draft: false,
          depth: 1,
          overrideAccess: true,
        })
        .catch(() => null)
      return serializeFeaturedFallback(doc)
    },
    ['homepage-feature:published'],
    { tags: [HOMEPAGE_FEATURE_CACHE_TAG] },
  )()
}

export async function getDraftHomepageFallback(): Promise<FeaturedFallback> {
  const payload = await getPayloadClient()
  const doc = await payload
    .findGlobal({
      slug: 'homepage-feature' as never,
      draft: true,
      depth: 1,
      overrideAccess: true,
    })
    .catch(() => null)
  return serializeFeaturedFallback(doc)
}
