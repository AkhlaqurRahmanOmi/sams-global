'use client' // Spec 19 C4: re-renders every section that uses the figure as the editor types.

import { usePreviewBridge } from '@/lib/previews/bridge'
import { type StatInput } from '@/lib/statistics/set'

import { SlotPreview, type SlotPreviewData } from '../../../_lib/SlotPreview'

export type StatisticFramePayload = {
  /** The figure with the editor's unsaved changes; `null` while the value or product is invalid. */
  stat: StatInput | null
  /** Published slots that hold the figure, with their other published figures. */
  slots: Array<SlotPreviewData & { name: string }>
}

export function StatisticFrameClient({ initial }: { initial: StatisticFramePayload }) {
  const payload = usePreviewBridge('statistic', initial)
  const stat = payload.stat

  return (
    <main className="c-pv-frame c-pv-frame--white">
      {payload.slots.length === 0 ? (
        <p className="c-pv-frame__note">
          Not placed anywhere yet, so nothing on the site changes when you publish.
        </p>
      ) : (
        <div className="c-pv-frame__stack">
          {payload.slots.map((slot) => (
            <section key={slot.key} aria-label={slot.name} className="c-pv-frame__slot">
              <p className="c-pv-frame__note">{slot.name}</p>
              <SlotPreview
                slot={{
                  ...slot,
                  stats: stat ? slot.stats.map((s) => (s.id === stat.id ? stat : s)) : slot.stats,
                }}
              />
            </section>
          ))}
        </div>
      )}
    </main>
  )
}
