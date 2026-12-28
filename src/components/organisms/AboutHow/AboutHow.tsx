import type { AboutContent } from '@/lib/about'

import './AboutHow.css'

export interface AboutHowProps {
  how: AboutContent['how']
  className?: string
}

export function AboutHow({ how, className }: AboutHowProps) {
  if (how.items.length === 0) {
    return null
  }

  const classes = ['c-about-how', className].filter(Boolean).join(' ')

  return (
    <section aria-labelledby="how-title" className={classes}>
      <div className="u-container">
        <div className="c-about-how__inner">
          <div className="c-about-how__header">
            <h2 className="c-about-how__heading" id="how-title">
              {how.heading}
            </h2>
            {how.lead ? <p className="c-about-how__lead">{how.lead}</p> : null}
          </div>
          <ul className="c-about-how__grid">
            {how.items.map((item) => (
              <li className="c-about-how__card" key={item.id}>
                <h3 className="c-about-how__card-title">{item.title}</h3>
                <p className="c-about-how__card-text">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
