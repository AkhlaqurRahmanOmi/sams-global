import Link from 'next/link'

import type { FeaturedCard } from '@/lib/home/featured'

import './FeatureLink.css'

export interface FeatureLinkProps {
  card: FeaturedCard
  className?: string
}

/** Whole-card link for the homepage featured slot (spec 17, QA-4; `Main.dc.html` feature card). */
export function FeatureLink({ card, className }: FeatureLinkProps) {
  const classes = ['c-feature-link', className].filter(Boolean).join(' ')
  const external = /^https?:\/\//i.test(card.href)

  const content = (
    <>
      <div className="c-feature-link__copy">
        <span className="c-feature-link__eyebrow">{card.eyebrow}</span>
        <h3 className="c-feature-link__title">{card.title}</h3>
        {card.body ? <p className="c-feature-link__body">{card.body}</p> : null}
      </div>
      <span className="c-feature-link__cta">
        {card.cta} <span aria-hidden="true">→</span>
      </span>
    </>
  )

  if (external) {
    return (
      <a className={classes} href={card.href} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    )
  }

  return (
    <Link className={classes} href={card.href}>
      {content}
    </Link>
  )
}
