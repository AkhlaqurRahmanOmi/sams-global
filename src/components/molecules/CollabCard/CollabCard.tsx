import Image from 'next/image'

import type { PublicOrganisation } from '@/lib/organisations'

import './CollabCard.css'

export interface CollabCardProps {
  organisation: PublicOrganisation
  className?: string
}

export function CollabCard({ organisation, className }: CollabCardProps) {
  const classes = ['c-collab-card', className].filter(Boolean).join(' ')
  const logo = organisation.logo

  return (
    <article className={classes}>
      {logo ? (
        <div className="c-collab-card__logo-wrap">
          <Image
            alt=""
            className="c-collab-card__logo"
            height={logo.height}
            src={logo.src}
            width={logo.width}
          />
        </div>
      ) : null}
      <h4 className="c-collab-card__title">{organisation.name}</h4>
      {organisation.description ? (
        <p className="c-collab-card__desc">{organisation.description}</p>
      ) : null}
      {organisation.website ? (
        <a
          className="c-collab-card__link"
          href={organisation.website}
          rel="noopener"
          target="_blank"
        >
          Visit {organisation.name}
          <span className="sr-only"> (opens in a new tab)</span> <span aria-hidden="true">↗</span>
        </a>
      ) : null}
    </article>
  )
}
