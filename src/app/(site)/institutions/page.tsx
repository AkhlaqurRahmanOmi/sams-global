import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/atoms/JsonLd'
import { AudienceProducts } from '@/components/organisms/AudienceProducts'
import { CtaBand } from '@/components/organisms/CtaBand'
import { HeroBlend } from '@/components/organisms/HeroBlend'
import { ProgrammeCallout } from '@/components/organisms/ProgrammeCallout'
import { UsesGrid } from '@/components/organisms/UsesGrid'
import { getInstitutionsContent } from '@/lib/audience'
import { getPageHero } from '@/lib/hero'
import { breadcrumbList } from '@/lib/jsonld'
import { getSiteShell } from '@/lib/site-shell'

const DEFAULT_DESCRIPTION =
  'Keep track of your agency network, plan recruitment activity and verify commission claims.'

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPageHero('institutions')
  const title = `${hero?.name ?? 'For institutions'} — SAMS Global`
  const description = hero?.intro ?? DEFAULT_DESCRIPTION
  const canonical = '/institutions/'

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
    },
  }
}

export default async function InstitutionsPage() {
  const [hero, content, shell] = await Promise.all([
    getPageHero('institutions'),
    getInstitutionsContent(),
    getSiteShell(),
  ])

  if (!hero) {
    notFound()
  }

  const breadcrumbSchema = breadcrumbList([
    { name: 'Home', url: '/' },
    { name: hero.name, url: '/institutions/' },
  ])

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <HeroBlend hero={hero} titleId="institutions-hero-title" />
      {content && content.products.items.length > 0 ? (
        <AudienceProducts
          heading={content.products.heading}
          independence={content.products.independence}
          items={content.products.items}
        />
      ) : null}
      {content && content.uses.items.length > 0 ? (
        <UsesGrid
          heading={content.uses.heading}
          intro={content.uses.intro}
          items={content.uses.items}
        />
      ) : null}
      {content?.programme ? (
        <ProgrammeCallout programme={content.programme} variant="strip" />
      ) : null}
      {content?.demo ? (
        <CtaBand
          button={{ href: content.demo.href, label: content.demo.label }}
          contact={{
            email: shell.settings.email,
            phone: shell.settings.phone,
            phoneHref: shell.settings.phoneHref,
          }}
          heading={content.demo.heading}
          id="book-demo"
          text={content.demo.text}
          variant="light"
        />
      ) : null}
    </>
  )
}
