import { describe, expect, it } from 'vitest'

import { dateTile, isMonthOnly, isUpcomingEvent, todayIn } from '@/lib/events/dates'
import { resolveTab, splitEvents } from '@/lib/events/lists'
import { parseEventText } from '@/lib/events/text'
import type { PublicEvent } from '@/lib/events/types'
import { cleanSource, validateRegistration } from '@/lib/events/validate'
import { actionPanel, agendaFor, eventStatus, factsFor } from '@/lib/events/view'
import { youtubeEmbedUrl, youtubeId, youtubeWatchUrl } from '@/lib/events/youtube'

function makeEvent(overrides: Partial<PublicEvent> = {}): PublicEvent {
  return {
    id: 'ev-1',
    slug: 'sample-event',
    title: 'Sample Event',
    type: 'event',
    kind: 'in-person',
    kindLabel: 'SAMS in-person event',
    organiser: 'SAMS Global',
    role: null,
    featured: false,
    featureLabel: null,
    archived: false,
    startDate: '2026-09-15',
    endDate: '2026-09-15',
    dateLabel: '15 September 2026',
    startTime: null,
    endTime: null,
    timeZone: 'Europe/London',
    location: 'London',
    registration: 'form',
    registerUrl: null,
    summary: 'Summary text',
    about: null,
    recap: null,
    details: null,
    externalUrl: null,
    recordingUrl: null,
    articleUrl: null,
    slidesUrl: null,
    speakers: [],
    agenda: [],
    ...overrides,
  }
}

describe('events dates and tile rules', () => {
  it('computes today in Europe/London and checks upcoming boundaries', () => {
    expect(todayIn('Europe/London', new Date('2026-07-15T23:30:00Z'))).toBe('2026-07-16')

    const ev = makeEvent({ startDate: '2026-09-15', endDate: '2026-09-16' })
    expect(isUpcomingEvent(ev, '2026-09-15')).toBe(true)
    expect(isUpcomingEvent(ev, '2026-09-16')).toBe(true)
    expect(isUpcomingEvent(ev, '2026-09-17')).toBe(false)
    expect(isUpcomingEvent(makeEvent({ archived: true }), '2026-01-01')).toBe(false)
    expect(isUpcomingEvent(makeEvent({ type: 'article' }), '2026-01-01')).toBe(false)
  })

  it('formats single day, same-month, cross-month, whole-month, and whole-year tiles', () => {
    expect(dateTile('2026-09-15', '2026-09-15', '15 September 2026')).toEqual({
      day: '15',
      mon: 'SEP',
      label: '15 September 2026',
    })
    expect(dateTile('2025-09-15', '2025-09-16', '15–16 September 2025')).toEqual({
      day: '15–16',
      mon: 'SEP',
      label: '15–16 September 2025',
    })
    expect(dateTile('2026-09-30', '2026-10-02', '30 Sep – 2 Oct 2026')).toEqual({
      day: '30–2',
      mon: 'SEP–OCT',
      label: '30 Sep – 2 Oct 2026',
    })
    expect(dateTile('2025-11-01', '2025-11-30', 'November 2025')).toEqual({
      day: 'NOV',
      mon: '2025',
      label: 'November 2025',
    })
    expect(dateTile('2025-01-01', '2025-12-31', '2025')).toEqual({
      day: '2025',
      mon: 'YEAR',
      label: '2025',
    })
  })

  it('identifies month-only labels for historical webinars', () => {
    expect(isMonthOnly('July 2023')).toBe(true)
    expect(isMonthOnly('15 July 2023')).toBe(false)
  })
})

