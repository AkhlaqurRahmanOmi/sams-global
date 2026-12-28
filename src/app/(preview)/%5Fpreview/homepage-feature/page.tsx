import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'

import { FeatureLink } from '@/components/molecules/FeatureLink'
import { requirePermissionFromHeaders } from '@/lib/access/require'
import { getPublishedBrochures } from '@/lib/brochures-data'
import { todayIn } from '@/lib/events/dates'
import { getPublishedEvents } from '@/lib/events-data'
import { type FeaturedFallback, pickFeatured } from '@/lib/home/featured'
import { getDraftHomepageFallback } from '@/lib/home/featured-data'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Homepage feature preview — SAMS Global',
  robots: { index: false, follow: false },
}

type SearchParams = Promise<{
  fallbackKind?: string | string[]
  fallbackEventId?: string | string[]
  fallbackBrochureId?: string | string[]
}>

function single(v: string | string[] | undefined): string | null {
  if (Array.isArray(v)) return typeof v[0] === 'string' ? v[0] : null
  return typeof v === 'string' ? v : null
}

/**
 * Isolated card preview for the `/admin/homepage-feature` iframe (spec 19, AD-13, P-9).
 * Requires a signed-in user with `homepage.edit` permission; never indexed.
 */
export default async function HomepageFeaturePreviewPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  try {
    await requirePermissionFromHeaders('homepage.edit', await headers())
  } catch {
    notFound()
  }

  const sp = await searchParams
  const [events, brochures, storedFallback] = await Promise.all([
    getPublishedEvents(),
    getPublishedBrochures(),
    getDraftHomepageFallback(),
  ])

  const kindParam = single(sp.fallbackKind)
  const fallback: FeaturedFallback = kindParam
    ? {
        fallbackKind:
          kindParam === 'event' || kindParam === 'article' || kindParam === 'brochure'
            ? kindParam
            : 'brochure',
        fallbackEventId: single(sp.fallbackEventId),
        fallbackBrochureId: single(sp.fallbackBrochureId),
      }
    : storedFallback

  const card = pickFeatured(events, brochures, todayIn(), fallback)

  return (
    <main>
      {card ? (
        <FeatureLink card={card} />
      ) : (
        <p className="u-muted">No published event or brochure is available for the card yet.</p>
      )}
    </main>
  )
}
