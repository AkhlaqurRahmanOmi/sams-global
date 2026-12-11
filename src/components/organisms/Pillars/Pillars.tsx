import type { HomePillar } from '@/lib/home'

import './Pillars.css'

export interface PillarsProps {
  heading: string
  intro?: string | null
  pillars: HomePillar[]
  headingId?: string
}

export function Pillars({
  heading,
  intro,
  pillars,
  headingId = 'compliance-pillars-title',
}: PillarsProps) {
  if (!heading && pillars.length === 0) {
    return null
  }

  return (
    <section aria-labelledby={headingId} className="c-pillars">
      <div className="u-container c-pillars__inner">
        <div className="c-pillars__header">
          {heading ? (
            <h2 className="c-pillars__heading" id={headingId}>
              {heading}
            </h2>
          ) : null}
          {intro ? <p className="c-pillars__intro">{intro}</p> : null}
        </div>
        {pillars.length > 0 ? (
          <div className="c-pillars__grid">
            {pillars.map((pillar, index) => (
              <article className="c-pillars__card" key={pillar.id}>
                <span className="c-pillars__num">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="c-pillars__title">{pillar.title}</h3>
                <p className="c-pillars__body">{pillar.body}</p>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}
