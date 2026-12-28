import { describe, expect, it } from 'vitest'

import {
  formatCurrencyAmount,
  getCurrencyInfo,
  suggestedCurrencyForCountry,
} from '@/lib/calculator/currencies'
import {
  DEFAULT_BLOCKED_DOMAINS,
  isBlockedEmailDomain,
  parseBlockedDomains,
} from '@/lib/calculator/email-domain'
import {
  calculateSavings,
  DEFAULT_CALCULATOR_INPUTS_CONFIG,
  DEFAULT_STAFF_COST_RANGES,
  resolveCostBounds,
} from '@/lib/calculator/formulas'

describe('E1: calculator formulas against CA-6 check values', () => {
  it('computes 3,000; 2,358; 500 h; £10,000; 393 h; £7,860; 52 days from defaults', () => {
    const results = calculateSavings(
      {
        newStudents: 5000,
        agentPct: 60,
        additionalClaims: 0,
        minutesPerClaim: 10,
        hourlyCost: 20,
      },
      {
        benchmarkRatePct: DEFAULT_CALCULATOR_INPUTS_CONFIG.benchmarkRatePct,
        workingDayHours: DEFAULT_CALCULATOR_INPUTS_CONFIG.workingDayHours,
      },
    )

    expect(results).toEqual({
      estimatedAnnualClaims: 3000,
      potentialInstantVerifications: 2358,
      manualWorkloadHours: 500,
      manualCost: 10000,
      staffTimeReleasedHours: 393,
      equivalentStaffCost: 7860,
      workingDaysReleased: 52,
    })
  })

  it('returns null monetary costs when hourlyCost is cleared after currency change', () => {
    const results = calculateSavings({
      newStudents: 5000,
      agentPct: 60,
      additionalClaims: 250,
      minutesPerClaim: 10,
      hourlyCost: null,
    })

    expect(results.estimatedAnnualClaims).toBe(3250)
    expect(results.manualCost).toBeNull()
    expect(results.equivalentStaffCost).toBeNull()
  })
})

describe('E2: currencies, ranges, and email domain checks', () => {
  it('maps countries to suggested currencies and resolves P-3 staff cost ranges', () => {
    expect(suggestedCurrencyForCountry('United Kingdom')).toBe('GBP')
    expect(suggestedCurrencyForCountry('India')).toBe('INR')
    expect(getCurrencyInfo('INR')).toEqual({ code: 'INR', symbol: '₹', name: 'Indian Rupee' })
    expect(formatCurrencyAmount(10000, 'GBP')).toBe('£10,000')
    expect(formatCurrencyAmount(800, 'INR')).toBe('₹800')

    expect(resolveCostBounds('GBP', DEFAULT_STAFF_COST_RANGES)).toEqual({
      min: 5,
      max: 60,
      illustration: 20,
    })
    expect(resolveCostBounds('INR', DEFAULT_STAFF_COST_RANGES)).toEqual({
      min: 100,
      max: 3000,
      illustration: 800,
    })
    // Currency with no configured row falls back to 1–10,000
    expect(resolveCostBounds('JPY', DEFAULT_STAFF_COST_RANGES)).toEqual({
      min: 1,
      max: 10000,
      illustration: null,
    })
  })

  it('blocks exact and subdomain matches for free-mail and disposable domains', () => {
    const domains = parseBlockedDomains(DEFAULT_BLOCKED_DOMAINS)
    expect(isBlockedEmailDomain('jane@gmail.com', domains)).toBe(true)
    expect(isBlockedEmailDomain('jane@mail.gmail.com', domains)).toBe(true)
    expect(isBlockedEmailDomain('anon@sub.mailinator.com', domains)).toBe(true)
    expect(isBlockedEmailDomain('director@ox.ac.uk', domains)).toBe(false)
    expect(isBlockedEmailDomain('finance@university.edu.au', domains)).toBe(false)
  })
})
