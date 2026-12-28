import type { StatItemView } from '@/lib/statistics/set'

import './StatStrip.css'

export interface StatStripProps {
  item: StatItemView
  /** Shared or own note for the figure. */
  note: string
}

/** About: a single figure as a full-width deep strip, "{label} in {product}" (as drawn). */
export function StatStrip({ item, note }: StatStripProps) {
  return (
    <div className="c-stat-strip">
      <p aria-hidden="true" className="c-stat-strip__value">
        {item.display}
      </p>
      <div className="c-stat-strip__text">
        <span className="sr-only">
          {item.full} in {item.product}
        </span>
        <p aria-hidden="true" className="c-stat-strip__label">
          {item.label} in {item.product}
        </p>
        {note ? <p className="c-stat-strip__note">{note}</p> : null}
      </div>
    </div>
  )
}
