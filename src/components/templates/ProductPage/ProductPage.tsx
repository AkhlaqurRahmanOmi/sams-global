import type { CSSProperties } from 'react'

import type { BreadcrumbItem } from '@/components/molecules/Breadcrumb'
import type { PreviewPanelLogo } from '@/components/molecules/PreviewPanel'
import { CtaBand } from '@/components/organisms/CtaBand'
import { Hero } from '@/components/organisms/Hero'
import { ProductDetail } from '@/components/organisms/ProductDetail'
import { ProductHow } from '@/components/organisms/ProductHow'
import { ProductStart } from '@/components/organisms/ProductStart'
import { SAMS_CALCULATOR_PATH } from '@/lib/calculator/formulas'
import { CRM_PRICING_PATH, CRM_TRIAL_PATH } from '@/lib/crm-pricing/routes'
import type { HeroData } from '@/lib/hero'
import type { ProductBrochureLink } from '@/lib/product-brochure'
import type { ProductPageContent, ProductSummary } from '@/lib/product-page'
import type { PreviewView } from '@/lib/previews/view'
import type { StatSetView } from '@/lib/statistics/set'

import './ProductPage.css'

export interface ProductPageProps {
  product: ProductSummary
  hero: HeroData
  page: ProductPageContent
  numbers?: StatSetView
  /** Product brochure, else the SAMS Global brochure (QA-12/15, DP-5). */
  brochure?: ProductBrochureLink | null
  /** Static sample-data preview in its final state (DP-4). */
  preview?: { view: PreviewView; logo: PreviewPanelLogo | null } | null
  calculatorEnabled?: boolean
}

function formatDemoLabel(productName: string): string {
  const shortName = productName.replace(/^SAMS\s+/i, '').trim()
  return shortName ? `Book a ${shortName} demo` : 'Book a demo'
}

export function ProductPage({
  product,
  hero,
  page,
  numbers,
  brochure,
  preview,
  calculatorEnabled = false,
}: ProductPageProps) {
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

  // Spec 18, CL-1: CRM only; Spec 19 E10: SAMS Pay calculator link only when email sender configured.
  const extraLinks =
    product.key === 'crm'
      ? [
          { label: 'See pricing', href: CRM_PRICING_PATH },
          { label: 'Start a free trial', href: CRM_TRIAL_PATH },
        ]
      : product.key === 'pay' && calculatorEnabled
        ? [{ label: 'Savings calculator', href: SAMS_CALCULATOR_PATH }]
        : undefined

  const demoHref = `/contact/?type=demo&product=${product.slug}`
  const demoLabel = formatDemoLabel(product.name)

  return (
    <div className="t-product-page" style={accentVars}>
      <Hero
        breadcrumb={breadcrumb}
        extraButtons={extraLinks}
        hero={heroWithEyebrow}
        titleId="product-hero-title"
      />
      <ProductHow
        demoHref={demoHref}
        demoLabel={demoLabel}
        example={page.example}
        brochure={brochure?.own ? brochure : null}
        how={page.how}
        numbers={numbers}
        preview={preview}
      />
      <ProductDetail
        detail={page.detail}
        independent={product.audience === 'institutions'}
        productName={product.name}
      />
      <ProductStart start={page.start} />
      <CtaBand
        button={{ href: demoHref, label: demoLabel }}
        heading={`See ${product.name} with your own process`}
        secondaryButton={brochure ? { href: brochure.href, label: brochure.ctaLabel } : null}
        extraButtons={extraLinks}
        text={
          brochure
            ? 'A walkthrough tailored to your team, or the brochure to share with colleagues.'
            : 'A walkthrough tailored to your team.'
        }
      />
    </div>
  )
}
