export const SAMS_CALCULATOR_PATH = '/products/sams-pay/savings-calculator/'

export type StaffCostRange = {
  currency: string
  min: number
  max: number
  illustration?: number | null
}

export type CalculatorSettingsData = {
  benchmarkRatePct: number
  lifetimeClaims: number
  instantClaims: number
  workingDayHours: number
  ukStaffCost: number
  defaultNewStudents: number
  minNewStudents: number
  maxNewStudents: number
  defaultAgentPct: number
  minAgentPct: number
  maxAgentPct: number
  defaultAdditionalClaims: number
  minAdditionalClaims: number
  maxAdditionalClaims: number
  defaultMinutesPerClaim: number
  minMinutesPerClaim: number
  maxMinutesPerClaim: number
  staffCostRanges: StaffCostRange[]
  blockedDomains: string[]
}

export const DEFAULT_STAFF_COST_RANGES: StaffCostRange[] = [
  { currency: 'GBP', min: 5, max: 60, illustration: 20 },
  { currency: 'INR', min: 100, max: 3000, illustration: 800 },
]

export const DEFAULT_CALCULATOR_INPUTS_CONFIG = {
  benchmarkRatePct: 78.6,
  lifetimeClaims: 54237,
  instantClaims: 42636,
  workingDayHours: 7.5,
  ukStaffCost: 20,
  defaultNewStudents: 5000,
  minNewStudents: 0,
  maxNewStudents: 50000,
  defaultAgentPct: 60,
  minAgentPct: 0,
  maxAgentPct: 100,
  defaultAdditionalClaims: 0,
  minAdditionalClaims: 0,
  maxAdditionalClaims: 25000,
  defaultMinutesPerClaim: 10,
  minMinutesPerClaim: 1,
  maxMinutesPerClaim: 30,
} as const

export type CalculatorInputs = {
  newStudents: number
  agentPct: number
  additionalClaims: number
  minutesPerClaim: number
  hourlyCost: number | null
}

export type CalculatorResults = {
  estimatedAnnualClaims: number
  potentialInstantVerifications: number
  manualWorkloadHours: number
  manualCost: number | null
  staffTimeReleasedHours: number
  equivalentStaffCost: number | null
  workingDaysReleased: number
}

export type CalculatorSettingsSnapshot = {
  benchmarkRatePct: number
  lifetimeClaims: number
  instantClaims: number
  workingDayHours: number
  ukStaffCost: number
}

function finiteOr(val: unknown, fallback: number): number {
  const n = typeof val === 'number' ? val : Number(val)
  return Number.isFinite(n) ? n : fallback
}

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min
  return Math.min(max, Math.max(min, n))
}

export function resolveCostBounds(
  currency: string,
  ranges: readonly StaffCostRange[],
): { min: number; max: number; illustration: number | null } {
  const code = currency.trim().toUpperCase()
  const hit = ranges.find((r) => r.currency.trim().toUpperCase() === code)
  if (!hit) return { min: 1, max: 10000, illustration: null }
  const min = finiteOr(hit.min, 1)
  const max = Math.max(min, finiteOr(hit.max, 10000))
  const ill =
    hit.illustration != null && Number.isFinite(Number(hit.illustration))
      ? Number(hit.illustration)
      : null
  return { min, max, illustration: ill }
}

/** Clamps user inputs against the active admin settings + selected currency range. */
export function sanitizeCalculatorInputs(
  raw: Partial<CalculatorInputs>,
  settings: Pick<
    CalculatorSettingsData,
    | 'defaultNewStudents'
    | 'minNewStudents'
    | 'maxNewStudents'
    | 'defaultAgentPct'
    | 'minAgentPct'
    | 'maxAgentPct'
    | 'defaultAdditionalClaims'
    | 'minAdditionalClaims'
    | 'maxAdditionalClaims'
    | 'defaultMinutesPerClaim'
    | 'minMinutesPerClaim'
    | 'maxMinutesPerClaim'
    | 'staffCostRanges'
  >,
  currency: string,
): CalculatorInputs {
  const costBounds = resolveCostBounds(currency, settings.staffCostRanges)
  const rawCost = raw.hourlyCost
  const hourlyCost =
    rawCost === null || rawCost === undefined || !Number.isFinite(Number(rawCost))
      ? null
      : clamp(Number(rawCost), costBounds.min, costBounds.max)

  return {
    newStudents: Math.round(
      clamp(
        finiteOr(raw.newStudents, settings.defaultNewStudents),
        settings.minNewStudents,
        settings.maxNewStudents,
      ),
    ),
    agentPct: Math.round(
      clamp(
        finiteOr(raw.agentPct, settings.defaultAgentPct),
        settings.minAgentPct,
        settings.maxAgentPct,
      ),
    ),
    additionalClaims: Math.round(
      clamp(
        finiteOr(raw.additionalClaims, settings.defaultAdditionalClaims),
        settings.minAdditionalClaims,
        settings.maxAdditionalClaims,
      ),
    ),
    minutesPerClaim: Math.round(
      clamp(
        finiteOr(raw.minutesPerClaim, settings.defaultMinutesPerClaim),
        settings.minMinutesPerClaim,
        settings.maxMinutesPerClaim,
      ),
    ),
    hourlyCost,
  }
}

/**
 * Pure CA-6 calculator math:
 * - claims = students × agent % + additional
 * - instant verifications = claims × benchmark %
 * - manual hours = claims × minutes / 60
 * - manual cost = manual hours × hourly cost (null when cost not entered)
 * - staff time released = instant verifications × minutes / 60
 * - equivalent staff cost = released hours × hourly cost (null when cost not entered)
 * - working days = released hours / working-day hours
 */
export function calculateSavings(
  inputs: CalculatorInputs,
  settings: Pick<CalculatorSettingsSnapshot, 'benchmarkRatePct' | 'workingDayHours'> = {
    benchmarkRatePct: DEFAULT_CALCULATOR_INPUTS_CONFIG.benchmarkRatePct,
    workingDayHours: DEFAULT_CALCULATOR_INPUTS_CONFIG.workingDayHours,
  },
): CalculatorResults {
  const estimatedAnnualClaims = Math.round(
    inputs.newStudents * (inputs.agentPct / 100) + inputs.additionalClaims,
  )
  const potentialInstantVerifications = Math.round(
    estimatedAnnualClaims * (settings.benchmarkRatePct / 100),
  )
  const manualWorkloadHours = Math.round(
    (estimatedAnnualClaims * inputs.minutesPerClaim) / 60,
  )
  const staffTimeReleasedHours = Math.round(
    (potentialInstantVerifications * inputs.minutesPerClaim) / 60,
  )

  const validCost =
    inputs.hourlyCost !== null && Number.isFinite(inputs.hourlyCost) ? inputs.hourlyCost : null
  const manualCost = validCost !== null ? Math.round(manualWorkloadHours * validCost) : null
  const equivalentStaffCost =
    validCost !== null ? Math.round(staffTimeReleasedHours * validCost) : null
  const workingDaysReleased =
    settings.workingDayHours > 0
      ? Math.round(staffTimeReleasedHours / settings.workingDayHours)
      : 0

  return {
    estimatedAnnualClaims,
    potentialInstantVerifications,
    manualWorkloadHours,
    manualCost,
    staffTimeReleasedHours,
    equivalentStaffCost,
    workingDaysReleased,
  }
}
