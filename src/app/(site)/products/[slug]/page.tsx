import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/atoms/JsonLd'
import { ProductPage } from '@/components/templates/ProductPage'
import { getPageHero, type HeroData } from '@/lib/hero'
import { breadcrumbList } from '@/lib/jsonld'
import { getProductPage, type ProductSummary } from '@/lib/product-page'
import { SITE_PAGE_KEYS, type SitePageKey } from '@/payload/fields/hero'

export const dynamicParams = true

interface ProductRouteProps {
  params: Promise<{ slug: string }>
}

function isSitePageKey(key: string): key is SitePageKey {
  return (SITE_PAGE_KEYS as readonly string[]).includes(key)
}

async function resolveHeroForProduct(product: ProductSummary): Promise<HeroData> {
  if (isSitePageKey(product.key)) {
    const hero = await getPageHero(product.key)
    if (hero) {
      return hero
    }
  }

  return {
    key: isSitePageKey(product.key) ? product.key : 'pay',
    name: product.name,
    route: `/products/${product.slug}/`,
    eyebrow: product.name,
    headline: product.name,
    intro: product.task,
    primary: {
      label: 'Book a demo',
      href: `/contact/?type=demo&product=${product.slug}`,
    },
    secondary: null,
    desktopImage: null,
    phoneImage: null,
    crop: { x: 50, y: 50, zoom: 1 },
    note: null,
    layout: 'narrow',
  }
}

export async function generateMetadata({ params }: ProductRouteProps): Promise<Metadata> {
  const { slug } = await params
  const data = await getProductPage(slug)

  if (!data) {
    return {}
  }

  const hero = await resolveHeroForProduct(data.product)
  const title = `${data.product.name} — SAMS Global`
  const description = hero.intro ?? data.product.task
  const canonical = `/products/${data.product.slug}/`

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

export default async function ProductSlugPage({ params }: ProductRouteProps) {
  const { slug } = await params
  const data = await getProductPage(slug)

  if (!data) {
    notFound()
  }

  const hero = await resolveHeroForProduct(data.product)
  const audienceCrumb =
    data.product.audience === 'agencies'
      ? { name: 'For agencies', url: '/agencies/' }
      : { name: 'For institutions', url: '/institutions/' }

  const breadcrumbSchema = breadcrumbList([
    { name: 'Home', url: '/' },
    audienceCrumb,
    { name: data.product.name, url: `/products/${data.product.slug}/` },
  ])

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <ProductPage hero={hero} page={data.page} product={data.product} />
    </>
  )
}
