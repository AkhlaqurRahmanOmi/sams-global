import { CostEstimator } from '@/components/organisms/CostEstimator'
import { CtaBand } from '@/components/organisms/CtaBand'
import { FaqList } from '@/components/organisms/FaqList'
import { Hero } from '@/components/organisms/Hero'
import { PlanComparison } from '@/components/organisms/PlanComparison'
import { PricingPlans } from '@/components/organisms/PricingPlans'
import type { CrmPricingData } from '@/lib/crm-pricing'
import { formatMoney } from '@/lib/crm-pricing/format'
import {
  CRM_DEMO_HREF,
  CRM_ENQUIRY_HREF,
  CRM_PRODUCT_PATH,
} from '@/lib/crm-pricing/routes'
import type { HeroData } from '@/lib/hero'
import type { ProductSummary } from '@/lib/product-page'

export interface CrmPricingPageProps {
  product: ProductSummary
  pricing: CrmPricingData
  /** The CRM product hero (photo, crop and layout); its words are replaced here. */
  hero: HeroData | null
}

/** SAMS CRM pricing page (spec 18; CrmPricing.dc.html). */
export function CrmPricingPage({ product, pricing, hero }: CrmPricingPageProps) {
  const pricingHero: HeroData = {
    key: 'crm',
    name: product.name,
    route: CRM_PRODUCT_PATH,
    desktopImage: hero?.desktopImage ?? null,
    phoneImage: hero?.phoneImage ?? null,
    crop: hero?.crop ?? { x: 50, y: 50, zoom: 1 },
    layout: hero?.layout ?? 'narrow',
    note: null,
    eyebrow: `${product.name} pricing`,
    headline: 'Simple per-user pricing for education agencies',
    intro: pricing.heroIntro,
    primary: { label: 'Start a 14-day free trial', href: pricing.trialUrl },
    secondary: { label: 'Book a demo', href: CRM_DEMO_HREF },
  }

  return (
    <div className="t-crm-pricing-page">
      <Hero
        breadcrumb={[
          { label: 'For agencies', href: '/agencies/' },
          { label: product.name, href: CRM_PRODUCT_PATH },
          { label: 'Pricing' },
        ]}
        hero={pricingHero}
        titleId="cp-hero-title"
      />
      <PricingPlans
        billingLine={pricing.billingLine}
        currency={pricing.currency}
        customCard={{ ...pricing.customCard, href: CRM_ENQUIRY_HREF }}
        plans={pricing.plans}
        trialHref={pricing.trialUrl}
      />
      <CostEstimator currency={pricing.currency} plans={pricing.plans} />
      <PlanComparison
        groups={pricing.groups}
        plans={pricing.plans.map((plan) => ({
          key: plan.key,
          name: plan.name,
          priceText: `${formatMoney(plan.price, pricing.currency)} / user / month`,
        }))}
      />
      <FaqList headingId="cp-faq-h" heading="Questions about pricing" items={pricing.faqs} />
      <CtaBand
        button={{ label: 'Book a demo', href: CRM_DEMO_HREF }}
        heading="Not sure which plan fits?"
        headingId="cp-cta-h"
        secondaryButton={{ label: `About ${product.name}`, href: CRM_PRODUCT_PATH }}
        spaced
        text={`We’ll walk your team through ${product.name} and recommend a plan for the way you work.`}
      />
    </div>
  )
}
