import { Button } from '@/components/atoms/Button'
import { CoverImage } from '@/components/atoms/CoverImage'
import { StatusPill } from '@/components/atoms/StatusPill'
import { brochureMetaLine, type PublicBrochure } from '@/lib/brochures/groups'

import './FeaturedBrochure.css'

export interface FeaturedBrochureProps {
  brochure: PublicBrochure
  featuredLabel: string
  className?: string
}

export function FeaturedBrochure({ brochure, featuredLabel, className }: FeaturedBrochureProps) {
  const productName = brochure.product?.name ?? 'SAMS Global'
  const meta = brochureMetaLine(brochure)
  const classes = ['c-featured-brochure', className].filter(Boolean).join(' ')

  return (
    <section aria-labelledby="feat-title" className={classes}>
      <div className="u-container">
        <article className="c-featured-brochure__card">
          <div className="c-featured-brochure__media">
            <CoverImage cover={brochure.cover} priority productName={productName} size="featured" />
          </div>
          <div className="c-featured-brochure__body">
            <StatusPill tone="featured">{featuredLabel}</StatusPill>
            <h2 className="c-featured-brochure__title" id="feat-title">
              {brochure.title}
            </h2>
            <p className="c-featured-brochure__desc">{brochure.description}</p>
            <p className="c-featured-brochure__meta">{meta}</p>
            <div className="c-featured-brochure__action">
              <Button
                className="c-featured-brochure__btn"
                href={`/brochures/${brochure.slug}/`}
                size="lg"
                variant="primary"
              >
                Download brochure
                <span className="sr-only">: {brochure.title}</span>
              </Button>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
