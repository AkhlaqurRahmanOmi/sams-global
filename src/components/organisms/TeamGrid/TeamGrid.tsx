import { PersonCard } from '@/components/molecules/PersonCard'
import type { AboutContent } from '@/lib/about'

import './TeamGrid.css'

export interface TeamGridProps {
  team: AboutContent['team']
  className?: string
}

export function TeamGrid({ team, className }: TeamGridProps) {
  if (team.people.length === 0) {
    return null
  }

  const classes = ['c-team-grid', className].filter(Boolean).join(' ')

  return (
    <section aria-labelledby="team-title" className={classes}>
      <div className="u-container">
        <div className="c-team-grid__inner">
          <div className="c-team-grid__header">
            <h2 className="c-team-grid__heading" id="team-title">
              {team.heading}
            </h2>
            {team.lead ? <p className="c-team-grid__lead">{team.lead}</p> : null}
          </div>
          <ul className="c-team-grid__list">
            {team.people.map((person) => (
              <li className="c-team-grid__item" key={person.id}>
                <PersonCard person={person} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
