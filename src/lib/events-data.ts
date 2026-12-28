import { unstable_cache } from 'next/cache'

import { pageCacheTag } from '@/payload/hooks/revalidatePage'
import { EVENTS_CACHE_TAG } from '@/payload/hooks/revalidateTag'
import type { Event, SitePage } from '@/payload-types'

import type {
  EventAgendaDay,
  EventKind,
  EventsPageContent,
  EventSpeaker,
  EventTab,
  EventTabCopy,
  PublicEvent,
} from './events/types'
import { EVENT_KIND_LABELS } from './events/view'
import { getPayloadClient } from './payload'
import { serializeSeo } from './seo'

function trimOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function serializeEvent(doc: Event): PublicEvent {
  const kind: EventKind | null =
    doc.type === 'article' ? null : (doc.kind as EventKind | undefined) ?? 'in-person'

  const speakers: EventSpeaker[] = (doc.speakers ?? [])
    .map((s) => ({
      name: s.name?.trim() ?? '',
      role: s.role?.trim() ?? '',
      org: s.org?.trim() ?? '',
    }))
    .filter((s) => s.name.length > 0)

  const agenda: EventAgendaDay[] = (doc.agenda ?? []).map((day, index) => ({
    heading: trimOrNull(day.heading) ?? `Day ${index + 1}`,
    sessions: (day.sessions ?? []).map((session) => ({
      time: session.time?.trim() ?? '',
      title: session.title?.trim() ?? '',
      description: session.description?.trim() ?? '',
      speakers: (session.speakers ?? []).map((s) => s.trim()).filter(Boolean),
    })),
  }))

  return {
    id: doc.id,
    slug: doc.slug,
    title: doc.title,
    type: doc.type,
    kind,
    kindLabel: kind ? EVENT_KIND_LABELS[kind] : 'Article',
    organiser: trimOrNull(doc.organiser),
    role: trimOrNull(doc.role),
    featured: Boolean(doc.featured),
    featureLabel: trimOrNull(doc.featureLabel),
    archived: Boolean(doc.archived),
    startDate: doc.startDate,
    endDate: trimOrNull(doc.endDate) ?? doc.startDate,
    dateLabel: doc.dateLabel,
    startTime: trimOrNull(doc.startTime),
    endTime: trimOrNull(doc.endTime),
    timeZone: trimOrNull(doc.timeZone) ?? 'Europe/London',
    location: trimOrNull(doc.location),
    registration: doc.registration ?? 'none',
    registerUrl: trimOrNull(doc.registerUrl),
    summary: doc.summary,
    about: trimOrNull(doc.about),
    recap: trimOrNull(doc.recap),
    details: trimOrNull(doc.details),
    externalUrl: trimOrNull(doc.externalUrl),
    recordingUrl: trimOrNull(doc.recordingUrl),
    articleUrl: trimOrNull(doc.articleUrl),
    slidesUrl: trimOrNull(doc.slidesUrl),
    speakers,
    agenda,
    seo: serializeSeo(doc.seo, doc.title),
  }
}

export async function fetchPublishedEvents(): Promise<PublicEvent[]> {
  const payload = await getPayloadClient()

  const result = await payload.find({
    collection: 'events',
    // depth 1 populates the SEO share image (spec 14); events have no other relations.
    depth: 1,
    draft: false,
    limit: 200,
    sort: '-startDate',
    where: {
      _status: {
        equals: 'published',
      },
    },
  })

  return result.docs.map(serializeEvent)
}

export const getPublishedEvents = unstable_cache(fetchPublishedEvents, ['events', 'v2'], {
  tags: [EVENTS_CACHE_TAG],
})

export async function getEventBySlug(slug: string): Promise<PublicEvent | null> {
  const normalized = slug.trim().toLowerCase()
  const events = await getPublishedEvents()
  return (
    events.find((event) => event.type === 'event' && event.slug === normalized) ?? null
  )
}

const DEFAULT_EVENTS_CONTENT: EventsPageContent = {
  tabs: {
    upcoming: {
      label: 'Upcoming events',
      shortLabel: 'Upcoming',
      heading: 'Upcoming events',
      intro: null,
      empty:
        'No events are scheduled right now. New dates, including webinars, appear here as soon as they are confirmed.',
    },
    past: {
      label: 'Past events',
      shortLabel: 'Past events',
      heading: 'Past events',
      intro: 'Conferences, Live Labs, roundtables and events we attended, with write-ups.',
      empty: 'No past events yet.',
    },
    webinars: {
      label: 'Webinars',
      shortLabel: 'Webinars',
      heading: 'Webinars',
      intro: 'Past webinars, newest first, with write-ups and recordings where available.',
      empty: 'No past webinars yet. Upcoming webinars are listed under Upcoming events.',
    },
    articles: {
      label: 'Articles',
      shortLabel: 'Articles',
      heading: 'Articles',
      intro: 'Articles on international recruitment and agent management.',
      empty: 'No articles yet.',
    },
  },
  emptyCta: 'Ask about upcoming events',
}

type RawTabCopy = NonNullable<NonNullable<SitePage['events']>['tabs']>['upcoming']

function serializeTabCopy(raw: RawTabCopy | undefined, fallback: EventTabCopy): EventTabCopy {
  return {
    label: trimOrNull(raw?.label) ?? fallback.label,
    shortLabel: trimOrNull(raw?.shortLabel) ?? fallback.shortLabel,
    heading: trimOrNull(raw?.heading) ?? fallback.heading,
    intro: trimOrNull(raw?.intro) ?? fallback.intro,
    empty: trimOrNull(raw?.empty) ?? fallback.empty,
  }
}

async function fetchEventsContent(): Promise<EventsPageContent> {
  const payload = await getPayloadClient()

  const result = await payload.find({
    collection: 'site-pages',
    depth: 0,
    draft: false,
    limit: 1,
    where: {
      and: [
        { key: { equals: 'events' } },
        { _status: { equals: 'published' } },
      ],
    },
  })

  const doc = result.docs[0]
  if (!doc) {
    return DEFAULT_EVENTS_CONTENT
  }

  const tabs = doc.events?.tabs ?? {}
  const serializedTabs: Record<EventTab, EventTabCopy> = {
    upcoming: serializeTabCopy(tabs.upcoming, DEFAULT_EVENTS_CONTENT.tabs.upcoming),
    past: serializeTabCopy(tabs.past, DEFAULT_EVENTS_CONTENT.tabs.past),
    webinars: serializeTabCopy(tabs.webinars, DEFAULT_EVENTS_CONTENT.tabs.webinars),
    articles: serializeTabCopy(tabs.articles, DEFAULT_EVENTS_CONTENT.tabs.articles),
  }

  return {
    tabs: serializedTabs,
    emptyCta: trimOrNull(doc.events?.emptyCta) ?? DEFAULT_EVENTS_CONTENT.emptyCta,
  }
}

export const getEventsContent = unstable_cache(
  fetchEventsContent,
  ['events-content', 'v1'],
  {
    tags: [pageCacheTag('events')],
  },
)
