/**
 * A set of statistics as a page shows it (spec 13-statistics, FR-ST-7). Ported from the prototype's `S.statSet`.
 * One product and one note: the note is shown once and the heading names the product.
 * Several products (or notes): each figure carries its own product and note.
 */
import { formatStat, spokenStat, type StatFormat } from './format'

export type StatInput = {
  id: string
  value: number
  format: StatFormat | string
  label: string
  note?: string | null
  illustrative?: boolean | null
  /** Product display name, e.g. "SAMS Pay". */
  product: string
}

export type StatItemView = {
  id: string
  /** Raw value and format, for the count-up (spec 20 CF-06c). */
  value: number
  format: StatFormat | string
  display: string
  label: string
  /** Full sentence for assistive technology, e.g. "53,458 commission claims recorded". */
  full: string
  product: string
  note: string
  showProduct: boolean
  /** A placeholder figure; the set's `illustrativeNote` says so. */
  illustrative: boolean
}

export type StatSetView = {
  count: number
  heading: string
  oneProduct: boolean
  sharedNote: string
  product: string | null
  items: StatItemView[]
  /** Products whose figures are illustrative, in order of first appearance. */
  illustrative: string[]
}

function unique<T>(list: T[]): T[] {
  return list.filter((v, i, a) => a.indexOf(v) === i)
}

/** "SAMS Manage and SAMS Planner figures are illustrative." (prototype `illustrativeNote`); '' when none. */
export function illustrativeNote(products: readonly string[]): string {
  const names = unique([...products])
  if (names.length === 0) return ''
  const list =
    names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]
  return `${list} figures are illustrative.`
}

/**
 * Illustrative figures render as placeholders, named in `illustrative` so the page can add
 * `illustrativeNote` (FR-ST-5 as changed by the human, 2026-12-14, spec 16 T18).
 */
export function statSet(stats: readonly StatInput[]): StatSetView {
  const items = [...stats]
  const products = unique(items.map((s) => s.product))
  const notes = unique(items.map((s) => s.note ?? ''))
  const shared = products.length === 1 && notes.length === 1
  return {
    count: items.length,
    heading: products.length === 1 ? `${products[0]} in numbers` : 'In numbers',
    oneProduct: products.length === 1,
    sharedNote: shared ? notes[0] : '',
    product: products.length === 1 ? products[0] : null,
    items: items.map((s) => ({
      id: s.id,
      value: s.value,
      format: s.format,
      display: formatStat(s),
      label: s.label,
      full: `${spokenStat(s)} ${s.label.toLowerCase()}${s.illustrative ? ' (illustrative figure)' : ''}`,
      product: s.product,
      note: shared ? '' : (s.note ?? ''),
      showProduct: !shared || products.length > 1,
      illustrative: !!s.illustrative,
    })),
    illustrative: unique(items.filter((s) => s.illustrative).map((s) => s.product)),
  }
}
