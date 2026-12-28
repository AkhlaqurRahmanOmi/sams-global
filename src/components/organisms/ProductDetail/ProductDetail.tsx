import { Icon } from '@/components/atoms/Icon'
import type { ProductPageContent } from '@/lib/product-page'

import './ProductDetail.css'

export interface ProductDetailProps {
  detail: ProductPageContent['detail']
  headingId?: string
  /** Product name for the adoption note; the note shows only when `independent` is set (DP-3). */
  productName?: string
  independent?: boolean
}

export function ProductDetail({
  detail,
  headingId = 'detail-title',
  productName,
  independent = false,
}: ProductDetailProps) {
  if (!detail.heading && !detail.intro && detail.points.length === 0) {
    return null
  }

  return (
    <section aria-labelledby={headingId} className="c-product-detail">
      <div className="u-container">
        <div className="c-product-detail__inner">
          <div className="c-product-detail__header">
            <h2 className="c-product-detail__heading" id={headingId}>
              {detail.heading}
            </h2>
            {detail.intro ? <p className="c-product-detail__intro">{detail.intro}</p> : null}
          </div>

          {detail.points.length > 0 ? (
            <ul className="c-product-detail__points">
              {detail.points.map((point) => (
                <li className="c-product-detail__point" key={point.id}>
                  <h3 className="c-product-detail__point-title">{point.title}</h3>
                  <p className="c-product-detail__point-text">{point.text}</p>
                </li>
              ))}
            </ul>
          ) : null}

          {independent && productName ? (
            <p className="c-product-detail__independence">
              <Icon className="c-product-detail__check" name="check-circle" size="md" />
              <span>{productName} can be adopted on its own, with no integration required.</span>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}
