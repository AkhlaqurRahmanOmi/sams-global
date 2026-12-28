import type { CSSProperties } from 'react'

import { StatFigure } from '@/components/atoms/StatFigure'
import { illustrativeNote, type StatSetView } from '@/lib/statistics/set'

import './StatTiles.css'

export interface StatTilesProps {
  set: StatSetView
  /**
   * `card`: inside the homepage CRM card (one figure as a single line, several as tiles).
   * `panel`: product page "{name} in numbers" panel. `list`: For institutions, under the logo strip.
   * `inverse`: deep tiles on About.
   */
  variant: 'card' | 'panel' | 'list' | 'inverse'
  headingId?: string
  /** Appended to each label (About: " in SAMS Pay"). */
  labelSuffix?: (product: string) => string
}

/** A set of figures as tiles. Renders nothing when the set is empty; illustrative figures get a note (FR-ST-5). */
export function StatTiles({ set, variant, headingId, labelSuffix }: StatTilesProps) {
  if (set.count === 0) return null
  const one = set.count === 1
  const cols = { '--stat-cols': String(Math.min(set.count, 4)) } as CSSProperties
  const showHeading = variant === 'panel' || variant === 'list'
  const classes = ['c-stat-tiles', `c-stat-tiles--${variant}`, one ? 'c-stat-tiles--one' : '']
    .filter(Boolean)
    .join(' ')

  return (
    <div
      aria-labelledby={showHeading && headingId ? headingId : undefined}
      className={classes}
      role={showHeading ? 'region' : undefined}
    >
      {showHeading ? (
        <h3 className="c-stat-tiles__heading" id={headingId}>
          {set.heading}
        </h3>
      ) : null}
      <ul
        aria-label={showHeading ? undefined : set.heading}
        className="c-stat-tiles__list"
        role="list"
        style={cols}
      >
        {set.items.map((item) => (
          <li className="c-stat-tiles__tile" key={item.id}>
            <StatFigure
              item={item}
              labelSuffix={labelSuffix ? labelSuffix(item.product) : ''}
              note={item.note}
              showProduct={item.showProduct}
              variant={variant === 'inverse' ? 'inverse' : variant === 'list' ? 'lg' : 'md'}
            />
          </li>
        ))}
      </ul>
      {set.sharedNote ? <p className="c-stat-tiles__note">{set.sharedNote}</p> : null}
      {set.illustrative.length ? (
        <p className="c-stat-tiles__note">{illustrativeNote(set.illustrative)}</p>
      ) : null}
    </div>
  )
}
