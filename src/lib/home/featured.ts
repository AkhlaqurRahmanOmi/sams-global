import type { PublicBrochure } from '../brochures/groups'
import { isUpcomingEvent } from '../events/dates'
import type { PublicEvent } from '../events/types'

/** The homepage "What's coming up" card (spec 17 QA-4, updated for spec 19 P-1). */
export interface FeaturedCard {
  kind: 'event' | 'article' | 'brochure'
  eyebrow: string
  title: string
  body: string
  cta: string
  href: string
}

export interface FeaturedFallback {
  fallbackKind?: 'brochure' | 'event' | 'article' | null
  fallbackEventId?: string | null
  fallbackEventSlug?: string | null
  fallbackBrochureId?: string | null
  fallbackBrochureSlug?: string | null
}

const FALLBACK_BROCHURE_SLUG = 'sams-global'

function eventBody(event: PublicEvent): string {
  const when = [event.dateLabel, event.location].filter(Boolean).join(' · ')
  return [when ? `${when}.` : '', event.summary].filter(Boolean).join(' ')
}

function eventToCard(event: PublicEvent, eyebrow: string): FeaturedCard {
  if (event.type === 'article') {
    const href = event.externalUrl?.trim() || `/events-and-insights/${event.slug}/`
    return {
      kind: 'article',
      eyebrow,
      title: event.title,
      body: eventBody(event),
      cta: 'Read the article',
      href,
    }
  }
  return {
    kind: 'event',
    eyebrow,
    title: event.title,
    body: eventBody(event),
    // CF-01a: no promise of registration while the event has none.
    cta: event.registration === 'none' ? 'Find out more' : 'Find out more and register',
    href: `/events-and-insights/${event.slug}/`,
  }
}

function brochureToCard(brochure: PublicBrochure): FeaturedCard {
  return {
    kind: 'brochure',
    eyebrow: 'Featured resource',
    title: brochure.title,
    body: brochure.description,
    cta: 'Download the brochure',
    href: `/brochures/${brochure.slug}/`,
  }
}

/**
 * P-1 rule (spec 19):
 * 1. Next upcoming published event (`type === 'event'`, end date >= today, `!archived`) marked `featured`.
 * 2. Otherwise the editor's fallback (`event`, `article`, or `brochure`, defaulting to `sams-global` brochure).
 * Inputs are already published-only (FR-EV-5).
 */
export function pickFeatured(
  events: readonly PublicEvent[],
  brochures: readonly PublicBrochure[],
  today: string,
  fallback?: FeaturedFallback | null,
): FeaturedCard | null {
  const next = events
    .filter((event) => !event.archived && event.type === 'event' && event.featured && isUpcomingEvent(event, today))
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title))[0]

  if (next) {
    return eventToCard(next, next.featureLabel || 'What’s coming up')
  }

  const kind = fallback?.fallbackKind ?? 'brochure'

  if (kind === 'event' || kind === 'article') {
    const match = events.find(
      (item) =>
        !item.archived &&
        item.type === kind &&
        ((fallback?.fallbackEventId && item.id === fallback.fallbackEventId) ||
          (fallback?.fallbackEventSlug && item.slug === fallback.fallbackEventSlug)),
    )
    if (match) {
      return eventToCard(
        match,
        kind === 'article'
          ? 'Featured article'
          : isUpcomingEvent(match, today)
            ? 'What’s coming up'
            : 'Featured event',
      )
    }
  }

  const brochure =
    (fallback?.fallbackBrochureId
      ? brochures.find((b) => b.id === fallback.fallbackBrochureId)
      : undefined) ??
    (fallback?.fallbackBrochureSlug
      ? brochures.find((b) => b.slug === fallback.fallbackBrochureSlug)
      : undefined) ??
    brochures.find((b) => b.slug === FALLBACK_BROCHURE_SLUG)

  return brochure ? brochureToCard(brochure) : null
}
