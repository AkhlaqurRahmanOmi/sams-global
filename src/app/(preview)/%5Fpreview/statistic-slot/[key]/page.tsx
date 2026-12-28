import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { requirePreviewOrNotFound } from '@/app/(preview)/_lib/guard'
import { getPayloadClient } from '@/lib/payload'
import { loadStatisticsAdminData, slotStatInputs } from '@/lib/statistics/admin-data'
import { sectionMeta } from '@/lib/statistics/sections'

import { SlotFrameClient } from './SlotFrameClient'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Section preview — SAMS Global',
  robots: { index: false, follow: false },
}

/** One placement section with its latest saved figures (spec 19 C4). Homepage slots need Homepage rights. */
export default async function StatisticSlotPreviewPage({
  params,
}: {
  params: Promise<{ key: string }>
}) {
  const { key } = await params
  await requirePreviewOrNotFound(sectionMeta(key).view === 'homepage' ? 'homepage.edit' : 'pages.edit')

  const { stats, slots, products } = await loadStatisticsAdminData(await getPayloadClient())
  const slot = slots.find((s) => s.key === key)
  if (!slot) notFound()
  const productName = (pid: string) => products.find((p) => p.id === pid)?.name ?? 'SAMS Global'

  return (
    <SlotFrameClient
      initial={{ key: slot.key, label: slot.label, stats: slotStatInputs(slot.current, stats, productName) }}
    />
  )
}
