import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/atoms/JsonLd'
import { EventList } from '@/components/organisms/EventList'
import { EventTabs } from '@/components/organisms/EventTabs'
import { Hero } from '@/components/organisms/Hero'
import { PreviewCards } from '@/components/organisms/PreviewCards'
import { todayIn } from '@/lib/events/dates'
import { resolveTab, splitEvents } from '@/lib/events/lists'
import { getEventsContent, getPublishedEvents } from '@/lib/events-data'
import { getServerSideURL } from '@/lib/getURL'
import { getPageHero } from '@/lib/hero'
import { breadcrumbList } from '@/lib/jsonld'
import { pageMetadata, toSeoImage } from '@/lib/page-metadata'
import { getPreviewCards } from '@/lib/preview-cards-data'

export const dynamic = 'force-dynamic'


export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPageHero('events')

  return pageMetadata({
    path: '/events-and-insights/',
    title: hero?.name ?? 'Events and Insights',
    description: hero?.intro,
    image: toSeoImage(hero?.desktopImage),
    seo: hero?.seo,
  })
}

export default async function EventsInsightsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const [resolvedParams, hero, events, content] = await Promise.all([
    searchParams,
    getPageHero('events'),
    getPublishedEvents(),
    getEventsContent(),
  ])

  if (!hero) {
    notFound()
  }

  const activeTab = resolveTab(resolvedParams.tab)
  const today = todayIn('Europe/London')
  const split = splitEvents(events, today)

  const baseUrl = getServerSideURL().replace(/\/+$/, '')
  const shareUrl =
    activeTab === 'upcoming'
      ? `${baseUrl}/events-and-insights/`
      : `${baseUrl}/events-and-insights/?tab=${activeTab}`

  const breadcrumbSchema = breadcrumbList([
    { name: 'Home', url: '/' },
    { name: hero.name, url: '/events-and-insights/' },
  ])

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <Hero hero={hero} titleId="events-hero-title" />
      <EventTabs activeTab={activeTab} content={content} shareUrl={shareUrl} />
      <EventList activeTab={activeTab} content={content} split={split} />
      <PreviewCards cards={await getPreviewCards('events')} />
    </>
  )
}
