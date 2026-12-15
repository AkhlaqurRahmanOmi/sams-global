import type { PublicBrochure } from '../brochures/groups'
import { isUpcomingEvent } from '../events/dates'
import type { PublicEvent } from '../events/types'

/** The homepage "What's coming up" card (spec 17, QA-4). Port of the design's `S.featuredCard`. */
export interface FeaturedCard {
  kind: 'event' | 'brochure'
  eyebrow: string
  title: string
  body: string
  cta: string
  href: string
}

const FALLBACK_BROCHURE_SLUG = 'sams-global'

function eventBody(event: PublicEvent): string {
  const when = [event.dateLabel, event.location].filter(Boolean).join(' · ')
  return [when ? `${when}.` : '', event.summary].filter(Boolean).join(' ')
}

/**
 * Next upcoming published event (type `event`, end date ≥ today), else the `sams-global`
 * brochure (design `S.brochureCard()`, `site-data.js:638`), else `null`. Inputs are already published-only (FR-EV-5).
 */
export function pickFeatured(
  events: readonly PublicEvent[],
  brochures: readonly PublicBrochure[],
  today: string,
): FeaturedCard | null {
  const next = events
    .filter((event) => event.type === 'event' && isUpcomingEvent(event, today))
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title))[0]

  if (next) {
    return {
      kind: 'event',
      eyebrow: 'What’s coming up',
      title: next.title,
      body: eventBody(next),
      cta: 'Find out more and register',
      href: `/events-and-insights/${next.slug}/`,
    }
  }

  const brochure = brochures.find((item) => item.slug === FALLBACK_BROCHURE_SLUG)

  if (brochure) {
    return {
      kind: 'brochure',
      eyebrow: 'Featured resource',
      title: brochure.title,
      body: brochure.description,
      cta: 'Download the brochure',
      href: `/brochures/${brochure.slug}/`,
    }
  }

  return null
}
