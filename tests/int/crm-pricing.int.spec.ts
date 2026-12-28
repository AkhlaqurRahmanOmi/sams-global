import { describe, expect, it } from 'vitest'

import {
  type CrmPlan,
  clampUsers,
  defaultPlan,
  estimate,
  formatMoney,
  lowestPrice,
  minUsersLine,
} from '@/lib/crm-pricing/format'

// Spec 18, CP-3, CP-4: values from S.crmPricing (site-data.js).
const plan = (p: Partial<CrmPlan> & Pick<CrmPlan, 'key' | 'name' | 'price' | 'minUsers'>): CrmPlan => ({
  emailsPerUser: null,
  fit: '',
  points: [],
  featured: false,
  badge: null,
  ...p,
})
const micro = plan({ key: 'micro', name: 'Micro', price: 12.5, minUsers: 1 })
const enterprise = plan({ key: 'enterprise', name: 'Enterprise', price: 15, minUsers: 4, featured: true })

describe('formatMoney', () => {
  it('shows pence only when there are any', () => {
    expect(formatMoney(12.5, '£')).toBe('£12.50')
    expect(formatMoney(15, '£')).toBe('£15')
    expect(formatMoney(1080, '£')).toBe('£1,080')
    expect(formatMoney(1012.345, '£')).toBe('£1,012.35')
  })
})

describe('estimate', () => {
  it('Enterprise × 6 users = £90 a month, £1,080 a year', () => {
    const e = estimate(enterprise, 6)
    expect(e.billable).toBe(6)
    expect(formatMoney(e.monthly, '£')).toBe('£90')
    expect(formatMoney(e.annual, '£')).toBe('£1,080')
    expect(e.label).toBe('Enterprise · 6 users')
  })

  it('raises Enterprise × 2 to the 4-user minimum', () => {
    const e = estimate(enterprise, 2)
    expect(e.billable).toBe(4)
    expect(e.label).toBe('Enterprise · 4 users (minimum)')
    expect(e.minNote).toBe('Enterprise is priced for at least 4 users. Your estimate uses 4.')
  })

  it('Micro × 1 = £150 a year, singular "user"', () => {
    const e = estimate(micro, 1)
    expect(formatMoney(e.annual, '£')).toBe('£150')
    expect(e.label).toBe('Micro · 1 user')
    expect(e.minNote).toBe('Micro starts from one user.')
  })

  it('clamps users to 1–500', () => {
    expect(clampUsers(0)).toBe(1)
    expect(clampUsers(-3)).toBe(1)
    expect(clampUsers(501)).toBe(500)
    expect(clampUsers('abc')).toBe(1)
    expect(clampUsers('12')).toBe(12)
    expect(estimate(micro, 9999).billable).toBe(500)
  })
})

describe('plan helpers', () => {
  it('lowest price, default plan and minimum line', () => {
    expect(lowestPrice([enterprise, micro])).toBe(12.5)
    expect(lowestPrice([])).toBeNull()
    expect(defaultPlan([micro, enterprise])).toBe(enterprise)
    expect(defaultPlan([micro])).toBe(micro)
    expect(minUsersLine(micro)).toBe('From 1 user · billed annually')
    expect(minUsersLine(enterprise)).toBe('Minimum 4 users · billed annually')
  })
})
