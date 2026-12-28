import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { TextLink } from '@/components/atoms/TextLink'
import { PreviewPanel, type PreviewPanelLogo } from '@/components/molecules/PreviewPanel'
import { StatTiles } from '@/components/organisms/StatTiles'
import type { ProductBrochureLink } from '@/lib/product-brochure'
import type { ProductExample, ProductPageContent } from '@/lib/product-page'
import type { PreviewView } from '@/lib/previews/view'
import type { StatSetView } from '@/lib/statistics/set'

import './ProductHow.css'

export interface ProductHowProps {
  how: ProductPageContent['how']
  example: ProductExample | null
  demoHref: string
  demoLabel: string
  headingId?: string
  /** "{product} in numbers" (13-statistics, slot `product<Name>`); omitted when empty. */
  numbers?: StatSetView
  /** The product's own brochure; adds the in-practice text link (DP-5). */
  brochure?: ProductBrochureLink | null
  /** Static sample-data preview under the numbers (DP-4). */
  preview?: { view: PreviewView; logo: PreviewPanelLogo | null } | null
}

export function ProductHow({
  how,
  example,
  demoHref,
  demoLabel,
  headingId = 'how-title',
  numbers,
  brochure,
  preview,
}: ProductHowProps) {
  const isFlow = how.style === 'flow'
  const hasFlow = isFlow && how.flow.length > 0
  const hasSteps = !isFlow && how.steps.length > 0

  const hasNumbers = Boolean(numbers && numbers.count > 0)

  if (!hasFlow && !hasSteps && !example && !hasNumbers && !preview) {
    return null
  }

  const bodyClass = [
    'c-product-how__body',
    hasSteps && example && !preview ? 'c-product-how__body--split' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const exampleClass = [
    'c-product-how__example',
    isFlow && !preview ? 'c-product-how__example--half' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <section aria-labelledby={headingId} className="c-product-how">
      <div className="u-container">
        <div className="c-product-how__inner">
          <h2 className="c-product-how__heading" id={headingId}>
            {how.heading}
          </h2>

          {hasFlow ? (
            <ol aria-label={how.heading} className="c-product-how__flow">
              {how.flow.map((stage, idx) => {
                const isLast = idx === how.flow.length - 1
                const cardClass = [
                  'c-product-how__stage-card',
                  isLast ? 'c-product-how__stage-card--last' : '',
                ]
                  .filter(Boolean)
                  .join(' ')

                return (
                  <li className="c-product-how__stage" key={stage.id}>
                    <div aria-hidden="true" className="c-product-how__stage-rail">
                      <span className="c-product-how__stage-badge">{idx + 1}</span>
                      {!isLast ? <span className="c-product-how__stage-line" /> : null}
                    </div>
                    <div className={cardClass}>
                      <span className="c-product-how__stage-step">Step {idx + 1}</span>
                      <h3 className="c-product-how__stage-name">{stage.name}</h3>
                      <p className="c-product-how__stage-text">{stage.text}</p>
                    </div>
                    {!isLast ? (
                      <span aria-hidden="true" className="c-product-how__stage-connector">
                        <Icon name="arrow-right" size="md" />
                      </span>
                    ) : null}
                  </li>
                )
              })}
            </ol>
          ) : null}

          <div className="c-product-how__split">
            <div className="c-product-how__main">
              {hasSteps || example ? (
                <div className={bodyClass}>
                  {hasSteps ? (
                    <ol
                      className={
                        example
                          ? 'c-product-how__steps'
                          : 'c-product-how__steps c-product-how__steps--narrow'
                      }
                    >
                      {how.steps.map((step, idx) => (
                        <li className="c-product-how__step" key={step.id}>
                          <span aria-hidden="true" className="c-product-how__step-num">
                            {idx + 1}
                          </span>
                          <p className="c-product-how__step-text">{step.text}</p>
                        </li>
                      ))}
                    </ol>
                  ) : null}

                  {example ? (
                    <div
                      aria-label={example.heading ? undefined : 'In practice'}
                      aria-labelledby={example.heading ? 'example-title' : undefined}
                      className={exampleClass}
                      role="region"
                    >
                      <p className="c-product-how__example-kicker">In practice</p>
                      {example.heading ? (
                        <h3 className="c-product-how__example-heading" id="example-title">
                          {example.heading}
                        </h3>
                      ) : null}
                      {example.text ? (
                        <p className="c-product-how__example-text">{example.text}</p>
                      ) : null}
                      <div className="c-product-how__example-actions">
                        <Button
                          className="c-product-how__example-btn"
                          href={demoHref}
                          size="lg"
                          variant="primary"
                        >
                          {demoLabel}
                        </Button>
                        {brochure ? (
                          <TextLink className="c-product-how__example-link" href={brochure.href}>
                            {brochure.label}
                          </TextLink>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {numbers && hasNumbers ? (
                <StatTiles headingId="product-numbers-title" set={numbers} variant="panel" />
              ) : null}
            </div>

            {preview ? (
              <div className="c-product-how__preview">
                <PreviewPanel logo={preview.logo} showLink={false} view={preview.view} />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
