import type { Metadata } from 'next'

import { JsonLd } from '@/components/atoms/JsonLd'
import { DoorCard, DoorCardGrid } from '@/components/molecules/DoorCard'
import { Hero } from '@/components/organisms/Hero'
import { HomeExpander } from '@/components/organisms/HomeExpander'
import { InAction } from '@/components/organisms/InAction'
import { ProductsOverview } from '@/components/organisms/ProductsOverview'
import { getPageHero } from '@/lib/hero'
import { getHomeContent } from '@/lib/home'
import { organization } from '@/lib/jsonld'
import { getSiteShell } from '@/lib/site-shell'

const DEFAULT_DESCRIPTION =
  'Practical tools that help universities and recruitment agencies work together with clarity, control and compliance.'

interface HomePageProps {
  searchParams: Promise<{ preview?: string | string[] }>
}

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPageHero('home')
  const title = hero?.headline ? `${hero.headline} — SAMS Global` : 'SAMS Global'
  const description = hero?.intro ?? DEFAULT_DESCRIPTION

  return {
    title,
    description,
    alternates: {
      canonical: '/',
    },
    openGraph: {
      title,
      description,
      url: '/',
      type: 'website',
    },
  }
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const [{ preview }, hero, home, shell] = await Promise.all([
    searchParams,
    getPageHero('home'),
    getHomeContent(),
    getSiteShell(),
  ])

  const organizationSchema = organization(shell.settings)
  const previewParam = Array.isArray(preview) ? preview[0] : preview
  const allProducts = [
    ...shell.productsByAudience.institutions,
    ...shell.productsByAudience.agencies,
  ]
  const fallbackPreviewKey = allProducts.some((p) => p.key === 'pay')
    ? 'pay'
    : (allProducts[0]?.key ?? 'pay')
  const selectedPreviewKey =
    previewParam && allProducts.some((p) => p.key === previewParam)
      ? previewParam
      : fallbackPreviewKey

  if (!hero) {
    return (
      <>
        <JsonLd data={organizationSchema} />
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
      <Hero hero={hero} titleId="home-hero-title">
        {home && home.doors.length > 0 ? (
          <DoorCardGrid>
            {home.doors.map((door) => (
              <DoorCard
                href={door.href}
                key={door.id}
                label={door.label}
                text={door.text}
              />
            ))}
          </DoorCardGrid>
        ) : null}
      </Hero>
      {home ? (
        <>
          <InAction
            heading={home.inAction.heading}
            products={allProducts}
            selectedKey={selectedPreviewKey}
          />
          <ProductsOverview
            agencyProducts={shell.productsByAudience.agencies}
            copy={home.products}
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
    </>
  )
}
