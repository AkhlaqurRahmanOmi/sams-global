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
  display: string
  label: string
  /** Full sentence for assistive technology, e.g. "53,458 commission claims recorded". */
  full: string
  product: string
  note: string
  showProduct: boolean
}

export type StatSetView = {
  count: number
  heading: string
  oneProduct: boolean
  sharedNote: string
  product: string | null
  items: StatItemView[]
}

function unique<T>(list: T[]): T[] {
  return list.filter((v, i, a) => a.indexOf(v) === i)
}

/** Illustrative figures are always dropped (FR-ST-5): they never render on the live site. */
export function statSet(stats: readonly StatInput[]): StatSetView {
  const items = stats.filter((s) => !s.illustrative)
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
      display: formatStat(s),
      label: s.label,
      full: `${spokenStat(s)} ${s.label.toLowerCase()}`,
      product: s.product,
      note: shared ? '' : (s.note ?? ''),
      showProduct: !shared || products.length > 1,
    })),
  }
}
