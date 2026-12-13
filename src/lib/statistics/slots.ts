/**
 * Placement slots (spec 13-statistics, FR-ST-3, FR-ST-4). Slots are seeded rows; these keys mirror the seed.
 */

export const SLOT_GROUPS = ['homepage', 'institutions', 'product', 'about'] as const
export type SlotGroup = (typeof SLOT_GROUPS)[number]

export const SLOT_KEYS = [
  'homePay',
  'homeManage',
  'homePlanner',
  'homeCrm',
  'productPay',
  'productManage',
  'productPlanner',
  'productCrm',
  'institutions',
  'about',
] as const
export type SlotKey = (typeof SLOT_KEYS)[number]

/** `pay` → `productPay`, `crm` → `productCrm`. */
export function productSlotKey(productKey: string): SlotKey | null {
  const key = `product${productKey.charAt(0).toUpperCase()}${productKey.slice(1)}`
  return (SLOT_KEYS as readonly string[]).includes(key) ? (key as SlotKey) : null
}

export const SLOT_FULL_MESSAGE = 'This section is full. Remove a figure to add another.'

export type SlotRule = { maxItems: number; productId?: string | null }

export type SlotStat = {
  id: string
  label?: string | null
  productId?: string | null
  status?: string | null
  archived?: boolean | null
  illustrative?: boolean | null
}

/** Server-side slot rules. Returns every problem, or an empty list. */
export function validateSlot(slot: SlotRule, stats: readonly SlotStat[]): string[] {
  const errors: string[] = []
  if (stats.length > slot.maxItems) errors.push(SLOT_FULL_MESSAGE)
  const ids = stats.map((s) => s.id)
  if (new Set(ids).size !== ids.length)
    errors.push('A figure can be placed only once in a section.')
  for (const s of stats) {
    const name = s.label ? `"${s.label}"` : 'A figure'
    if (s.illustrative) errors.push(`${name} is illustrative and can't be placed.`)
    else if (s.archived) errors.push(`${name} is archived.`)
    else if (s.status !== 'published') errors.push(`${name} isn't published yet.`)
    if (slot.productId && s.productId !== slot.productId) {
      errors.push(`${name} belongs to another product.`)
    }
  }
  return errors
}
