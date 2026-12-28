import { Button } from '@/components/atoms/Button'
import { CoverImage } from '@/components/atoms/CoverImage'
import { StatusPill } from '@/components/atoms/StatusPill'
import type { PublicBrochure } from '@/lib/brochures/groups'

import './BrochureCard.css'

export interface BrochureCardProps {
  brochure: PublicBrochure
  className?: string
}

export function BrochureCard({ brochure, className }: BrochureCardProps) {
  const productName = brochure.product?.name ?? 'SAMS Global'
  const classes = ['c-brochure-card', className].filter(Boolean).join(' ')

  return (
    <li className="c-brochure-card-item">
      <article className={classes}>
        <div className="c-brochure-card__media">
          <CoverImage cover={brochure.cover} productName={productName} size="card" />
        </div>
        <div className="c-brochure-card__body">
          <StatusPill tone="info">{productName}</StatusPill>
          <h3 className="c-brochure-card__title">{brochure.title}</h3>
          <p className="c-brochure-card__desc">{brochure.description}</p>
          <div className="c-brochure-card__action">
            <Button
              className="c-brochure-card__btn"
              href={`/brochures/${brochure.slug}/`}
              variant="primary"
            >
              Download brochure
              <span className="sr-only">: {brochure.title}</span>
            </Button>
          </div>
        </div>
      </article>
    </li>
  )
}
