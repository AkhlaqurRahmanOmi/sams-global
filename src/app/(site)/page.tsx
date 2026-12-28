import type { Metadata } from 'next'

import { JsonLd } from '@/components/atoms/JsonLd'
import { DoorCard, DoorCardGrid } from '@/components/molecules/DoorCard'
import { FeatureLink } from '@/components/molecules/FeatureLink'
import { Hero } from '@/components/organisms/Hero'
import { HomeExpander } from '@/components/organisms/HomeExpander'
import { InAction } from '@/components/organisms/InAction'
import { ProductsOverview } from '@/components/organisms/ProductsOverview'
import { StatGroup } from '@/components/organisms/StatGroup'
import { PARTNERS_LINK, TrustedBy } from '@/components/organisms/TrustedBy'
import { PreviewCards } from '@/components/organisms/PreviewCards'
import { getPublishedBrochures } from '@/lib/brochures-data'
import { todayIn } from '@/lib/events/dates'
import { getPublishedEvents } from '@/lib/events-data'
import { getPageHero } from '@/lib/hero'
import { pickFeatured } from '@/lib/home/featured'
import { getPublishedHomepageFallback } from '@/lib/home/featured-data'
import { getHomeContent } from '@/lib/home'
import { organization, website } from '@/lib/jsonld'
import { pageMetadata, toSeoImage } from '@/lib/page-metadata'
import { getPreviewCards } from '@/lib/preview-cards-data'
import { getProductPreviews } from '@/lib/previews-data'
import { SITE_NAME } from '@/lib/seo'
import { getSiteShell } from '@/lib/site-shell'
import { getLogoStrip, getSlotSets } from '@/lib/statistics-data'

interface HomePageProps {
  searchParams: Promise<{ preview?: string | string[] }>
}

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPageHero('home')

  return pageMetadata({
    path: '/',
    title: hero?.headline ?? 'SAMS Global',
    description: hero?.intro,
    image: toSeoImage(hero?.desktopImage),
    seo: hero?.seo,
  })
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const [{ preview }, hero, home, shell, stats, logos, previews, cards, events, brochures, fallback] =
    await Promise.all([
    searchParams,
    getPageHero('home'),
    getHomeContent(),
    getSiteShell(),
    getSlotSets(['homePay', 'homeManage', 'homePlanner', 'homeCrm'] as const),
    getLogoStrip(),
    getProductPreviews(),
    getPreviewCards('home'),
    getPublishedEvents(),
    getPublishedBrochures(),
    getPublishedHomepageFallback(),
  ])
  const featured = pickFeatured(events, brochures, todayIn(), fallback)

  const organizationSchema = organization(shell.settings)
  const websiteSchema = website(SITE_NAME)
  const previewParam = Array.isArray(preview) ? preview[0] : preview
  const allProducts = [
    ...shell.productsByAudience.institutions,
    ...shell.productsByAudience.agencies,
  ]
  const selectedPreviewKey = previewParam ?? null

  if (!hero) {
    return (
      <>
        <JsonLd data={organizationSchema} />
        <JsonLd data={websiteSchema} />
        <section className="u-container">
          <h1>SAMS Global</h1>
          <p>Foundation in progress.</p>
        </section>
      </>
    )
  }

  return (
    <>
      <JsonLd data={organizationSchema} />
      <JsonLd data={websiteSchema} />
      <Hero hero={hero} titleId="home-hero-title">
        {home && home.doors.length > 0 ? (
          <DoorCardGrid>
            {home.doors.map((door) => (
              <DoorCard href={door.href} key={door.id} label={door.label} text={door.text} />
            ))}
          </DoorCardGrid>
        ) : null}
      </Hero>
      {home ? (
        <>
          <InAction
            heading={home.inAction.heading}
            previews={previews}
            products={allProducts}
            selectedKey={selectedPreviewKey}
          />
          <TrustedBy heading="Trusted by institutions" link={PARTNERS_LINK} logos={logos}>
            <StatGroup sets={[stats.homePay, stats.homeManage, stats.homePlanner]} />
            {featured ? <FeatureLink card={featured} /> : null}
          </TrustedBy>
          <ProductsOverview
            agencyProducts={shell.productsByAudience.agencies}
            copy={home.products}
            crmStats={stats.homeCrm}
            institutionProducts={shell.productsByAudience.institutions}
            programmeCard={home.programmeCard}
          />
          <HomeExpander
            compliance={home.compliance}
            demo={home.demo}
            expander={home.expander}
            strategy={home.strategy}
          />
        </>
      ) : null}
      <PreviewCards cards={cards} />
    </>
  )
}
