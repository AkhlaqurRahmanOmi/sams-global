'use client'

// Client: the plan toggle and user count update the total live (spec 18, Client boundaries).
// The server renders the default state, so the result shows without JavaScript (CP-4).

import { useState } from 'react'

import {
  type CrmPlan,
  DEFAULT_USERS,
  MAX_USERS,
  MIN_USERS,
  clampUsers,
  defaultPlan,
  estimate,
  formatMoney,
} from '@/lib/crm-pricing/format'

import './CostEstimator.css'

export interface CostEstimatorProps {
  plans: CrmPlan[]
  currency: string
}

/** "Estimate your cost" (spec 18, CP-4; CrmPricing.dc.html:131–161, 206–226). */
export function CostEstimator({ plans, currency }: CostEstimatorProps) {
  const [planKey, setPlanKey] = useState(() => defaultPlan(plans)?.key ?? '')
  // Text, so the visitor can clear the box while typing; the estimate reads it clamped.
  const [usersText, setUsersText] = useState(String(DEFAULT_USERS))

  const plan = plans.find((p) => p.key === planKey) ?? plans[0]
  if (!plan) return null

  const result = estimate(plan, usersText === '' ? MIN_USERS : usersText)
  const money = (n: number) => formatMoney(n, currency)

  function setUsers(value: number) {
    setUsersText(String(clampUsers(value)))
  }

  return (
    <section aria-labelledby="cp-est-h" className="c-cost-estimator">
      <div className="u-container c-cost-estimator__inner">
        <div className="c-cost-estimator__card">
          <div className="c-cost-estimator__controls">
            <div className="c-cost-estimator__intro">
              <h2 className="c-cost-estimator__heading" id="cp-est-h">
                Estimate your cost
              </h2>
              <p className="c-cost-estimator__text">
                Choose a plan and the number of people who will use SAMS CRM.
              </p>
            </div>
            <div aria-labelledby="cp-plan-lab" className="c-cost-estimator__field" role="group">
              <span className="c-cost-estimator__label" id="cp-plan-lab">
                Plan
              </span>
              <div className="c-cost-estimator__seg">
                {plans.map((p) => (
                  <button
                    aria-pressed={p.key === plan.key}
                    className="c-cost-estimator__seg-btn"
                    key={p.key}
                    onClick={() => setPlanKey(p.key)}
                    type="button"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="c-cost-estimator__field">
              <label className="c-cost-estimator__label" htmlFor="cp-users">
                Users
              </label>
              <div className="c-cost-estimator__stepper">
                <button
                  aria-label="One fewer user"
                  className="c-cost-estimator__step"
                  onClick={() => setUsers(result.users - 1)}
                  type="button"
                >
                  −
                </button>
                <input
                  aria-describedby="cp-min-note"
                  className="c-cost-estimator__users"
                  id="cp-users"
                  inputMode="numeric"
                  max={MAX_USERS}
                  min={MIN_USERS}
                  onBlur={() => setUsers(result.users)}
                  onChange={(event) => {
                    const v = event.target.value
                    setUsersText(v === '' ? '' : String(clampUsers(v)))
                  }}
                  type="number"
                  value={usersText}
                />
                <button
                  aria-label="One more user"
                  className="c-cost-estimator__step"
                  onClick={() => setUsers(result.users + 1)}
                  type="button"
                >
                  +
                </button>
              </div>
              <span className="c-cost-estimator__note" id="cp-min-note">
                {result.minNote}
              </span>
            </div>
          </div>
          <div aria-live="polite" className="c-cost-estimator__out">
            <span className="c-cost-estimator__out-label">{result.label}</span>
            <span className="c-cost-estimator__annual">
              {money(result.annual)} <span className="c-cost-estimator__per">a year</span>
            </span>
            <span className="c-cost-estimator__monthly">
              {money(result.monthly)} a month ({result.billable} × {money(plan.price)})
            </span>
            <span className="c-cost-estimator__small">
              An estimate, billed annually. Your quote confirms the final price.
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
