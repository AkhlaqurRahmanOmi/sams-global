import { isUpcomingEvent } from './dates'
import type { EventTab, PublicEvent } from './types'

export const EVENT_TABS: readonly EventTab[] = ['upcoming', 'past', 'webinars', 'articles']

export interface PastYearGroup {
  year: string
  items: PublicEvent[]
}

export interface SplitEventsResult {
  upcoming: PublicEvent[]
  pastByYear: PastYearGroup[]
  webinars: PublicEvent[]
  articles: PublicEvent[]
}

export function resolveTab(raw: string | string[] | undefined): EventTab {
  const value = Array.isArray(raw) ? raw[0] : raw
  if (value && (EVENT_TABS as readonly string[]).includes(value)) {
    return value as EventTab
  }
  return 'upcoming'
}

export function splitEvents(
  events: readonly PublicEvent[],
  today: string,
): SplitEventsResult {
  const active = events.filter((event) => !event.archived)

  const upcoming = active
    .filter((event) => isUpcomingEvent(event, today))
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title))

  const pastEvents = active
    .filter(
      (event) =>
        event.type === 'event' &&
        !isUpcomingEvent(event, today) &&
        event.kind !== 'webinar',
    )
    .sort((a, b) => {
      const yearA = a.startDate.slice(0, 4)
      const yearB = b.startDate.slice(0, 4)
      if (yearA !== yearB) {
        return yearB.localeCompare(yearA)
      }
      if (a.featured !== b.featured) {
        return a.featured ? -1 : 1
      }
      return b.startDate.localeCompare(a.startDate)
    })

  const pastByYear: PastYearGroup[] = []
  for (const event of pastEvents) {
    const year = event.startDate.slice(0, 4)
    const existing = pastByYear.find((group) => group.year === year)
    if (existing) {
      existing.items.push(event)
    } else {
      pastByYear.push({ year, items: [event] })
    }
  }

  const webinars = active
    .filter(
      (event) =>
        event.type === 'event' &&
        !isUpcomingEvent(event, today) &&
        event.kind === 'webinar',
    )
    .sort((a, b) => b.startDate.localeCompare(a.startDate))

  const articles = active
    .filter((event) => event.type === 'article')
    .sort((a, b) => b.startDate.localeCompare(a.startDate))

  return {
    upcoming,
    pastByYear,
    webinars,
    articles,
  }
}
