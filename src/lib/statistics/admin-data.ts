import type { Payload } from 'payload'

import type { StatInput } from './set'

/** One library figure as the Website statistics screen needs it (spec 19 AD-4). */
export type AdminStat = {
  id: string
  productId: string
  value: number | null
  format: string
  label: string
  note: string
  illustrative: boolean
  archived: boolean
}

/** One library entry: its latest saved version, and the published one (if any). */
export type AdminStatEntry = {
  id: string
  current: AdminStat
  live: AdminStat | null
  /** A saved draft that differs from the published version (or no published version yet). */
  hasDraft: boolean
}

export type AdminSlot = {
  id: string
  key: string
  label: string
  group: string
  productId: string
  maxItems: number
  /** Latest saved list (a draft when one exists). */
  current: string[]
  /** Published list. */
  live: string[]
}

export type AdminProduct = { id: string; key: string; name: string }

type Rel = string | { id?: string | null } | null | undefined
const idOf = (v: Rel): string => (v && typeof v === 'object' ? String(v.id ?? '') : String(v ?? ''))

function toAdminStat(doc: Record<string, unknown>): AdminStat {
  return {
    id: String(doc.id),
    productId: idOf(doc.product as Rel),
    value: typeof doc.value === 'number' ? doc.value : null,
    format: typeof doc.format === 'string' ? doc.format : 'number',
    label: typeof doc.label === 'string' ? doc.label : '',
    note: typeof doc.note === 'string' ? doc.note : '',
    illustrative: Boolean(doc.illustrative),
    archived: Boolean(doc.archived),
  }
}

export function sameStat(a: AdminStat | null, b: AdminStat | null): boolean {
  if (!a || !b) return a === b
  return (
    a.productId === b.productId &&
    a.value === b.value &&
    a.format === b.format &&
    a.label === b.label &&
    a.note === b.note &&
    a.illustrative === b.illustrative &&
    a.archived === b.archived
  )
}

/** Public-render input for a figure; `null` until it has a value. */
export function toStatInput(stat: AdminStat, productName: string): StatInput | null {
  if (stat.value === null) return null
  return {
    id: stat.id,
    value: stat.value,
    format: stat.format,
    label: stat.label,
    note: stat.note || null,
    illustrative: stat.illustrative,
    product: productName,
  }
}

/**
 * Loads the library, the placement slots and the products for the Website statistics screen and its
 * preview routes. Uses `overrideAccess`: callers check `homepage.edit` / `pages.edit` first.
 */
export async function loadStatisticsAdminData(payload: Payload): Promise<{
  stats: AdminStatEntry[]
  slots: AdminSlot[]
  products: AdminProduct[]
}> {
  const base = { depth: 0, pagination: false, overrideAccess: true } as const
  const [latest, published, latestSlots, liveSlots, products] = await Promise.all([
    payload.find({ collection: 'statistics', draft: true, sort: 'title', ...base }),
    payload.find({
      collection: 'statistics',
      draft: false,
      where: { _status: { equals: 'published' } },
      ...base,
    }),
    payload.find({ collection: 'placement-slots', draft: true, sort: 'key', ...base }),
    payload.find({ collection: 'placement-slots', draft: false, sort: 'key', ...base }),
    payload.find({ collection: 'products', sort: 'navOrder', ...base }),
  ])

  const liveById = new Map(
    published.docs.map((d) => [String(d.id), toAdminStat(d as unknown as Record<string, unknown>)]),
  )
  const stats: AdminStatEntry[] = latest.docs.map((d) => {
    const current = toAdminStat(d as unknown as Record<string, unknown>)
    const live = liveById.get(current.id) ?? null
    return { id: current.id, current, live, hasDraft: !sameStat(current, live) }
  })

  const ids = (v: unknown): string[] =>
    (Array.isArray(v) ? v : []).map((x) => idOf(x as Rel)).filter(Boolean)
  const liveSlotById = new Map(liveSlots.docs.map((d) => [String(d.id), d]))
  const slots: AdminSlot[] = latestSlots.docs.map((d) => {
    const live = liveSlotById.get(String(d.id))
    return {
      id: String(d.id),
      key: String(d.key ?? ''),
      label: String(d.label ?? ''),
      group: String(d.group ?? ''),
      productId: idOf(d.product as Rel),
      maxItems: typeof d.maxItems === 'number' ? d.maxItems : 4,
      current: ids(d.statistics),
      live: ids(live?.statistics),
    }
  })

  return {
    stats,
    slots,
    products: products.docs.map((p) => {
      const row = p as unknown as { id: string; key?: string; name?: string }
      return { id: String(row.id), key: String(row.key ?? ''), name: String(row.name ?? '') }
    }),
  }
}

/** Published, non-archived figures in a slot list, in order, as public-render input. */
export function slotStatInputs(
  ids: readonly string[],
  stats: readonly AdminStatEntry[],
  productName: (id: string) => string,
): StatInput[] {
  const byId = new Map(stats.map((s) => [s.id, s]))
  return ids.flatMap((id) => {
    const live = byId.get(id)?.live
    if (!live || live.archived) return []
    const input = toStatInput(live, productName(live.productId))
    return input ? [input] : []
  })
}
