import Link from 'next/link'

import type { HomeProgrammeCard } from '@/lib/home'

import './ProgrammeCard.css'

export interface ProgrammeCardProps {
  card: HomeProgrammeCard
  className?: string
}

export function ProgrammeCard({ card, className }: ProgrammeCardProps) {
  const classes = ['c-programme-card', className].filter(Boolean).join(' ')

  return (
    <article className={classes}>
      {card.eyebrow ? <span className="c-programme-card__eyebrow">{card.eyebrow}</span> : null}
      <p className="c-programme-card__title">{card.title}</p>
      <p className="c-programme-card__body">{card.body}</p>
      {card.institutionsHref || card.agenciesHref ? (
        <div className="c-programme-card__links">
          {card.institutionsHref ? (
            <Link className="c-programme-card__link" href={card.institutionsHref}>
              For institutions →
            </Link>
          ) : null}
          {card.agenciesHref ? (
            <Link className="c-programme-card__link" href={card.agenciesHref}>
              For agencies →
            </Link>
          ) : null}
        </div>
      ) : null}
    </article>
  )
}
