import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/atoms/JsonLd'
import { StatusPill } from '@/components/atoms/StatusPill'
import { EventAction } from '@/components/organisms/EventAction'
import { EventRecap } from '@/components/organisms/EventRecap'
import { Hero } from '@/components/organisms/Hero'
import { isUpcomingEvent, todayIn } from '@/lib/events/dates'
import { cleanSource } from '@/lib/events/validate'
import { eventJsonLd, eventStatus } from '@/lib/events/view'
import { getEventBySlug, getEventsContent } from '@/lib/events-data'
import { getServerSideURL } from '@/lib/getURL'
import { getPageHero } from '@/lib/hero'
import { breadcrumbList } from '@/lib/jsonld'
import { pageMetadata, toSeoImage } from '@/lib/page-metadata'

import { registerForEvent } from './actions'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const [event, eventsHero] = await Promise.all([getEventBySlug(slug), getPageHero('events')])

  if (!event) {
    return {}
  }

  return pageMetadata({
    path: `/events-and-insights/${event.slug}/`,
    title: event.title,
    description: event.summary,
    image: toSeoImage(eventsHero?.desktopImage),
    seo: event.seo,
  })
}

export default async function EventDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const [{ slug }, resolvedSearchParams] = await Promise.all([params, searchParams])
  const [event, eventsHero, content] = await Promise.all([
    getEventBySlug(slug),
    getPageHero('events'),
    getEventsContent(),
  ])

  if (!event) {
    notFound()
  }

  const today = todayIn(event.timeZone)
  const upcoming = isUpcomingEvent(event, today)
  const status = eventStatus(event, upcoming)
  const source = cleanSource(resolvedSearchParams.src)

  const tabKey = upcoming ? 'upcoming' : event.kind === 'webinar' ? 'webinars' : 'past'
  const tabHref =
    tabKey === 'upcoming' ? '/events-and-insights/' : `/events-and-insights/?tab=${tabKey}`
  const tabLabel = content.tabs[tabKey].label

  const heroData = {
    key: 'events' as const,
    name: event.title,
    route: `/events-and-insights/${event.slug}`,
    eyebrow: null,
    headline: event.title,
    intro: event.summary,
    primary: null,
    secondary: null,
    desktopImage: eventsHero?.desktopImage ?? null,
    phoneImage: eventsHero?.phoneImage ?? null,
    crop: eventsHero?.crop ?? { x: 50, y: 50, zoom: 1 },
    note: null,
    layout: 'wide' as const,
  }

  const heroMeta = [event.dateLabel, event.location].filter(Boolean).join(' · ')
  const baseUrl = getServerSideURL()

  const breadcrumbSchema = breadcrumbList([
    { name: 'Home', url: '/' },
    { name: 'Events and Insights', url: '/events-and-insights/' },
    { name: event.title, url: `/events-and-insights/${event.slug}/` },
  ])

  const eventSchema = eventJsonLd(event, upcoming, baseUrl)

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={eventSchema} />
      <Hero
        badge={<StatusPill tone={status.tone}>{status.label}</StatusPill>}
        breadcrumb={[
          { label: 'Events and Insights', href: '/events-and-insights/' },
          { label: tabLabel, href: tabHref },
          { label: event.title },
        ]}
        hero={heroData}
        subtitle={heroMeta}
        titleId="event-title"
      />
      {upcoming ? (
        <EventAction action={registerForEvent} event={event} source={source} />
      ) : (
        <EventRecap event={event} />
      )}
    </>
  )
}
