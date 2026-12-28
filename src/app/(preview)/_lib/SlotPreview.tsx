import { StatGroup } from '@/components/organisms/StatGroup'
import { StatStrip } from '@/components/organisms/StatStrip'
import { StatTiles } from '@/components/organisms/StatTiles'
import { type StatInput, statSet } from '@/lib/statistics/set'

/** Data for one placement slot preview: its key picks the public component that shows it. */
export type SlotPreviewData = {
  key: string
  label: string
  stats: StatInput[]
}

/**
 * Renders a placement slot with the same public organism its page uses (FR-PB-13):
 * homepage product rows → `StatGroup`, CRM card → `StatTiles card`, product pages → `StatTiles panel`,
 * For institutions → `StatTiles list`, About us → `StatStrip` (one) or `StatTiles inverse` (several).
 */
export function SlotPreview({ slot }: { slot: SlotPreviewData }) {
  const set = statSet(slot.stats)
  if (set.count === 0) return null

  if (slot.key === 'about') {
    return (
      <div className="c-pv-frame--teal c-pv-frame__band">
        {set.count === 1 ? (
          <StatStrip item={set.items[0]} note={set.sharedNote || set.items[0].note} />
        ) : (
          <StatTiles labelSuffix={(product) => ` in ${product}`} set={set} variant="inverse" />
        )}
      </div>
    )
  }
  if (slot.key === 'homeCrm') return <StatTiles set={set} variant="card" />
  if (slot.key.startsWith('product')) return <StatTiles set={set} variant="panel" />
  if (slot.key === 'institutions') return <StatTiles set={set} variant="list" />
  return <StatGroup sets={[set]} />
}
