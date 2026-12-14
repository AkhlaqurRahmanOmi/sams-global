import type { ProductPageContent } from '@/lib/product-page'

import './ProductDetail.css'

export interface ProductDetailProps {
  detail: ProductPageContent['detail']
  headingId?: string
}

export function ProductDetail({ detail, headingId = 'detail-title' }: ProductDetailProps) {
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
        </div>
      </div>
    </section>
  )
}
