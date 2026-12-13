import type { CSSProperties } from 'react'

import type { BreadcrumbItem } from '@/components/molecules/Breadcrumb'
import { CtaBand } from '@/components/organisms/CtaBand'
import { Hero } from '@/components/organisms/Hero'
import { ProductDetail } from '@/components/organisms/ProductDetail'
import { ProductHow } from '@/components/organisms/ProductHow'
import { ProductStart } from '@/components/organisms/ProductStart'
import type { HeroData } from '@/lib/hero'
import type { ProductPageContent, ProductSummary } from '@/lib/product-page'
import type { StatSetView } from '@/lib/statistics/set'

import './ProductPage.css'

export interface ProductPageProps {
  product: ProductSummary
  hero: HeroData
  page: ProductPageContent
  numbers?: StatSetView
}

function formatDemoLabel(productName: string): string {
  const shortName = productName.replace(/^SAMS\s+/i, '').trim()
  return shortName ? `Book a ${shortName} demo` : 'Book a demo'
}

export function ProductPage({ product, hero, page, numbers }: ProductPageProps) {
  const accentVars = {
    '--accent-main': product.accent.main,
    '--accent-text': product.accent.text,
    '--accent-tint': product.accent.tint,
    '--accent-line': product.accent.line,
    '--accent-on': product.accent.on,
  } as CSSProperties

  const breadcrumb: BreadcrumbItem[] = [
    product.audience === 'agencies'
      ? { label: 'For agencies', href: '/agencies/' }
      : { label: 'For institutions', href: '/institutions/' },
    { label: product.name },
  ]

  const heroWithEyebrow: HeroData = {
    ...hero,
    eyebrow: hero.eyebrow ?? product.name,
  }

  const demoHref = `/contact/?type=demo&product=${product.slug}`
  const demoLabel = formatDemoLabel(product.name)

  return (
    <div className="t-product-page" style={accentVars}>
      <Hero breadcrumb={breadcrumb} hero={heroWithEyebrow} titleId="product-hero-title" />
      <ProductHow
        demoHref={demoHref}
        demoLabel={demoLabel}
        example={page.example}
        how={page.how}
        numbers={numbers}
      />
      <ProductDetail detail={page.detail} />
      <ProductStart start={page.start} />
      <CtaBand
        button={{ href: demoHref, label: demoLabel }}
        heading={`See ${product.name} with your own process`}
        text="A walkthrough tailored to your team."
      />
    </div>
  )
}
