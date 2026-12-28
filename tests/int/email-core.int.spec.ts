import { describe, expect, it } from 'vitest'

import { buildEventIcs } from '@/lib/email/ics'
import {
  buildEventEmail,
  DO_NOT_SHARE_MEET_NOTICE,
  extractFirstName,
  fillPlaceholders,
} from '@/lib/email/render'
import {
  computeEventStartUtc,
  computeReminderSendAt,
  computeScheduledReminders,
  defaultReminderOffsets,
} from '@/lib/email/schedule'

describe('D3: email rendering and ICS calendar generation', () => {
  it('substitutes {first_name} and {event} in subject, body, and includes Meet link + notice for webinars', () => {
    expect(extractFirstName('  Priya   Shah ')).toBe('Priya')
    expect(extractFirstName('')).toBe('there')
    expect(
      fillPlaceholders('Hi {first_name}, welcome to {event}', {
        firstName: 'Priya',
        eventTitle: 'Compliance Briefing',
      }),
    ).toBe('Hi Priya, welcome to Compliance Briefing')

    const rendered = buildEventEmail({
      event: {
        id: 'evt-web-1',
        slug: 'compliance-briefing',
        title: 'Compliance Briefing',
        kind: 'webinar',
        dateLabel: '14 July 2026',
        startDate: '2026-07-14',
        startTime: '14:00',
        endTime: '15:00',
        timeZone: 'Europe/London',
        meetLink: 'https://meet.google.com/abc-defg-hij',
        email: {
          confirmationSubject: 'Confirmed for {first_name}: {event}',
          confirmationBody: 'Hello {first_name}, we look forward to seeing you at {event}.',
        },
      },
      recipientName: 'Priya Shah',
      kind: 'confirmation',
      siteUrl: 'https://samsglobal.co.uk',
    })

    expect(rendered.subject).toBe('Confirmed for Priya: Compliance Briefing')
    expect(rendered.text).toContain('Hello Priya, we look forward to seeing you at Compliance Briefing.')
    expect(rendered.text).toContain('https://meet.google.com/abc-defg-hij')
    expect(rendered.text).toContain(DO_NOT_SHARE_MEET_NOTICE)
    expect(rendered.html).toContain('https://meet.google.com/abc-defg-hij')
    expect(rendered.ics.filename).toBe('invite.ics')
    expect(rendered.ics.content).toContain('DTSTART;TZID=Europe/London:20260714T140000')
    expect(rendered.ics.content).toContain('DTEND;TZID=Europe/London:20260714T150000')
    expect(rendered.ics.content).toContain('SUMMARY:Compliance Briefing')
  })

  it('builds VALUE=DATE all-day ICS when an in-person event has no start/end times', () => {
    const ics = buildEventIcs({
      uidKey: 'event-inperson-1',
      title: 'Annual Higher Ed Summit',
      startDate: '2026-11-12',
      endDate: '2026-11-13',
      kind: 'attending',
      location: 'Birmingham ICC',
      url: 'https://samsglobal.co.uk/events-and-insights/annual-summit/',
      now: new Date('2026-10-01T12:00:00Z'),
    })

    expect(ics).toContain('DTSTART;VALUE=DATE:20261112')
    // RFC 5545 exclusive DTEND: Nov 13 -> Nov 14
    expect(ics).toContain('DTEND;VALUE=DATE:20261114')
    expect(ics).not.toContain('TZID=')
    expect(ics).toContain('LOCATION:Birmingham ICC')
  })
})

describe('D4: reminder offset scheduling in event timezone (BST/GMT + no-time fallback)', () => {
  it('returns correct default offsets by event kind', () => {
    expect(defaultReminderOffsets('webinar')).toEqual(['1d', '1h'])
    expect(defaultReminderOffsets('in-person')).toEqual(['1d'])
    expect(defaultReminderOffsets('attending')).toEqual(['1d'])
  })

  it('computes start UTC across BST (summer UTC+1) and GMT (winter UTC+0)', () => {
    const summer = computeEventStartUtc({
      startDate: '2026-07-15',
      startTime: '10:00',
      timeZone: 'Europe/London',
    })
    expect(summer.hasExplicitTime).toBe(true)
    expect(summer.utc.toISOString()).toBe('2026-07-15T09:00:00.000Z')

    const winter = computeEventStartUtc({
      startDate: '2026-11-15',
      startTime: '10:00',
      timeZone: 'Europe/London',
    })
    expect(winter.utc.toISOString()).toBe('2026-11-15T10:00:00.000Z')
  })

  it('handles offsets spanning the BST-to-GMT clock change and defaults no-time events to 09:00 local', () => {
    // 2026-10-25 clocks go back at 01:00 UTC (02:00 BST -> 01:00 GMT).
    // An event at 2026-10-25 with no time defaults to 09:00 GMT = 09:00Z.
    const noTime = computeEventStartUtc({
      startDate: '2026-10-25',
      timeZone: 'Europe/London',
    })
    expect(noTime.hasExplicitTime).toBe(false)
    expect(noTime.utc.toISOString()).toBe('2026-10-25T09:00:00.000Z')

    // 1 day (24h) before 2026-10-25T09:00:00Z is 2026-10-24T09:00:00Z (10:00 BST).
    const oneDayBefore = computeReminderSendAt(
      { startDate: '2026-10-25', timeZone: 'Europe/London' },
      '1d',
    )
    expect(oneDayBefore.toISOString()).toBe('2026-10-24T09:00:00.000Z')

    // Past offsets relative to `now` are omitted when computing future schedule
    const rows = computeScheduledReminders(
      {
        startDate: '2026-10-25',
        timeZone: 'Europe/London',
        offsets: ['1w', '1d', '1h'],
      },
      { now: new Date('2026-10-20T00:00:00Z') },
    )
    expect(rows.map((r) => r.offset)).toEqual(['1d', '1h'])
  })
})