describe('events listing split, text, youtube, view, and registration validation', () => {
  it('splits upcoming, past by year (featured first), past webinars, articles, and drops archived', () => {
    const today = '2026-05-01'
    const events: PublicEvent[] = [
      makeEvent({ id: '1', slug: 'up-late', startDate: '2026-09-15', endDate: '2026-09-15' }),
      makeEvent({ id: '2', slug: 'up-soon', startDate: '2026-06-05', endDate: '2026-06-05' }),
      makeEvent({
        id: '3',
        slug: 'up-webinar',
        kind: 'webinar',
        startDate: '2026-05-10',
        endDate: '2026-05-10',
      }),
      makeEvent({
        id: '4',
        slug: 'past-webinar',
        kind: 'webinar',
        startDate: '2026-04-01',
        endDate: '2026-04-01',
      }),
      makeEvent({
        id: '5',
        slug: 'past-regular',
        startDate: '2025-11-01',
        endDate: '2025-11-30',
      }),
      makeEvent({
        id: '6',
        slug: 'past-featured',
        featured: true,
        startDate: '2025-09-15',
        endDate: '2025-09-16',
      }),
      makeEvent({
        id: '7',
        slug: 'archived-past',
        archived: true,
        startDate: '2025-08-01',
        endDate: '2025-08-01',
      }),
      makeEvent({
        id: '8',
        slug: 'art-1',
        type: 'article',
        kind: null,
        startDate: '2024-10-30',
        endDate: '2024-10-30',
      }),
    ]

    const res = splitEvents(events, today)
    expect(res.upcoming.map((e) => e.slug)).toEqual(['up-webinar', 'up-soon', 'up-late'])
    expect(res.webinars.map((e) => e.slug)).toEqual(['past-webinar'])
    expect(res.pastByYear).toHaveLength(1)
    expect(res.pastByYear[0].year).toBe('2025')
    expect(res.pastByYear[0].items.map((e) => e.slug)).toEqual([
      'past-featured',
      'past-regular',
    ])
    expect(res.articles.map((e) => e.slug)).toEqual(['art-1'])
    expect(resolveTab('webinars')).toBe('webinars')
    expect(resolveTab('invalid-tab')).toBe('upcoming')
  })

  it('parses event plain text paragraphs and bulleted lists with intros', () => {
    const parsed = parseEventText(
      'First paragraph.\n\nSessions included:\n- First session\n- Second session',
    )
    expect(parsed).toEqual([
      { kind: 'paragraph', text: 'First paragraph.' },
      { kind: 'list', intro: 'Sessions included:', items: ['First session', 'Second session'] },
    ])
  })

  it('extracts YouTube IDs safely and builds youtube-nocookie embeds', () => {
    expect(youtubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://youtu.be/dQw4w9WgXcQ?t=10')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://vimeo.com/123456')).toBeNull()
    expect(youtubeEmbedUrl('dQw4w9WgXcQ')).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0',
    )
    expect(youtubeWatchUrl('dQw4w9WgXcQ')).toBe(
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    )
  })

  it('filters agenda days without titled sessions and strips removed speakers (FR-EV-6)', () => {
    const ev = makeEvent({
      speakers: [{ name: 'Alice', role: 'MD', org: 'SAMS' }],
      agenda: [
        {
          heading: 'Empty Day',
          sessions: [{ time: '09:00', title: '', description: '', speakers: ['Alice'] }],
        },
        {
          heading: 'Day 1',
          sessions: [
            {
              time: '10:00',
              title: 'Keynote',
              description: 'Opening',
              speakers: ['Alice', 'Removed Speaker'],
            },
          ],
        },
      ],
    })

    expect(agendaFor(ev)).toEqual([
      {
        heading: 'Day 1',
        sessions: [
          {
            time: '10:00',
            title: 'Keynote',
            description: 'Opening',
            speakers: ['Alice'],
          },
        ],
      },
    ])
    expect(eventStatus(makeEvent({ archived: true }), false).label).toBe('Archived event')
    expect(actionPanel(makeEvent({ registration: 'interest' }))).toMatchObject({
      mode: 'simple',
      href: '/contact/?type=enquiry',
    })
    expect(factsFor(makeEvent({ kind: 'webinar' }), true).some((f) => f.text === 'Online')).toBe(
      true,
    )
  })

  it('validates registration fields and cleans ?src= parameter', () => {
    expect(cleanSource('LinkedIn-2026')).toBe('linkedin-2026')
    expect(cleanSource('bad value!')).toBe('')
    expect(cleanSource('a'.repeat(41))).toBe('')

    expect(validateRegistration({ name: '', email: 'bad', organisation: '' })).toEqual({
      ok: false,
      errors: {
        name: 'Please enter your full name.',
        email: 'Please enter a valid email address.',
        organisation: 'Please enter your organisation.',
      },
    })
    expect(
      validateRegistration({
        name: 'Jane Doe',
        email: 'jane@leeds.ac.uk',
        organisation: 'University of Leeds',
      }),
    ).toEqual({
      ok: true,
      data: {
        name: 'Jane Doe',
        email: 'jane@leeds.ac.uk',
        organisation: 'University of Leeds',
      },
    })
  })
})
