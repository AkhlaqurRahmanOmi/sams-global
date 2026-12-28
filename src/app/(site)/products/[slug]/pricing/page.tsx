import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/atoms/JsonLd'
import { CrmPricingPage } from '@/components/templates/CrmPricingPage'
import { crmBreadcrumbs, getCrmPageContext } from '@/lib/crm-pricing/page'
import { CRM_PRICING_PATH } from '@/lib/crm-pricing/routes'
import { breadcrumbList } from '@/lib/jsonld'
import { pageMetadata, toSeoImage } from '@/lib/page-metadata'

/** SAMS CRM pricing (spec 18, CP-1 to CP-9). Any product other than SAMS CRM is a 404. */

interface PricingRouteProps {
  params: Promise<{ slug: string }>
}

const DESCRIPTION =
  'SAMS CRM plans and prices for education agencies: per-user pricing billed annually, a cost estimate, a plan comparison and a 14-day free trial.'

export async function generateMetadata({ params }: PricingRouteProps): Promise<Metadata> {
  const { slug } = await params
  const ctx = await getCrmPageContext(slug)
  if (!ctx) return {}
  return pageMetadata({
    path: CRM_PRICING_PATH,
    title: `${ctx.product.name} pricing`,
    description: DESCRIPTION,
    image: toSeoImage(ctx.hero?.desktopImage),
  })
}

export default async function CrmPricingRoute({ params }: PricingRouteProps) {
  const { slug } = await params
  const ctx = await getCrmPageContext(slug)
  if (!ctx) notFound()

  return (
    <>
      <JsonLd
        data={breadcrumbList(crmBreadcrumbs(ctx.product, { name: 'Pricing', url: CRM_PRICING_PATH }))}
      />
      <CrmPricingPage hero={ctx.hero} pricing={ctx.pricing} product={ctx.product} />
    </>
  )
}
