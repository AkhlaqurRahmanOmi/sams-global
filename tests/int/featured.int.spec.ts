import { describe, expect, it } from 'vitest'

import type { PublicBrochure } from '@/lib/brochures/groups'
import type { PublicEvent } from '@/lib/events/types'
import { pickFeatured } from '@/lib/home/featured'

const TODAY = '2026-12-15'

function makeEvent(overrides: Partial<PublicEvent> = {}): PublicEvent {
  return {
    id: 'ev-1',
    slug: 'conference-2027',
    title: 'Conference – Operational Maturity 2027',
    type: 'event',
    kind: 'in-person',
    kindLabel: 'SAMS in-person event',
    organiser: 'SAMS Global',
    role: null,
    featured: true,
    featureLabel: null,
    archived: false,
    startDate: '2027-01-26',
    endDate: '2027-01-27',
    dateLabel: '26–27 January 2027',
    startTime: null,
    endTime: null,
    timeZone: 'Europe/London',
    location: 'Sheffield Hallam University',
    registration: 'form',
    registerUrl: null,
    summary: 'Two days on agent management.',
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

function makeBrochure(overrides: Partial<PublicBrochure> = {}): PublicBrochure {
  return {
    id: 'br-1',
    slug: 'sams-global',
    title: 'SAMS Global Business Brochure',
    featured: false,
    description: 'Our company, approach, services and products in one place.',
    contents: [],
    product: null,
    cover: null,
    hasFile: true,
    fileSizeBytes: null,
    fileSizeLabel: '',
    pageCount: null,
    edition: null,
    version: 1,
    sortOrder: 0,
    ...overrides,
  }
}

describe('pickFeatured (P-1)', () => {
  it('chooses the next upcoming event marked featured', () => {
    const earlierUnfeatured = makeEvent({
      id: 'ev-0',
      slug: 'earlier',
      title: 'Earlier Unfeatured',
      featured: false,
      startDate: '2027-01-10',
      endDate: '2027-01-10',
    })
    const laterFeatured = makeEvent({
      id: 'ev-2',
      slug: 'later',
      title: 'Later',
      featured: true,
      startDate: '2027-05-01',
      endDate: '2027-05-01',
    })
    const card = pickFeatured([earlierUnfeatured, laterFeatured, makeEvent()], [makeBrochure()], TODAY)
    expect(card).toEqual({
      kind: 'event',
      eyebrow: 'What’s coming up',
      title: 'Conference – Operational Maturity 2027',
      body: '26–27 January 2027 · Sheffield Hallam University. Two days on agent management.',
      cta: 'Find out more and register',
      href: '/events-and-insights/conference-2027/',
    })
  })

  it('promises registration only when the event has a registration route (spec 20 CF-01a)', () => {
    const cta = (registration: PublicEvent['registration']) =>
      pickFeatured([makeEvent({ registration })], [], TODAY)?.cta
    expect(cta('none')).toBe('Find out more')
    for (const mode of ['form', 'external', 'interest', 'invite'] as const) {
      expect(cta(mode)).toBe('Find out more and register')
    }
  })

  it('ignores non-featured upcoming events and uses the fallback brochure', () => {
    const unfeatured = makeEvent({ featured: false })
    const card = pickFeatured([unfeatured], [makeBrochure()], TODAY)
    expect(card).toMatchObject({
      kind: 'brochure',
      eyebrow: 'Featured resource',
      href: '/brochures/sams-global/',
    })
  })

  it('counts a featured event that ends today as upcoming', () => {
    const card = pickFeatured([makeEvent({ startDate: '2026-12-14', endDate: TODAY })], [], TODAY)
    expect(card?.kind).toBe('event')
  })

  it('supports editor fallback to a chosen event, article, or brochure', () => {
    const past = makeEvent({
      id: 'ev-past',
      slug: 'past-event',
      title: 'Past Event',
      featured: false,
      startDate: '2025-03-01',
      endDate: '2025-03-02',
    })
    const article = makeEvent({
      id: 'art-1',
      slug: 'uk-compliance-guide',
      title: 'UK Compliance Guide',
      type: 'article',
      kind: null,
      featured: false,
      externalUrl: 'https://example.com/guide',
    })
    const customBrochure = makeBrochure({ id: 'br-2', slug: 'sams-pay', title: 'SAMS Pay' })

    expect(
      pickFeatured([past, article], [makeBrochure(), customBrochure], TODAY, {
        fallbackKind: 'event',
        fallbackEventId: 'ev-past',
      }),
    ).toMatchObject({ kind: 'event', title: 'Past Event', href: '/events-and-insights/past-event/' })

    expect(
      pickFeatured([past, article], [makeBrochure(), customBrochure], TODAY, {
        fallbackKind: 'article',
        fallbackEventSlug: 'uk-compliance-guide',
      }),
    ).toMatchObject({ kind: 'article', title: 'UK Compliance Guide', href: 'https://example.com/guide' })

    expect(
      pickFeatured([past], [makeBrochure(), customBrochure], TODAY, {
        fallbackKind: 'brochure',
        fallbackBrochureSlug: 'sams-pay',
      }),
    ).toMatchObject({ kind: 'brochure', title: 'SAMS Pay', href: '/brochures/sams-pay/' })
  })

  it('ignores upcoming articles and archived featured events for the automatic slot', () => {
    const article = makeEvent({ type: 'article', featured: true })
    const archived = makeEvent({ id: 'ev-3', archived: true, featured: true })
    const card = pickFeatured([article, archived], [makeBrochure()], TODAY)
    expect(card?.kind).toBe('brochure')
  })

  it('returns null when there is neither an event nor a matching brochure', () => {
    expect(pickFeatured([], [makeBrochure({ slug: 'other' })], TODAY)).toBeNull()
    expect(pickFeatured([], [], TODAY)).toBeNull()
  })
})
