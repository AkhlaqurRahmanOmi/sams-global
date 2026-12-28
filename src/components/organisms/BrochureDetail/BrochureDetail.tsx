import { Button } from '@/components/atoms/Button'
import { CoverImage } from '@/components/atoms/CoverImage'
import { Breadcrumb } from '@/components/molecules/Breadcrumb'
import { ContentsList } from '@/components/molecules/ContentsList'
import { BrochureForm } from '@/components/organisms/BrochureForm'
import { brochureMetaLine, type PublicBrochure } from '@/lib/brochures/groups'
import type { BrochureActionState } from '@/lib/brochures/validate'
import type { BrochuresPageContent } from '@/lib/brochures-data'

import './BrochureDetail.css'

export interface BrochureDetailProps {
  brochure: PublicBrochure
  content: BrochuresPageContent
  action: (prevState: BrochureActionState, formData: FormData) => Promise<BrochureActionState>
  className?: string
}

export function BrochureDetail({ brochure, content, action, className }: BrochureDetailProps) {
  const productName = brochure.product?.name ?? 'SAMS Global'
  const audienceLabel = brochure.product
    ? brochure.product.audience === 'agencies'
      ? 'For agencies'
      : 'For institutions'
    : null
  const eyebrow = brochure.product ? `${productName} · ${audienceLabel}` : 'SAMS Global'
  const meta = brochureMetaLine(brochure)

  const contactHref = brochure.product
    ? `/contact/?type=brochure&product=${encodeURIComponent(brochure.product.slug)}`
    : '/contact/?type=brochure'

  const classes = ['c-brochure-detail', className].filter(Boolean).join(' ')

  return (
    <section aria-labelledby="bp-title" className={classes}>
      <div className="u-container">
        <Breadcrumb
          className="c-brochure-detail__crumb"
          items={[{ label: 'Brochures', href: '/brochures/' }, { label: brochure.title }]}
        />

        <div className="c-brochure-detail__grid">
          <div className="c-brochure-detail__main">
            <p className="c-brochure-detail__eyebrow">{eyebrow}</p>
            <h1 className="c-brochure-detail__title" id="bp-title">
              {brochure.title}
            </h1>
            <p className="c-brochure-detail__desc">{brochure.description}</p>

            <div className="c-brochure-detail__body-row">
              <div className="c-brochure-detail__cover">
                <CoverImage
                  cover={brochure.cover}
                  priority
                  productName={productName}
                  size="detail"
                />
              </div>
              <div className="c-brochure-detail__contents-col">
                <ContentsList items={brochure.contents} />
                <p className="c-brochure-detail__meta">{meta}</p>
              </div>
            </div>
          </div>

          <div className="c-brochure-detail__aside">
            {brochure.hasFile ? (
              <BrochureForm
                action={action}
                copy={content}
                productName={brochure.product?.name ?? null}
                productSlug={brochure.product?.slug ?? null}
                slug={brochure.slug}
              />
            ) : (
              <div className="c-brochure-detail__no-file">
                <p className="c-brochure-detail__no-file-meta">PDF to follow</p>
                <p className="c-brochure-detail__no-file-text">{content.noFileText}</p>
                <Button
                  className="c-brochure-detail__ask-btn"
                  href={contactHref}
                  size="lg"
                  variant="outline"
                >
                  Ask for the brochure
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
