import type { ProductPageContent } from '@/lib/product-page'

import './ProductStart.css'

export interface ProductStartProps {
  start: ProductPageContent['start']
  headingId?: string
}

export function ProductStart({ start, headingId = 'start-title' }: ProductStartProps) {
  if (start.steps.length === 0) {
    return null
  }

  return (
    <section aria-labelledby={headingId} className="c-product-start">
      <div className="u-container">
        <div className="c-product-start__inner">
          <h2 className="c-product-start__heading" id={headingId}>
            {start.heading}
          </h2>
          <ol className="c-product-start__steps">
            {start.steps.map((step, idx) => (
              <li className="c-product-start__step" key={step.id}>
                <span className="c-product-start__step-label">Step {idx + 1}</span>
                <h3 className="c-product-start__step-title">{step.title}</h3>
                <p className="c-product-start__step-text">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
