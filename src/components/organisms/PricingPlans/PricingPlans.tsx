import { PlanCard } from '@/components/molecules/PlanCard'
import { type CrmPlan, formatMoney, minUsersLine } from '@/lib/crm-pricing/format'

import './PricingPlans.css'

export interface PricingPlansProps {
  plans: CrmPlan[]
  currency: string
  billingLine: string
  trialHref: string
  customCard: {
    heading: string
    text: string
    priceLabel: string
    points: string[]
    buttonLabel: string
    href: string
  }
}

/** "Choose a plan" (spec 18, CP-3): one card per CMS plan, then the "Need more?" card. */
export function PricingPlans({ plans, currency, billingLine, trialHref, customCard }: PricingPlansProps) {
  return (
    <section aria-labelledby="cp-plans-h" className="c-pricing-plans">
      <div className="u-container c-pricing-plans__inner">
        <div className="c-pricing-plans__intro">
          <h2 className="c-pricing-plans__heading" id="cp-plans-h">
            Choose a plan
          </h2>
          <p className="c-pricing-plans__text">
            {billingLine} Add users at any time at your plan’s per-user price.
          </p>
        </div>
        <div className="c-pricing-plans__grid">
          {plans.map((plan) => (
            <PlanCard
              badge={plan.badge}
              button={{
                label: 'Start a free trial',
                href: trialHref,
                ariaLabel: `Start a free trial of ${plan.name}`,
              }}
              fit={plan.fit}
              id={`cp-plan-${plan.key}`}
              key={plan.key}
              minText={minUsersLine(plan)}
              name={plan.name}
              points={plan.points}
              priceText={formatMoney(plan.price, currency)}
              priceUnit="per user / month"
              tone={plan.featured ? 'featured' : 'default'}
            />
          ))}
          {customCard.heading ? (
            <PlanCard
              button={{ label: customCard.buttonLabel, href: customCard.href }}
              fit={customCard.text}
              id="cp-custom"
              name={customCard.heading}
              points={customCard.points}
              priceText={customCard.priceLabel}
              tone="custom"
            />
          ) : null}
        </div>
      </div>
    </section>
  )
}
