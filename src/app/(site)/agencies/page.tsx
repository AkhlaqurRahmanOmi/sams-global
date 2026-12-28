import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/atoms/JsonLd'
import { CrmWorkflow } from '@/components/organisms/CrmWorkflow'
import { Hero } from '@/components/organisms/Hero'
import { ProgrammeCallout } from '@/components/organisms/ProgrammeCallout'
import { SceneTiles } from '@/components/organisms/SceneTiles'
import { PreviewCards } from '@/components/organisms/PreviewCards'
import { getAgenciesContent } from '@/lib/audience'
import { getPageHero } from '@/lib/hero'
import { breadcrumbList } from '@/lib/jsonld'
import { pageMetadata, toSeoImage } from '@/lib/page-metadata'
import { getPreviewCards } from '@/lib/preview-cards-data'


export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPageHero('agencies')

  return pageMetadata({
    path: '/agencies/',
    title: hero?.name ?? 'For agencies',
    description: hero?.intro,
    image: toSeoImage(hero?.desktopImage),
    seo: hero?.seo,
  })
}

export default async function AgenciesPage() {
  const [hero, content] = await Promise.all([getPageHero('agencies'), getAgenciesContent()])

  if (!hero) {
    notFound()
  }

  const breadcrumbSchema = breadcrumbList([
    { name: 'Home', url: '/' },
    { name: hero.name, url: '/agencies/' },
  ])

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <Hero hero={hero} titleId="agencies-hero-title" />
      {content && content.workflow.stages.length > 0 ? (
        <CrmWorkflow
          badge={content.workflow.badge}
          heading={content.workflow.heading}
          intro={content.workflow.intro}
          primary={content.workflow.primary}
          product={content.crmProduct}
          secondary={content.workflow.secondary}
          stages={content.workflow.stages}
        />
      ) : null}
      {content && content.tiles.items.length > 0 ? (
        <SceneTiles
          accent={content.crmProduct?.accent}
          heading={content.tiles.heading}
          items={content.tiles.items}
          link={content.tiles.link}
        />
      ) : null}
      {content?.programme ? (
        <ProgrammeCallout programme={content.programme} variant="card" />
      ) : null}
      <PreviewCards cards={await getPreviewCards('agencies')} />
    </>
  )
}
