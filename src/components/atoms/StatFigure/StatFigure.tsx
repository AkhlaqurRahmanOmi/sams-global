import { CountUp } from '@/components/atoms/CountUp'
import type { StatItemView } from '@/lib/statistics/set'

import './StatFigure.css'

export interface StatFigureProps {
  item: StatItemView
  /** `lg` counters, `md` tiles, `inverse` on the deep About panel. */
  variant?: 'lg' | 'md' | 'inverse'
  showProduct?: boolean
  /** Note shown under this figure (a shared note is passed to the last figure of its set, or shown by the parent). */
  note?: string
  /** Appended to the label, e.g. " in SAMS Pay" on About. */
  labelSuffix?: string
}

/**
 * One approved figure (FR-ST-8): the big number and the label are hidden from assistive technology,
 * which reads the full sentence instead, e.g. "53,458 commission claims recorded".
 */
export function StatFigure({
  item,
  variant = 'lg',
  showProduct = false,
  note,
  labelSuffix = '',
}: StatFigureProps) {
  return (
    <div className={`c-stat-figure c-stat-figure--${variant}`}>
      {showProduct ? <span className="c-stat-figure__product">{item.product}</span> : null}
      <p aria-hidden="true" className="c-stat-figure__value">
        <CountUp display={item.display} format={item.format} value={item.value} />
      </p>
      <span className="sr-only">
        {item.full}
        {labelSuffix}
      </span>
      <p aria-hidden="true" className="c-stat-figure__label">
        {item.label}
        {labelSuffix}
      </p>
      {note ? <p className="c-stat-figure__note">{note}</p> : null}
    </div>
  )
}
