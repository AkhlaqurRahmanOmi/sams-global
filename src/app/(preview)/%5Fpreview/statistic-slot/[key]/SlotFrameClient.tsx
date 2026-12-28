'use client' // Spec 19 C4: re-renders a placement section while its figures are reordered.

import { usePreviewBridge } from '@/lib/previews/bridge'

import { SlotPreview, type SlotPreviewData } from '../../../_lib/SlotPreview'

export function SlotFrameClient({ initial }: { initial: SlotPreviewData }) {
  const slot = usePreviewBridge(`statistic-slot:${initial.key}`, initial)
  return (
    <main className="c-pv-frame c-pv-frame--white">
      {slot.stats.length === 0 ? null : <SlotPreview slot={slot} />}
    </main>
  )
}
