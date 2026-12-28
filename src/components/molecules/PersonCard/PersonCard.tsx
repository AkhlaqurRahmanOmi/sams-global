import type { AboutTeamPerson } from '@/lib/about'

import './PersonCard.css'

export interface PersonCardProps {
  person: AboutTeamPerson
  className?: string
}

export function PersonCard({ person, className }: PersonCardProps) {
  const classes = ['c-person-card', className].filter(Boolean).join(' ')

  return (
    <a className={classes} href={person.linkedin} rel="noopener" target="_blank">
      <span aria-hidden="true" className="c-person-card__initials">
        {person.initials}
      </span>
      <span className="c-person-card__meta">
        <span className="c-person-card__name">{person.name}</span>
        <span className="c-person-card__role">{person.role}</span>
        <span className="c-person-card__link">
          LinkedIn profile
          <span className="sr-only"> for {person.name} (opens in a new tab)</span>{' '}
          <span aria-hidden="true">↗</span>
        </span>
      </span>
    </a>
  )
}
