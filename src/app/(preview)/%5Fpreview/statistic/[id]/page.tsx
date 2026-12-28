import type { Metadata } from 'next'

import { requirePreviewOrNotFound } from '@/app/(preview)/_lib/guard'
import { getPayloadClient } from '@/lib/payload'
import { loadStatisticsAdminData, slotStatInputs, toStatInput } from '@/lib/statistics/admin-data'
import { sectionName } from '@/lib/statistics/sections'

import { StatisticFrameClient, type StatisticFramePayload } from './StatisticFrameClient'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Statistic preview — SAMS Global',
  robots: { index: false, follow: false },
}

/** Every published section that shows the figure, with its saved draft swapped in (spec 19 C4). */
export default async function StatisticPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requirePreviewOrNotFound('homepage.edit')
  const { id } = await params

  const { stats, slots, products } = await loadStatisticsAdminData(await getPayloadClient())
  const productName = (pid: string) => products.find((p) => p.id === pid)?.name ?? 'SAMS Global'
  const entry = stats.find((s) => s.id === id)

  const initial: StatisticFramePayload = {
    stat: entry ? toStatInput(entry.current, productName(entry.current.productId)) : null,
    slots: slots
      .filter((slot) => slot.live.includes(id))
      .map((slot) => ({
        key: slot.key,
        label: slot.label,
        name: sectionName(slot.key, slot.label),
        stats: slotStatInputs(slot.live, stats, productName),
      })),
  }

  return <StatisticFrameClient initial={initial} />
}
