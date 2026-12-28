import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/atoms/JsonLd'
import { AboutHow } from '@/components/organisms/AboutHow'
import { AboutPartners } from '@/components/organisms/AboutPartners'
import { AboutStory } from '@/components/organisms/AboutStory'
import { CtaBand } from '@/components/organisms/CtaBand'
import { Hero } from '@/components/organisms/Hero'
import { TeamGrid } from '@/components/organisms/TeamGrid'
import { PreviewCards } from '@/components/organisms/PreviewCards'
import { getAboutContent } from '@/lib/about'
import { getPageHero } from '@/lib/hero'
import { breadcrumbList } from '@/lib/jsonld'
import { getSlotSets } from '@/lib/statistics-data'
import { pageMetadata, toSeoImage } from '@/lib/page-metadata'
import { getPreviewCards } from '@/lib/preview-cards-data'


export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPageHero('about')

  return pageMetadata({
    path: '/about/',
    title: hero?.name ?? 'About us',
    description: hero?.intro,
    image: toSeoImage(hero?.desktopImage),
    seo: hero?.seo,
  })
}

export default async function AboutPage() {
  const [hero, content, stats] = await Promise.all([
    getPageHero('about'),
    getAboutContent(),
    getSlotSets(['about'] as const),
  ])

  if (!hero) {
    notFound()
  }

  const aboutHero = {
    ...hero,
    eyebrow: hero.eyebrow ?? 'About SAMS Global',
    primary: hero.primary ?? {
      label: `${content?.heroButtonLabel ?? 'Our partners'} ↓`,
      href: '#our-partners',
    },
  }

  const breadcrumbSchema = breadcrumbList([
    { name: 'Home', url: '/' },
    { name: hero.name, url: '/about/' },
  ])

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <Hero hero={aboutHero} titleId="about-title" />
      {content ? (
        <>
          <AboutStory story={content.story} />
          <AboutHow how={content.how} />
          <AboutPartners
            collaborations={content.collaborations}
            devPartners={content.devPartners}
            figures={stats.about}
            partners={content.partners}
            quotes={content.quotes}
            videos={content.videos}
          />
          <TeamGrid team={content.team} />
          <CtaBand
            button={{ href: '/book-a-demo/', label: 'Book a demo' }}
            heading={content.closing.heading}
            headingId="about-closing-title"
            secondaryButton={{ href: '/contact/', label: 'Contact us' }}
            text={content.closing.text}
            variant="teal"
          />
        </>
      ) : null}
      <PreviewCards cards={await getPreviewCards('about')} />
    </>
  )
}
