import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/atoms/JsonLd'
import { CrmTrialPage } from '@/components/templates/CrmTrialPage'
import { formatMoney } from '@/lib/crm-pricing/format'
import { crmBreadcrumbs, getCrmPageContext } from '@/lib/crm-pricing/page'
import {
  CRM_DEMO_HREF,
  CRM_ENQUIRY_HREF,
  CRM_PRICING_PATH,
  CRM_TRIAL_PATH,
} from '@/lib/crm-pricing/routes'
import { COUNTRY_OPTIONS } from '@/lib/crm-trial/countries'
import { cleanSource } from '@/lib/crm-trial/source'
import { breadcrumbList } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/page-metadata'
import { getPolicyInfo } from '@/lib/policies'
import { getSiteShell } from '@/lib/site-shell'

import { submitCrmTrial } from './actions'

/** SAMS CRM free trial (spec 18, CT-1 to CT-12). Any product other than SAMS CRM is a 404. */

interface TrialRouteProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const DESCRIPTION =
  'Start a free 14-day SAMS CRM trial for your education agency. No payment details needed; our team sets up your account.'

export async function generateMetadata({ params }: TrialRouteProps): Promise<Metadata> {
  const { slug } = await params
  const ctx = await getCrmPageContext(slug)
  if (!ctx) return {}
  return pageMetadata({
    path: CRM_TRIAL_PATH,
    title: `Start your free ${ctx.product.name} trial`,
    description: DESCRIPTION,
  })
}

export default async function CrmTrialRoute({ params, searchParams }: TrialRouteProps) {
  const { slug } = await params
  const ctx = await getCrmPageContext(slug)
  if (!ctx) notFound()

  const [{ settings }, query] = await Promise.all([getSiteShell(), searchParams])
  const { pricing, product } = ctx

  return (
    <>
      <JsonLd
        data={breadcrumbList(crmBreadcrumbs(product, { name: 'Free trial', url: CRM_TRIAL_PATH }))}
      />
      <CrmTrialPage
        action={submitCrmTrial}
        aside={{
          planPrices: pricing.plans.map(
            (plan) => `${plan.name} from ${formatMoney(plan.price, pricing.currency)}`,
          ),
          pricingHref: CRM_PRICING_PATH,
          helpHref: CRM_ENQUIRY_HREF,
          demoHref: CRM_DEMO_HREF,
          phone: settings.phone,
          phoneHref: settings.phoneHref,
          email: settings.email,
        }}
        countries={COUNTRY_OPTIONS}
        links={{
          termsHref: getPolicyInfo('terms').route,
          privacyHref: getPolicyInfo('privacy').route,
          pricingHref: CRM_PRICING_PATH,
          demoHref: CRM_DEMO_HREF,
        }}
        loginUrl={pricing.loginUrl}
        productName={product.name}
        source={cleanSource(query.src)}
      />
    </>
  )
}
