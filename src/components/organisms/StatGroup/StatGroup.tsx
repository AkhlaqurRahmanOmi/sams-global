import { StatFigure } from '@/components/atoms/StatFigure'
import { illustrativeNote, type StatSetView } from '@/lib/statistics/set'

import './StatGroup.css'

export interface StatGroupProps {
  /** One set per product slot (homepage: Pay, Manage, Planner). Empty sets are skipped. */
  sets: StatSetView[]
  label?: string
}

/** Homepage counters under the logo strip: each figure names its product; a shared note shows once per set. */
export function StatGroup({ sets, label = 'SAMS in numbers' }: StatGroupProps) {
  const rows = sets.flatMap((set) =>
    set.items.map((item, i) => ({
      item,
      note: set.sharedNote ? (i === set.items.length - 1 ? set.sharedNote : '') : item.note,
    })),
  )
  if (rows.length === 0) return null
  const placeholderNote = illustrativeNote(sets.flatMap((set) => set.illustrative))
  return (
    <div className="c-stat-group__wrap">
      <ul aria-label={label} className="c-stat-group" role="list">
        {rows.map(({ item, note }) => (
          <li className="c-stat-group__item" key={item.id}>
            <StatFigure item={item} note={note} showProduct />
          </li>
        ))}
      </ul>
      {placeholderNote ? <p className="c-stat-group__note">{placeholderNote}</p> : null}
    </div>
  )
}
