import type { Payload } from 'payload'

import { DEFAULT_BLOCKED_DOMAINS, parseBlockedDomains } from './email-domain'
import {
  type CalculatorSettingsData,
  type CalculatorSettingsSnapshot,
  DEFAULT_CALCULATOR_INPUTS_CONFIG,
  DEFAULT_STAFF_COST_RANGES,
  type StaffCostRange,
} from './formulas'

export function defaultCalculatorSettings(): CalculatorSettingsData {
  return {
    ...DEFAULT_CALCULATOR_INPUTS_CONFIG,
    staffCostRanges: DEFAULT_STAFF_COST_RANGES.map((r) => ({ ...r })),
    blockedDomains: [...DEFAULT_BLOCKED_DOMAINS],
  }
}

export function normalizeCalculatorSettings(
  doc: Record<string, unknown> | null | undefined,
): CalculatorSettingsData {
  const d = defaultCalculatorSettings()
  if (!doc) return d
  const num = (key: keyof typeof DEFAULT_CALCULATOR_INPUTS_CONFIG, fallback: number) => {
    const raw = doc[key]
    if (raw === null || raw === undefined || raw === '') return fallback
    const parsed = Number(raw)
    return Number.isFinite(parsed) ? parsed : fallback
  }

  const rawRanges = Array.isArray(doc.staffCostRanges) ? doc.staffCostRanges : null
  const parsedRanges: StaffCostRange[] = []
  if (rawRanges) {
    for (const item of rawRanges) {
      const row = item as Record<string, unknown>
      const currency = typeof row.currency === 'string' ? row.currency.trim().toUpperCase() : ''
      if (!currency) continue
      const min = Number(row.min)
      const max = Number(row.max)
      const ill =
        row.illustration != null && row.illustration !== '' ? Number(row.illustration) : null
      parsedRanges.push({
        currency,
        min: Number.isFinite(min) ? min : 1,
        max: Number.isFinite(max) ? max : 10000,
        illustration: ill != null && Number.isFinite(ill) ? ill : null,
      })
    }
  }
  const staffCostRanges = parsedRanges.length > 0 ? parsedRanges : d.staffCostRanges

  const blockedDomains =
    typeof doc.blockedDomains === 'string' && doc.blockedDomains.trim().length > 0
      ? parseBlockedDomains(doc.blockedDomains)
      : d.blockedDomains

  return {
    benchmarkRatePct: num('benchmarkRatePct', d.benchmarkRatePct),
    lifetimeClaims: num('lifetimeClaims', d.lifetimeClaims),
    instantClaims: num('instantClaims', d.instantClaims),
    workingDayHours: num('workingDayHours', d.workingDayHours),
    ukStaffCost: num('ukStaffCost', d.ukStaffCost),
    defaultNewStudents: num('defaultNewStudents', d.defaultNewStudents),
    minNewStudents: num('minNewStudents', d.minNewStudents),
    maxNewStudents: num('maxNewStudents', d.maxNewStudents),
    defaultAgentPct: num('defaultAgentPct', d.defaultAgentPct),
    minAgentPct: num('minAgentPct', d.minAgentPct),
    maxAgentPct: num('maxAgentPct', d.maxAgentPct),
    defaultAdditionalClaims: num('defaultAdditionalClaims', d.defaultAdditionalClaims),
    minAdditionalClaims: num('minAdditionalClaims', d.minAdditionalClaims),
    maxAdditionalClaims: num('maxAdditionalClaims', d.maxAdditionalClaims),
    defaultMinutesPerClaim: num('defaultMinutesPerClaim', d.defaultMinutesPerClaim),
    minMinutesPerClaim: num('minMinutesPerClaim', d.minMinutesPerClaim),
    maxMinutesPerClaim: num('maxMinutesPerClaim', d.maxMinutesPerClaim),
    staffCostRanges,
    blockedDomains,
  }
}

export function isUsingDefaultCalculatorSettings(settings: CalculatorSettingsData): boolean {
  const def = defaultCalculatorSettings()
  const scalarKeys: Array<keyof typeof DEFAULT_CALCULATOR_INPUTS_CONFIG> = [
    'benchmarkRatePct',
    'lifetimeClaims',
    'instantClaims',
    'workingDayHours',
    'ukStaffCost',
    'defaultNewStudents',
    'minNewStudents',
    'maxNewStudents',
    'defaultAgentPct',
    'minAgentPct',
    'maxAgentPct',
    'defaultAdditionalClaims',
    'minAdditionalClaims',
    'maxAdditionalClaims',
    'defaultMinutesPerClaim',
    'minMinutesPerClaim',
    'maxMinutesPerClaim',
  ]
  for (const k of scalarKeys) {
    if (settings[k] !== def[k]) return false
  }
  if (settings.staffCostRanges.length !== def.staffCostRanges.length) return false
  for (let i = 0; i < def.staffCostRanges.length; i++) {
    const a = settings.staffCostRanges[i]!
    const b = def.staffCostRanges[i]!
    if (
      a.currency !== b.currency ||
      a.min !== b.min ||
      a.max !== b.max ||
      (a.illustration ?? null) !== (b.illustration ?? null)
    ) {
      return false
    }
  }
  if (settings.blockedDomains.join('\n') !== def.blockedDomains.join('\n')) {
    return false
  }
  return true
}

export function toSettingsSnapshot(
  settings: CalculatorSettingsData,
): CalculatorSettingsSnapshot {
  return {
    benchmarkRatePct: settings.benchmarkRatePct,
    lifetimeClaims: settings.lifetimeClaims,
    instantClaims: settings.instantClaims,
    workingDayHours: settings.workingDayHours,
    ukStaffCost: settings.ukStaffCost,
  }
}

export async function getCalculatorSettings(
  payload: Payload,
): Promise<CalculatorSettingsData> {
  const raw = await payload
    .findGlobal({
      slug: 'calculator-settings',
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null)
  return normalizeCalculatorSettings((raw as Record<string, unknown> | null) ?? null)
}
