import type { EventFactItem } from '@/lib/events/view'

import './FactList.css'

export interface FactListProps {
  facts: EventFactItem[]
  layout?: 'list' | 'dl'
  className?: string
}

const ICON_MAP: Record<EventFactItem['icon'], string> = {
  date: '📅',
  time: '🕑',
  format: '💻',
  venue: '📍',
  organiser: '🏢',
  role: '🤝',
  type: '🏷️',
}

export function FactList({ facts, layout = 'list', className }: FactListProps) {
  if (facts.length === 0) {
    return null
  }

  if (layout === 'dl') {
    const classes = ['c-fact-list', 'c-fact-list--dl', className].filter(Boolean).join(' ')
    return (
      <dl className={classes}>
        {facts.map((fact) => (
          <div className="c-fact-list__row" key={`${fact.label}-${fact.text}`}>
            <span aria-hidden="true" className="c-fact-list__icon">
              {ICON_MAP[fact.icon]}
            </span>
            <div>
              <dt className="c-fact-list__dt">{fact.label}</dt>
              <dd className="c-fact-list__dd">{fact.text}</dd>
            </div>
          </div>
        ))}
      </dl>
    )
  }

  const classes = ['c-fact-list', 'c-fact-list--ul', className].filter(Boolean).join(' ')
  return (
    <ul className={classes}>
      {facts.map((fact) => (
        <li className="c-fact-list__item" key={`${fact.label}-${fact.text}`}>
          <span aria-hidden="true" className="c-fact-list__icon">
            {ICON_MAP[fact.icon]}
          </span>
          <span className="sr-only">{fact.label}: </span>
          <span>{fact.text}</span>
        </li>
      ))}
    </ul>
  )
}
