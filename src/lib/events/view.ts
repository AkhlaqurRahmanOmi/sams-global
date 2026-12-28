import type { EventAgendaDay, EventKind, PublicEvent } from './types'
import { youtubeId } from './youtube'

export const EVENT_KIND_LABELS: Record<EventKind, string> = {
  'in-person': 'SAMS in-person event',
  attending: 'Event we’re attending',
  webinar: 'SAMS webinar',
}

export interface EventStatusInfo {
  label: string
  tone: 'upcoming' | 'past' | 'archived'
}

export type EventActionPanel =
  | { mode: 'form' }
  | {
      mode: 'simple'
      heading: string
      text: string
      href: string | null
      label: string | null
      external: boolean
    }
  | { mode: 'none' }

export interface EventFactItem {
  icon: 'date' | 'time' | 'format' | 'venue' | 'organiser' | 'role' | 'type'
  label: string
  text: string
}

export interface EventRecapLink {
  kind: 'recording' | 'article' | 'slides'
  href: string
  label: string
}

export function formatEventTime(event: Pick<PublicEvent, 'startTime' | 'endTime' | 'timeZone'>): string {
  if (!event.startTime) return ''
  const range = event.endTime ? `${event.startTime}–${event.endTime}` : event.startTime
  const tz = event.timeZone === 'Europe/London' ? 'UK time' : event.timeZone
  return tz ? `${range} (${tz})` : range
}

export function eventStatus(event: PublicEvent, upcoming: boolean): EventStatusInfo {
  if (event.archived) {
    return { label: 'Archived event', tone: 'archived' }
  }
  if (upcoming) {
    return {
      label: event.kind === 'webinar' ? 'Upcoming webinar' : 'Upcoming event',
      tone: 'upcoming',
    }
  }
  return { label: 'Past event', tone: 'past' }
}

export function actionPanel(event: PublicEvent): EventActionPanel {
  if (event.registration === 'form') {
    return { mode: 'form' }
  }

  if (event.registration === 'external' || event.kind === 'attending') {
    if (event.kind === 'attending') {
      return {
        mode: 'simple',
        heading: `Meet SAMS at ${event.title}`,
        text: 'Registration is through the organiser.',
        href: event.registerUrl,
        label: event.registerUrl ? 'Visit the organiser’s website' : null,
        external: true,
      }
    }
    return {
      mode: 'simple',
      heading: 'Register for this event',
      text: 'Registration is handled on the event website.',
      href: event.registerUrl,
      label: event.registerUrl ? 'Register now' : null,
      external: true,
    }
  }

  if (event.registration === 'interest') {
    return {
      mode: 'simple',
      heading: 'Register for this event',
      text: 'Places are free. Tell us you’re interested and our team will be in touch with details.',
      href: '/contact/?type=enquiry',
      label: 'Register your interest',
      external: false,
    }
  }

  if (event.registration === 'invite') {
    return {
      mode: 'simple',
      heading: 'By invitation only',
      text: 'Places are by invitation. Contact us if you’d like to attend.',
      href: '/contact/?type=enquiry',
      label: 'Contact us',
      external: false,
    }
  }

  return { mode: 'none' }
}

export function factsFor(event: PublicEvent, upcoming: boolean): EventFactItem[] {
  const timeText = formatEventTime(event)

  if (upcoming) {
    const facts: EventFactItem[] = [{ icon: 'date', label: 'Date', text: event.dateLabel }]
    if (timeText) {
      facts.push({ icon: 'time', label: 'Time', text: timeText })
    }
    if (event.kind === 'webinar') {
      facts.push({ icon: 'format', label: 'Format', text: 'Online' })
    } else if (event.location) {
      facts.push({ icon: 'venue', label: 'Venue', text: event.location })
    }
    return facts
  }

  const facts: EventFactItem[] = [{ icon: 'date', label: 'Date', text: event.dateLabel }]
  if (event.kind === 'webinar') {
    facts.push({ icon: 'format', label: 'Format', text: 'Online webinar' })
  } else if (event.location) {
    facts.push({
      icon: 'venue',
      label: event.kind === 'attending' ? 'Location' : 'Venue',
      text: event.location,
    })
  }
  if (event.organiser && event.organiser !== 'SAMS Global') {
    facts.push({
      icon: 'organiser',
      label: event.kind === 'webinar' ? 'Delivered with' : 'Organiser',
      text: event.organiser,
    })
  }
  if (event.kind === 'in-person') {
    facts.push({ icon: 'organiser', label: 'Hosted by', text: 'SAMS Global' })
  }
  if (event.role) {
    facts.push({ icon: 'role', label: 'Our role', text: event.role })
  }
  facts.push({ icon: 'type', label: 'Type', text: event.kindLabel })

  return facts
}

