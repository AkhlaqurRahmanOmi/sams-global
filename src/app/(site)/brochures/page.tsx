import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Eyebrow } from '@/components/atoms/Eyebrow'
import { JsonLd } from '@/components/atoms/JsonLd'
import { BrochureGroup } from '@/components/organisms/BrochureGroup'
import { FeaturedBrochure } from '@/components/organisms/FeaturedBrochure'
import { Hero } from '@/components/organisms/Hero'
import { PreviewCards } from '@/components/organisms/PreviewCards'
import { groupBrochures } from '@/lib/brochures/groups'
import { getBrochuresContent, getPublishedBrochures } from '@/lib/brochures-data'
import { getPageHero } from '@/lib/hero'
import { breadcrumbList } from '@/lib/jsonld'
import { getSiteShell } from '@/lib/site-shell'
import { pageMetadata, toSeoImage } from '@/lib/page-metadata'
import { getPreviewCards } from '@/lib/preview-cards-data'

export const dynamic = 'force-dynamic'


export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPageHero('brochures')

  return pageMetadata({
    path: '/brochures/',
    title: hero?.name ?? 'Brochures',
    description: hero?.intro,
    image: toSeoImage(hero?.desktopImage),
    seo: hero?.seo,
  })
}

export default async function BrochuresPage() {
  const [hero, brochures, content, shell] = await Promise.all([
    getPageHero('brochures'),
    getPublishedBrochures(),
    getBrochuresContent(),
    getSiteShell(),
  ])

  if (!hero) {
    notFound()
  }

  const grouped = groupBrochures(brochures, shell.productsByAudience)

  const breadcrumbSchema = breadcrumbList([
    { name: 'Home', url: '/' },
    { name: hero.name, url: '/brochures/' },
  ])

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <Hero
        badge={<Eyebrow variant="plain">{hero.eyebrow ?? 'Brochures'}</Eyebrow>}
        hero={hero}
        titleId="brochures-hero-title"
      />
      {grouped.featured ? (
        <FeaturedBrochure brochure={grouped.featured} featuredLabel={content.featuredLabel} />
      ) : null}
      <BrochureGroup
        brochures={grouped.institutions}
        emptyMany={content.emptyMany}
        emptyOne={content.emptyOne}
        featuredSlug={grouped.featured?.slug ?? null}
        heading={content.groups.institutions.heading}
        id="grp-institutions"
        intro={content.groups.institutions.intro}
        missingProducts={grouped.missingInstitutions}
        tone="pale"
      />
      <BrochureGroup
        brochures={grouped.agencies}
        emptyMany={content.emptyMany}
        emptyOne={content.emptyOne}
        featuredSlug={grouped.featured?.slug ?? null}
        heading={content.groups.agencies.heading}
        id="grp-agencies"
        intro={content.groups.agencies.intro}
        missingProducts={grouped.missingAgencies}
        tone="white"
      />
      <PreviewCards cards={await getPreviewCards('brochures')} />
    </>
  )
}
