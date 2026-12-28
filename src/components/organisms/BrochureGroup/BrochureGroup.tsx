import Link from 'next/link'

import { BrochureCard } from '@/components/molecules/BrochureCard'
import { emptyLine, type PublicBrochure } from '@/lib/brochures/groups'

import './BrochureGroup.css'

export interface BrochureGroupProps {
  id: string
  heading: string
  intro: string
  tone: 'pale' | 'white'
  brochures: PublicBrochure[]
  missingProducts: string[]
  emptyOne: string
  emptyMany: string
  featuredSlug?: string | null
  className?: string
}

export function BrochureGroup({
  id,
  heading,
  intro,
  tone,
  brochures,
  missingProducts,
  emptyOne,
  emptyMany,
  featuredSlug,
  className,
}: BrochureGroupProps) {
  const classes = [
    'c-brochure-group',
    tone === 'pale' ? 'c-brochure-group--pale' : 'c-brochure-group--white',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const missingNote = emptyLine(missingProducts, emptyOne, emptyMany)

  return (
    <section aria-labelledby={id} className={classes}>
      <div className="u-container">
        <div className="c-brochure-group__inner">
          <div className="c-brochure-group__header">
            <h2 className="c-brochure-group__heading" id={id}>
              {heading}
            </h2>
            {intro ? <p className="c-brochure-group__intro">{intro}</p> : null}
          </div>

          {brochures.length > 0 ? (
            <ul className="c-brochure-group__grid">
              {brochures.map((brochure) => (
                <BrochureCard brochure={brochure} key={brochure.id} />
              ))}
            </ul>
          ) : null}

          {missingNote ? (
            <p className="c-brochure-group__missing">
              {missingNote}{' '}
              {featuredSlug ? (
                <Link
                  className="c-brochure-group__missing-link"
                  href={`/brochures/${featuredSlug}/`}
                >
                  Download the SAMS Global brochure
                </Link>
              ) : null}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}