export function doneFactsFor(event: PublicEvent): Array<{ label: string; text: string }> {
  const timeText = formatEventTime(event)
  const facts: Array<{ label: string; text: string }> = [
    { label: 'Date', text: event.dateLabel },
  ]
  if (timeText) {
    facts.push({ label: 'Time', text: timeText })
  }
  if (event.kind === 'webinar') {
    facts.push({ label: 'Format', text: 'Online' })
  } else if (event.location) {
    facts.push({ label: 'Venue', text: event.location })
  }
  return facts
}

export function agendaFor(event: PublicEvent): EventAgendaDay[] {
  if (event.kind !== 'in-person') {
    return []
  }

  const speakerNames = new Set(event.speakers.map((s) => s.name))
  const days: EventAgendaDay[] = []

  for (const day of event.agenda) {
    const validSessions = day.sessions
      .filter((session) => session.title.trim().length > 0)
      .map((session) => ({
        ...session,
        speakers: session.speakers.filter((name) => speakerNames.has(name)),
      }))

    if (validSessions.length > 0) {
      days.push({
        heading: day.heading,
        sessions: validSessions,
      })
    }
  }

  return days
}

export function recapLinksFor(event: PublicEvent): EventRecapLink[] {
  const links: EventRecapLink[] = []
  const hasYouTube = Boolean(youtubeId(event.recordingUrl))

  if (event.recordingUrl && !hasYouTube) {
    links.push({
      kind: 'recording',
      href: event.recordingUrl,
      label: 'Watch the recording',
    })
  }
  if (event.articleUrl) {
    const isPie = /pie/i.test(event.organiser ?? '')
    links.push({
      kind: 'article',
      href: event.articleUrl,
      label: isPie ? 'Read the PIE article' : 'Read the article',
    })
  }
  if (event.slidesUrl) {
    links.push({
      kind: 'slides',
      href: event.slidesUrl,
      label: 'Download the slides',
    })
  }

  return links
}

function isoDateTime(date: string, time: string | null): string {
  if (!time) return date
  return `${date}T${time}:00`
}

export function eventJsonLd(
  event: PublicEvent,
  upcoming: boolean,
  baseUrl: string,
): Record<string, unknown> {
  const cleanBase = baseUrl.replace(/\/+$/, '')
  const url = `${cleanBase}/events-and-insights/${event.slug}/`

  const location =
    event.kind === 'webinar'
      ? {
          '@type': 'VirtualLocation',
          url,
        }
      : {
          '@type': 'Place',
          name: event.location || 'United Kingdom',
        }

  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    description: event.summary,
    startDate: isoDateTime(event.startDate, event.startTime),
    endDate: isoDateTime(event.endDate, event.endTime),
    eventStatus: upcoming
      ? 'https://schema.org/EventScheduled'
      : 'https://schema.org/EventCompleted',
    eventAttendanceMode:
      event.kind === 'webinar'
        ? 'https://schema.org/OnlineEventAttendanceMode'
        : 'https://schema.org/OfflineEventAttendanceMode',
    location,
    organizer: {
      '@type': 'Organization',
      name: event.organiser || 'SAMS Global',
    },
    url,
  }
}
