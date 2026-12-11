import type { HomeValue } from '@/lib/home'

import './Values.css'

export interface ValuesProps {
  heading: string
  intro?: string | null
  values: HomeValue[]
  headingId?: string
}

export function Values({
  heading,
  intro,
  values,
  headingId = 'strategy-values-title',
}: ValuesProps) {
  if (!heading && values.length === 0) {
    return null
  }

  return (
    <section aria-labelledby={headingId} className="c-values">
      <div className="u-container c-values__inner">
        <div className="c-values__header">
          {heading ? (
            <h2 className="c-values__heading" id={headingId}>
              {heading}
            </h2>
          ) : null}
          {intro ? <p className="c-values__intro">{intro}</p> : null}
        </div>
        {values.length > 0 ? (
          <div className="c-values__grid">
            {values.map((item) => (
              <article className="c-values__item" key={item.id}>
                <h3 className="c-values__title">{item.title}</h3>
                <p className="c-values__body">{item.body}</p>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}
