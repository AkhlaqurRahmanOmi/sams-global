/**
 * Statistic formats (spec 13-statistics, FR-ST-6, FR-ST-8). Ported exactly from the prototype's
 * `S.formatStat` / `S.spokenStat`. Pure: no Payload imports.
 */

export const STAT_FORMATS = ['number', 'gbp-millions', 'gbp', 'percent'] as const
export type StatFormat = (typeof STAT_FORMATS)[number]

export type StatValue = { value: number; format: StatFormat | string }

const GB = 'en-GB'

/** 53,458 · £102.8m · £1,250 · 89% */
export function formatStat(stat: StatValue): string {
  const n = Number(stat.value)
  if (stat.format === 'gbp-millions') return `£${(n / 1e6).toFixed(1)}m`
  if (stat.format === 'gbp') return `£${Math.round(n).toLocaleString(GB)}`
  if (stat.format === 'percent') return `${Math.round(n)}%`
  return Math.round(n).toLocaleString(GB)
}

/** What a screen reader says for the number: "£102.8 million" rather than "£102.8m". */
export function spokenStat(stat: StatValue): string {
  if (stat.format === 'gbp-millions') return `£${(Number(stat.value) / 1e6).toFixed(1)} million`
  return formatStat(stat)
}
