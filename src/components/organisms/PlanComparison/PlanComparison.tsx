import { Icon } from '@/components/atoms/Icon'
import type { CrmComparisonGroup } from '@/lib/crm-pricing'

import './PlanComparison.css'

export interface PlanComparisonProps {
  plans: Array<{ key: string; name: string; priceText: string }>
  groups: CrmComparisonGroup[]
}

/** "Compare plans" (spec 18, CP-5; CrmPricing.dc.html:163–179). Scrolls inside its own wrapper on phones. */
export function PlanComparison({ plans, groups }: PlanComparisonProps) {
  if (!groups.length) return null
  const span = plans.length + 1

  return (
    <section aria-labelledby="cp-cmp-h" className="c-plan-comparison">
      <div className="u-container c-plan-comparison__inner">
        <h2 className="c-plan-comparison__heading" id="cp-cmp-h">
          Compare plans
        </h2>
        <div
          aria-labelledby="cp-cmp-caption"
          className="c-plan-comparison__scroll"
          role="region"
          tabIndex={0}
        >
          <table className="c-plan-comparison__table">
            <caption className="c-plan-comparison__caption" id="cp-cmp-caption">
              What each plan includes. ✓ means included.
            </caption>
            <thead>
              <tr>
                <th className="c-plan-comparison__feature-head" scope="col">
                  Feature
                </th>
                {plans.map((plan) => (
                  <th className="c-plan-comparison__plan-head" key={plan.key} scope="col">
                    {plan.name}
                    <br />
                    <span className="c-plan-comparison__plan-price">{plan.priceText}</span>
                  </th>
                ))}
              </tr>
            </thead>
            {groups.map((group) => (
              <tbody key={group.name}>
                <tr>
                  <th className="c-plan-comparison__group" colSpan={span} scope="colgroup">
                    {group.name}
                  </th>
                </tr>
                {group.rows.map((row) => (
                  <tr key={row.feature}>
                    <th className="c-plan-comparison__feature" scope="row">
                      {row.feature}
                    </th>
                    {row.cells.map((cell, i) => (
                      <td className="c-plan-comparison__cell" key={plans[i]?.key ?? i}>
                        {cell.kind === 'yes' ? (
                          <>
                            <Icon className="c-plan-comparison__yes" name="check" size="md" />
                            <span className="sr-only">Included</span>
                          </>
                        ) : cell.kind === 'no' ? (
                          <>
                            <span aria-hidden="true" className="c-plan-comparison__no">
                              —
                            </span>
                            <span className="sr-only">Not included</span>
                          </>
                        ) : (
                          <span className="c-plan-comparison__value">{cell.value}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </div>
    </section>
  )
}
