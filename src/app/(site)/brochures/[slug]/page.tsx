import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/atoms/JsonLd'
import { BrochureDetail } from '@/components/organisms/BrochureDetail'
import { getBrochureBySlug, getBrochuresContent } from '@/lib/brochures-data'
import { breadcrumbList } from '@/lib/jsonld'
import { pageMetadata, toSeoImage } from '@/lib/page-metadata'

import { requestBrochure } from './actions'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const brochure = await getBrochureBySlug(slug)

  if (!brochure) {
    return {}
  }

  return pageMetadata({
    path: `/brochures/${brochure.slug}/`,
    title: brochure.title,
    description: brochure.description,
    image: toSeoImage(brochure.cover),
    seo: brochure.seo,
  })
}

export default async function BrochureDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [brochure, content] = await Promise.all([getBrochureBySlug(slug), getBrochuresContent()])

  if (!brochure) {
    notFound()
  }

  const breadcrumbSchema = breadcrumbList([
    { name: 'Home', url: '/' },
    { name: 'Brochures', url: '/brochures/' },
    { name: brochure.title, url: `/brochures/${brochure.slug}/` },
  ])

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <BrochureDetail action={requestBrochure} brochure={brochure} content={content} />
    </>
  )
}
