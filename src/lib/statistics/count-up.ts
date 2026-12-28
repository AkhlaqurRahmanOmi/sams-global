import { formatStat, type StatValue } from './format'

/** Text of a figure part-way through its count (spec 20 CF-06c). Ease-out cubic, as the prototype. */
export function countUpText(stat: StatValue, progress: number): string {
  const t = Math.min(1, Math.max(0, progress))
  const eased = 1 - Math.pow(1 - t, 3)
  return formatStat({ value: stat.value * eased, format: stat.format })
}
