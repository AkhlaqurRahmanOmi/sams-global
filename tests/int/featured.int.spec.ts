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
    featured: false,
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

describe('pickFeatured', () => {
  it('chooses the next upcoming event', () => {
    const later = makeEvent({ id: 'ev-2', slug: 'later', title: 'Later', startDate: '2027-05-01', endDate: '2027-05-01' })
    const card = pickFeatured([later, makeEvent()], [makeBrochure()], TODAY)
    expect(card).toEqual({
      kind: 'event',
      eyebrow: 'What’s coming up',
      title: 'Conference – Operational Maturity 2027',
      body: '26–27 January 2027 · Sheffield Hallam University. Two days on agent management.',
      cta: 'Find out more and register',
      href: '/events-and-insights/conference-2027/',
    })
  })

  it('counts an event that ends today as upcoming', () => {
    const card = pickFeatured([makeEvent({ startDate: '2026-12-14', endDate: TODAY })], [], TODAY)
    expect(card?.kind).toBe('event')
  })

  it('skips past events and falls back to the brochure', () => {
    const past = makeEvent({ startDate: '2025-03-01', endDate: '2025-03-02' })
    const card = pickFeatured([past], [makeBrochure()], TODAY)
    expect(card).toMatchObject({ kind: 'brochure', eyebrow: 'Featured resource', href: '/brochures/sams-global/' })
  })

  it('uses sams-global even when another brochure is flagged featured', () => {
    const featured = makeBrochure({ id: 'br-2', slug: 'sams-pay', title: 'SAMS Pay', featured: true })
    const card = pickFeatured([], [featured, makeBrochure()], TODAY)
    expect(card?.href).toBe('/brochures/sams-global/')
  })

  it('ignores upcoming articles and archived events', () => {
    const article = makeEvent({ type: 'article' })
    const archived = makeEvent({ id: 'ev-3', archived: true })
    const card = pickFeatured([article, archived], [makeBrochure()], TODAY)
    expect(card?.kind).toBe('brochure')
  })

  it('returns null when there is neither an event nor a brochure', () => {
    expect(pickFeatured([], [makeBrochure({ slug: 'other' })], TODAY)).toBeNull()
    expect(pickFeatured([], [], TODAY)).toBeNull()
  })
})
