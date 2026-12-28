import { unstable_cache } from 'next/cache'

import { CRM_PRICING_CACHE_TAG } from '@/payload/globals/CrmPricing'
import type { CrmPricing as CrmPricingDoc } from '@/payload-types'

import { getPayloadClient } from '../payload'
import { type CrmPlan, formatMoney, lowestPrice } from './format'

/** Published SAMS CRM pricing (spec 18, CP-8). No price lives in code: an unpublished global gives `null`. */

export type CrmCell = { kind: 'yes' } | { kind: 'no' } | { kind: 'value'; value: string }

export interface CrmComparisonGroup {
  name: string
  rows: Array<{ feature: string; cells: CrmCell[] }>
}

export interface CrmPricingData {
  currency: string
  billingLine: string
  /** Hero intro with `{from}` replaced by the lowest plan price (CP-9). */
  heroIntro: string
  trialUrl: string
  loginUrl: string
  plans: CrmPlan[]
  customCard: {
    heading: string
    text: string
    priceLabel: string
    points: string[]
    buttonLabel: string
  }
  /** Cells in `plans` order, looked up by plan key; a missing cell is a dash. */
  groups: CrmComparisonGroup[]
  faqs: Array<{ question: string; answer: string }>
}

const str = (value: string | null | undefined): string => value?.trim() ?? ''

const texts = (rows: Array<{ text?: string | null }> | null | undefined): string[] =>
  (rows ?? []).map((r) => str(r.text)).filter(Boolean)

export function serializeCrmPricing(doc: CrmPricingDoc | null | undefined): CrmPricingData | null {
  const plans: CrmPlan[] = (doc?.plans ?? [])
    .filter((p) => str(p.key) && str(p.name) && typeof p.price === 'number')
    .map((p) => ({
      key: str(p.key),
      name: str(p.name),
      price: p.price,
      minUsers: typeof p.minUsers === 'number' && p.minUsers > 0 ? p.minUsers : 1,
      emailsPerUser: typeof p.emailsPerUser === 'number' ? p.emailsPerUser : null,
      fit: str(p.fit),
      points: texts(p.points),
      featured: Boolean(p.featured),
      badge: p.featured ? str(p.badge) || null : null,
    }))
  if (!doc || !plans.length) return null

  const currency = str(doc.currency) || '£'
  const low = lowestPrice(plans)
  const card = doc.customCard

  return {
    currency,
    billingLine: str(doc.billingLine),
    heroIntro: str(doc.heroIntro).replaceAll('{from}', low === null ? '' : formatMoney(low, currency)),
    trialUrl: str(doc.trialUrl),
    loginUrl: str(doc.loginUrl),
    plans,
    customCard: {
      heading: str(card?.heading),
      text: str(card?.text),
      priceLabel: str(card?.priceLabel),
      points: texts(card?.points),
      buttonLabel: str(card?.buttonLabel),
    },
    groups: (doc.groups ?? []).map((g) => ({
      name: str(g.name),
      rows: (g.rows ?? []).map((r) => {
        const byPlan = new Map((r.cells ?? []).map((c) => [str(c.plan), c]))
        return {
          feature: str(r.feature),
          cells: plans.map((plan): CrmCell => {
            const cell = byPlan.get(plan.key)
            const value = str(cell?.value)
            if (value) return { kind: 'value', value }
            return cell?.included ? { kind: 'yes' } : { kind: 'no' }
          }),
        }
      }),
    })),
    faqs: (doc.faqs ?? [])
      .map((f) => ({ question: str(f.question), answer: str(f.answer) }))
      .filter((f) => f.question && f.answer),
  }
}

async function fetchCrmPricing(): Promise<CrmPricingData | null> {
  const payload = await getPayloadClient()
  const doc = await payload.findGlobal({ slug: 'crm-pricing', depth: 0, draft: false })
  return serializeCrmPricing(doc)
}

export const getCrmPricing = unstable_cache(fetchCrmPricing, ['crm-pricing', 'v1'], {
  tags: [CRM_PRICING_CACHE_TAG],
})
