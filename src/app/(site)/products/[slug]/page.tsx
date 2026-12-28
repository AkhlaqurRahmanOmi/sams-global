import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/atoms/JsonLd'
import { ProductPage } from '@/components/templates/ProductPage'
import { PreviewCards } from '@/components/organisms/PreviewCards'
import { getPublishedBrochures } from '@/lib/brochures-data'
import { isEmailSenderConfigured } from '@/lib/email/adapter'
import { getPageHero, type HeroData } from '@/lib/hero'
import { breadcrumbList } from '@/lib/jsonld'
import { getProductPage, type ProductSummary } from '@/lib/product-page'
import { getSlotSets } from '@/lib/statistics-data'
import { productSlotKey } from '@/lib/statistics/slots'
import { SITE_PAGE_KEYS, type SitePageKey } from '@/payload/fields/hero'
import { pageMetadata, toSeoImage } from '@/lib/page-metadata'
import { getPreviewCards } from '@/lib/preview-cards-data'
import { getProductPreviews } from '@/lib/previews-data'
import { buildPreviewView } from '@/lib/previews/view'
import { PREVIEW_KEYS, type PreviewKey } from '@/lib/previews/types'
import { getSiteShell } from '@/lib/site-shell'
import { productBrochureLink } from '@/lib/product-brochure'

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

  return pageMetadata({
    path: `/products/${data.product.slug}/`,
    title: data.product.name,
    description: hero.intro ?? data.product.task,
    image: toSeoImage(hero.desktopImage),
    seo: data.seo,
  })
}

export default async function ProductSlugPage({ params }: ProductRouteProps) {
  const { slug } = await params
  const data = await getProductPage(slug)

  if (!data) {
    notFound()
  }

  const slotKey = productSlotKey(data.product.key)
  const [hero, sets, brochures, previews, shell] = await Promise.all([
    resolveHeroForProduct(data.product),
    slotKey ? getSlotSets([slotKey]) : Promise.resolve(null),
    getPublishedBrochures(),
    getProductPreviews(),
    getSiteShell(),
  ])
  const numbers = slotKey && sets ? sets[slotKey] : undefined
  const brochure = productBrochureLink(data.product, brochures)
  const previewKey = (PREVIEW_KEYS as readonly string[]).includes(data.product.key)
    ? (data.product.key as PreviewKey)
    : null
  const shellProduct = [
    ...shell.productsByAudience.institutions,
    ...shell.productsByAudience.agencies,
  ].find((item) => item.key === data.product.key)
  const preview = previewKey
    ? { view: buildPreviewView(previewKey, previews), logo: shellProduct?.logo ?? null }
    : null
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
      <ProductPage
        brochure={brochure}
        calculatorEnabled={isEmailSenderConfigured()}
        hero={hero}
        numbers={numbers}
        page={data.page}
        preview={preview}
        product={data.product}
      />
      {isSitePageKey(data.product.key) ? (
        <PreviewCards cards={await getPreviewCards(data.product.key)} />
      ) : null}
    </>
  )
}
