import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/atoms/JsonLd'
import { PageRenderer } from '@/components/organisms/PageRenderer'
import { PreviewCards } from '@/components/organisms/PreviewCards'
import { breadcrumbList } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/page-metadata'
import { loadPageRenderContext } from '@/lib/pages/load-render'
import { toCreatedPageContent } from '@/lib/pages/serialize'
import { normalizePageSlug } from '@/lib/pages/slug'
import { getPayloadClient } from '@/lib/payload'
import { getPreviewCards } from '@/lib/preview-cards-data'

export const dynamic = 'force-dynamic'

interface CreatedSlugPageProps {
  params: Promise<{ slug: string }>
}

async function fetchPublishedCreatedPage(rawSlug: string) {
  const slug = normalizePageSlug(rawSlug)
  if (!slug) return null
  const payload = await getPayloadClient()
  const found = await payload
    .find({
      collection: 'pages',
      depth: 2,
      draft: false,
      limit: 1,
      overrideAccess: true,
      where: {
        and: [
          { slug: { equals: slug } },
          { _status: { equals: 'published' } },
          { archived: { not_equals: true } },
          { replacementOf: { exists: false } },
        ],
      },
    })
    .catch(() => null)

  return (found?.docs?.[0] as unknown as Record<string, unknown> | undefined) ?? null
}

export async function generateMetadata({
  params,
}: CreatedSlugPageProps): Promise<Metadata> {
  const { slug } = await params
  const doc = await fetchPublishedCreatedPage(slug)
  if (!doc) return {}

  const content = toCreatedPageContent(doc)
  return pageMetadata({
    path: `/${content.slug}/`,
    title: content.title,
    description: content.hero.subtitle || undefined,
    image: content.hero.image?.src
      ? {
          url: content.hero.image.src,
          width: 1200,
          height: 800,
          alt: content.hero.image.alt || content.title,
        }
      : null,
  })
}

export default async function CreatedSlugPage({ params }: CreatedSlugPageProps) {
  const { slug } = await params
  const doc = await fetchPublishedCreatedPage(slug)
  if (!doc) {
    notFound()
  }

  const content = toCreatedPageContent(doc)
  const { brochuresBySlug, statisticsById } = await loadPageRenderContext()
  const cards = await getPreviewCards('about').catch(() => [])

  const breadcrumbSchema = breadcrumbList([
    { name: 'Home', url: '/' },
    { name: content.title, url: `/${content.slug}/` },
  ])

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <PageRenderer
        page={content}
        brochuresBySlug={brochuresBySlug}
        statisticsById={statisticsById}
      />
      {cards.length > 0 ? <PreviewCards cards={cards} /> : null}
    </>
  )
}
