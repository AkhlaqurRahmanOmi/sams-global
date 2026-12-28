import { getPageHero, type HeroData } from '../hero'
import { getProductPage, type ProductSummary } from '../product-page'
import { type CrmPricingData, getCrmPricing } from './index'
import { CRM_PRODUCT_PATH, CRM_SLUG } from './routes'

export interface CrmPageContext {
  product: ProductSummary
  pricing: CrmPricingData
  /** The CRM product hero (photo and crop), for the pricing page to re-word. */
  hero: HeroData | null
}

/**
 * Shared loader for `products/[slug]/pricing` and `products/[slug]/free-trial` (spec 18, Decisions):
 * `null` for any product other than SAMS CRM, an unpublished product, or unpublished pricing → 404.
 */
export async function getCrmPageContext(slug: string): Promise<CrmPageContext | null> {
  if (slug !== CRM_SLUG) return null
  const [page, pricing, hero] = await Promise.all([
    getProductPage(slug),
    getCrmPricing(),
    getPageHero('crm'),
  ])
  if (!page || !pricing) return null
  return { product: page.product, pricing, hero }
}

export function crmBreadcrumbs(product: ProductSummary, last: { name: string; url: string }) {
  return [
    { name: 'Home', url: '/' },
    { name: 'For agencies', url: '/agencies/' },
    { name: product.name, url: CRM_PRODUCT_PATH },
    last,
  ]
}
