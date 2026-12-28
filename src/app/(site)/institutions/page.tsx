import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/atoms/JsonLd'
import { AudienceProducts } from '@/components/organisms/AudienceProducts'
import { CtaBand } from '@/components/organisms/CtaBand'
import { HeroBlend } from '@/components/organisms/HeroBlend'
import { ProgrammeCallout } from '@/components/organisms/ProgrammeCallout'
import { UsesGrid } from '@/components/organisms/UsesGrid'
import { getInstitutionsContent } from '@/lib/audience'
import { SAMS_CALCULATOR_PATH } from '@/lib/calculator/formulas'
import { isEmailSenderConfigured } from '@/lib/email/adapter'
import { getPageHero } from '@/lib/hero'
import { StatTiles } from '@/components/organisms/StatTiles'
import { PARTNERS_LINK, TrustedBy } from '@/components/organisms/TrustedBy'
import { PreviewCards } from '@/components/organisms/PreviewCards'
import { breadcrumbList } from '@/lib/jsonld'
import { getLogoStrip, getSlotSets } from '@/lib/statistics-data'
import { getSiteShell } from '@/lib/site-shell'
import { pageMetadata, toSeoImage } from '@/lib/page-metadata'
import { getPreviewCards } from '@/lib/preview-cards-data'


export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPageHero('institutions')

  return pageMetadata({
    path: '/institutions/',
    title: hero?.name ?? 'For institutions',
    description: hero?.intro,
    image: toSeoImage(hero?.desktopImage),
    seo: hero?.seo,
  })
}

export default async function InstitutionsPage() {
  const [hero, content, shell, stats, logos] = await Promise.all([
    getPageHero('institutions'),
    getInstitutionsContent(),
    getSiteShell(),
    getSlotSets(['institutions'] as const),
    getLogoStrip(),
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
          action={
            isEmailSenderConfigured()
              ? { label: 'SAMS Pay savings calculator', href: SAMS_CALCULATOR_PATH }
              : null
          }
          heading={content.products.heading}
          independence={content.products.independence}
          items={content.products.items}
        />
      ) : null}
      <TrustedBy
        heading="Trusted by institutions"
        headingId="inst-trusted-title"
        link={PARTNERS_LINK}
        logos={logos}
      >
        <StatTiles headingId="inst-nums" set={stats.institutions} variant="list" />
      </TrustedBy>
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
      <PreviewCards cards={await getPreviewCards('institutions')} />
    </>
  )
}
