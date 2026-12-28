/**
 * SAMS CRM pricing maths (spec 18, CP-3, CP-4). Pure: used by the server pages and the client estimator.
 * Ports of `CrmPricing.dc.html:205–226`.
 */

export interface CrmPlan {
  key: string
  name: string
  /** Per user, per month. */
  price: number
  minUsers: number
  emailsPerUser: number | null
  fit: string
  points: string[]
  featured: boolean
  badge: string | null
}

export const MIN_USERS = 1
export const MAX_USERS = 500
export const DEFAULT_USERS = 6

/** `£12.50`, `£15`, `£1,080`: two decimals only when there are pence. */
export function formatMoney(amount: number, currency: string): string {
  const rounded = Math.round(amount * 100) / 100
  const hasPence = Math.round(rounded * 100) % 100 !== 0
  return (
    currency +
    rounded.toLocaleString('en-GB', {
      minimumFractionDigits: hasPence ? 2 : 0,
      maximumFractionDigits: 2,
    })
  )
}

/** Users typed by the visitor, clamped to 1–500; anything unreadable counts as 1. */
export function clampUsers(users: number | string): number {
  const n = typeof users === 'number' ? users : parseInt(users, 10)
  if (!Number.isFinite(n)) return MIN_USERS
  return Math.max(MIN_USERS, Math.min(MAX_USERS, Math.trunc(n)))
}

export interface CrmEstimate {
  users: number
  billable: number
  raisedToMinimum: boolean
  monthly: number
  annual: number
  /** "Enterprise · 4 users (minimum)" */
  label: string
  /** "Enterprise is priced for at least 4 users. Your estimate uses 4." */
  minNote: string
}

export function estimate(plan: CrmPlan, users: number | string): CrmEstimate {
  const n = clampUsers(users)
  const billable = Math.max(n, plan.minUsers)
  const monthly = billable * plan.price
  const raisedToMinimum = billable > n
  return {
    users: n,
    billable,
    raisedToMinimum,
    monthly,
    annual: monthly * 12,
    label: `${plan.name} · ${billable} ${billable === 1 ? 'user' : 'users'}${raisedToMinimum ? ' (minimum)' : ''}`,
    minNote:
      plan.minUsers > 1
        ? `${plan.name} is priced for at least ${plan.minUsers} users.${n < plan.minUsers ? ` Your estimate uses ${plan.minUsers}.` : ''}`
        : `${plan.name} starts from one user.`,
  }
}

export function lowestPrice(plans: readonly Pick<CrmPlan, 'price'>[]): number | null {
  return plans.length ? Math.min(...plans.map((p) => p.price)) : null
}

/** "Minimum 4 users · billed annually" or "From 1 user · billed annually". */
export function minUsersLine(plan: Pick<CrmPlan, 'minUsers'>): string {
  return plan.minUsers > 1
    ? `Minimum ${plan.minUsers} users · billed annually`
    : 'From 1 user · billed annually'
}

/** The plan the estimator starts on: the featured one, else the first. */
export function defaultPlan<T extends Pick<CrmPlan, 'featured'>>(plans: readonly T[]): T | undefined {
  return plans.find((p) => p.featured) ?? plans[0]
}
