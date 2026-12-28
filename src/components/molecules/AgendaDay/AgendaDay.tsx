import type { EventAgendaDay } from '@/lib/events/types'

import './AgendaDay.css'

export interface AgendaDayProps {
  day: EventAgendaDay
  className?: string
}

export function AgendaDay({ day, className }: AgendaDayProps) {
  const classes = ['c-agenda-day', className].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <h3 className="c-agenda-day__heading">{day.heading}</h3>
      <ol className="c-agenda-day__sessions">
        {day.sessions.map((session, index) => (
          <li
            className={['c-agenda-day__session', index === 0 ? 'c-agenda-day__session--first' : '']
              .filter(Boolean)
              .join(' ')}
            key={`${session.title}-${index}`}
          >
            {session.time ? <span className="c-agenda-day__time">{session.time}</span> : null}
            <div className="c-agenda-day__body">
              <p className="c-agenda-day__title">{session.title}</p>
              {session.description ? (
                <p className="c-agenda-day__desc">{session.description}</p>
              ) : null}
              {session.speakers.length > 0 ? (
                <p className="c-agenda-day__speakers">{session.speakers.join(', ')}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
