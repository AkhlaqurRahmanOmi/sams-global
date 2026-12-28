/**
 * Public statistics and logo strip data (spec 13-statistics). Reads published slots and figures only, as an
 * anonymous visitor (`overrideAccess: false`), so drafts and archived figures never appear (FR-EV-5). Published
 * illustrative figures appear, marked as illustrative (FR-ST-5 as changed by the human, 2026-12-14). One cached read serves every page; statistics, slots, products and organisations hooks revalidate it.
 */
import { unstable_cache } from 'next/cache'

import { toPublicOrganisation, type PublicOrganisation } from '@/lib/organisations'
import { getPayloadClient } from '@/lib/payload'
import { type StatInput, statSet, type StatSetView } from '@/lib/statistics/set'
import type { SlotKey } from '@/lib/statistics/slots'
import type { Organisation, Product, Statistic } from '@/payload-types'
import { SITE_SHELL_CACHE_TAG } from '@/payload/hooks/revalidateSiteShell'
import { ORGANISATIONS_CACHE_TAG, STATISTICS_CACHE_TAG } from '@/payload/hooks/revalidateTag'

function toInput(stat: Statistic | string | null | undefined): StatInput | null {
  if (!stat || typeof stat !== 'object') return null
  if (stat._status !== 'published' || stat.archived) return null
  const product =
    stat.product && typeof stat.product === 'object' ? (stat.product as Product) : null
  if (!product) return null
  return {
    id: stat.id,
    value: stat.value,
    format: stat.format,
    label: stat.label,
    note: stat.note ?? '',
    illustrative: !!stat.illustrative,
    product: product.name,
  }
}

async function fetchSlotStats(): Promise<Record<string, StatInput[]>> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'placement-slots',
    depth: 2,
    overrideAccess: false,
    pagination: false,
    select: { key: true, statistics: true },
  })
  const out: Record<string, StatInput[]> = {}
  for (const slot of docs) {
    out[slot.key] = (slot.statistics ?? [])
      .map((s) => toInput(s as Statistic | string))
      .filter((s): s is StatInput => s !== null)
  }
  return out
}

const getSlotStats = unstable_cache(fetchSlotStats, ['stat-slots', 'v1'], {
  tags: [STATISTICS_CACHE_TAG, SITE_SHELL_CACHE_TAG],
})

/** Figure sets for the given slots; a missing or empty slot gives a set with `count: 0`. */
export async function getSlotSets<K extends SlotKey>(
  keys: readonly K[],
): Promise<Record<K, StatSetView>> {
  const all = await getSlotStats()
  return Object.fromEntries(keys.map((key) => [key, statSet(all[key] ?? [])])) as Record<
    K,
    StatSetView
  >
}

async function fetchLogoStrip(): Promise<PublicOrganisation[]> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'organisations',
    depth: 1,
    overrideAccess: false,
    pagination: false,
    sort: 'stripOrder',
    where: { inLogoStrip: { equals: true } },
  })
  return (docs as Organisation[]).map(toPublicOrganisation)
}

/** The shared "Trusted by institutions" strip: logo only once rights are confirmed (Q-9), else a name tile. */
export const getLogoStrip = unstable_cache(fetchLogoStrip, ['logo-strip', 'v1'], {
  tags: [ORGANISATIONS_CACHE_TAG],
})
