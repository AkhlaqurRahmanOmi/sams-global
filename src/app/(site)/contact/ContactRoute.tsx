import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/atoms/JsonLd'
import { ContactPageTemplate } from '@/components/templates/ContactPage'
import { PreviewCards } from '@/components/organisms/PreviewCards'
import { getContactContent } from '@/lib/contact-page'
import { resolveProduct, resolveType } from '@/lib/contact/params'
import { CONTACT_TYPES, type ContactProductOption, type ContactRoute } from '@/lib/contact/types'
import { getPageHero, type HeroData } from '@/lib/hero'
import { breadcrumbList } from '@/lib/jsonld'
import { getSiteShell } from '@/lib/site-shell'
import { pageMetadata, toSeoImage } from '@/lib/page-metadata'
import { getPreviewCards } from '@/lib/preview-cards-data'

import { submitContact } from './actions'

export type ContactSearchParams = Record<string, string | string[] | undefined>

async function resolveContactPageData(route: ContactRoute, searchParams: ContactSearchParams) {
  const [hero, content, shell] = await Promise.all([
    getPageHero('contact'),
    getContactContent(),
    getSiteShell(),
  ])

  const allProducts = [
    ...shell.productsByAudience.institutions,
    ...shell.productsByAudience.agencies,
  ]
  const productOptions: ContactProductOption[] = allProducts.map((product) => ({
    id: product.id,
    key: product.key,
    slug: product.slug,
    name: product.name,
  }))

  const routeDefault = route === 'book-a-demo' ? 'demo' : 'enquiry'
  const type = resolveType(searchParams.type, routeDefault)
  const productKey = resolveProduct(searchParams.product, productOptions)
  const selectedProduct = productKey
    ? (productOptions.find((product) => product.key === productKey) ?? null)
    : null

  return {
    hero,
    content,
    shell,
    productOptions,
    type,
    selectedProduct,
  }
}

export async function buildContactMetadata(
  route: ContactRoute,
  searchParams: ContactSearchParams,
): Promise<Metadata> {
  const { hero, content, type, selectedProduct } = await resolveContactPageData(
    route,
    searchParams,
  )
  const typeCopy = content?.types[type]

  const baseHeading = typeCopy?.heading ?? (route === 'book-a-demo' ? 'Book a demo' : 'Contact us')
  const heading =
    type === 'demo' && selectedProduct ? `${baseHeading}: ${selectedProduct.name}` : baseHeading

  // Spec 14: query variants (?type=, ?product=) canonicalise to the route itself.
  return pageMetadata({
    path: route === 'book-a-demo' ? '/book-a-demo/' : '/contact/',
    title: heading,
    description:
      typeCopy?.intro ??
      'Book a demo, request the brochure, or ask a question about SAMS Global platforms.',
    image: toSeoImage(hero?.desktopImage),
    seo: hero?.seo,
  })
}

export async function ContactRouteView({
  route,
  searchParams,
}: {
  route: ContactRoute
  searchParams: ContactSearchParams
}) {
  const { hero, content, shell, productOptions, type, selectedProduct } =
    await resolveContactPageData(route, searchParams)

  if (!hero || !content) {
    notFound()
  }

  const basePath = route === 'book-a-demo' ? '/book-a-demo/' : '/contact/'
  const typeCopy = content.types[type]
  const heading =
    type === 'demo' && selectedProduct
      ? `${typeCopy.heading}: ${selectedProduct.name}`
      : typeCopy.heading

  const heroForType: HeroData = {
    ...hero,
    headline: heading,
    intro: typeCopy.intro,
    primary: null,
    secondary: null,
    layout: 'wide',
  }

  const tabs = CONTACT_TYPES.map((tabType) => {
    const query = new URLSearchParams({ type: tabType })
    if (selectedProduct) {
      query.set('product', selectedProduct.slug)
    }

    return {
      key: tabType,
      label: content.types[tabType].tabLabel,
      href: `${basePath}?${query.toString()}`,
      active: tabType === type,
    }
  })

  const resetQuery = new URLSearchParams({ type })
  if (selectedProduct) {
    resetQuery.set('product', selectedProduct.slug)
  }
  const resetHref = `${basePath}?${resetQuery.toString()}`

  const strParam = (val: string | string[] | undefined, maxLen: number) => {
    const raw = Array.isArray(val) ? val[0] : val
    return typeof raw === 'string' && raw.trim() ? raw.trim().slice(0, maxLen) : ''
  }
  const initialValues = {
    name: strParam(searchParams.name, 120),
    email: strParam(searchParams.email, 254),
    organisation: strParam(searchParams.organisation, 160),
    message: strParam(searchParams.message, 2000),
  }

  const breadcrumbSchema = breadcrumbList([
    { name: 'Home', url: '/' },
    { name: hero.name, url: basePath },
  ])

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <ContactPageTemplate
        action={submitContact}
        content={content}
        hero={heroForType}
        initialProduct={selectedProduct?.key ?? null}
        initialValues={initialValues}
        page={route}
        productOptions={productOptions}
        resetHref={resetHref}
        settings={shell.settings}
        tabs={tabs}
        type={type}
      />
      <PreviewCards cards={await getPreviewCards('contact')} />
    </>
  )
}
