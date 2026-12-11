import { UseCard } from '@/components/molecules/UseCard'
import type { InstitutionsUseItem } from '@/lib/audience'

import './UsesGrid.css'

export interface UsesGridProps {
  heading: string
  intro?: string | null
  items: InstitutionsUseItem[]
  headingId?: string
  className?: string
}

export function UsesGrid({
  heading,
  intro,
  items,
  headingId = 'uses-grid-title',
  className,
}: UsesGridProps) {
  if (items.length === 0) {
    return null
  }

  const classes = ['c-uses-grid', className].filter(Boolean).join(' ')

  return (
    <section aria-labelledby={headingId} className={classes} id="how-universities-use-sams">
      <div className="u-container c-uses-grid__inner">
        <div className="c-uses-grid__header">
          <h2 className="c-uses-grid__heading" id={headingId}>
            {heading}
          </h2>
          {intro ? <p className="c-uses-grid__intro">{intro}</p> : null}
        </div>
        <ul className="c-uses-grid__list">
          {items.map((item) => (
            <UseCard item={item} key={item.id} />
          ))}
        </ul>
      </div>
    </section>
  )
}
