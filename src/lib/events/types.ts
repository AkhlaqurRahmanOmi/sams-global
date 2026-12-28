import type { SeoOverrides } from '../seo'

export type EventType = 'event' | 'article'
export type EventKind = 'in-person' | 'attending' | 'webinar'
export type EventRegistrationMode = 'form' | 'external' | 'interest' | 'invite' | 'none'
export type EventTab = 'upcoming' | 'past' | 'webinars' | 'articles'

export interface EventSpeaker {
  name: string
  role: string
  org: string
}

export interface EventAgendaSession {
  time: string
  title: string
  description: string
  speakers: string[]
}

export interface EventAgendaDay {
  heading: string
  sessions: EventAgendaSession[]
}

export interface PublicEvent {
  id: string
  slug: string
  title: string
  type: EventType
  kind: EventKind | null
  kindLabel: string
  organiser: string | null
  role: string | null
  featured: boolean
  featureLabel: string | null
  archived: boolean
  startDate: string
  endDate: string
  dateLabel: string
  startTime: string | null
  endTime: string | null
  timeZone: string
  location: string | null
  registration: EventRegistrationMode
  registerUrl: string | null
  summary: string
  about: string | null
  recap: string | null
  details: string | null
  externalUrl: string | null
  recordingUrl: string | null
  articleUrl: string | null
  slidesUrl: string | null
  speakers: EventSpeaker[]
  agenda: EventAgendaDay[]
  /** Search and sharing overrides (spec 14). */
  seo?: SeoOverrides
}

export interface EventTabCopy {
  label: string
  shortLabel: string
  heading: string
  intro: string | null
  empty: string
}

export interface EventsPageContent {
  tabs: Record<EventTab, EventTabCopy>
  emptyCta: string
}
