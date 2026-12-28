import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'

import './PlanCard.css'

export interface PlanCardProps {
  id: string
  name: string
  fit: string
  /** "£12.50", or a label such as "Tailored quote" for the custom card. */
  priceText: string
  /** "per user / month"; omitted on the custom card. */
  priceUnit?: string | null
  minText?: string | null
  points: string[]
  badge?: string | null
  tone?: 'default' | 'featured' | 'custom'
  button: { label: string; href: string; ariaLabel?: string }
}

/** One pricing plan (spec 18, CP-3; CrmPricing.dc.html:96–126). */
export function PlanCard({
  id,
  name,
  fit,
  priceText,
  priceUnit,
  minText,
  points,
  badge,
  tone = 'default',
  button,
}: PlanCardProps) {
  const headingId = `${id}-h`
  return (
    <article aria-labelledby={headingId} className={`c-plan-card c-plan-card--${tone}`}>
      {badge ? <span className="c-plan-card__badge">{badge}</span> : null}
      <div className="c-plan-card__head">
        <h3 className="c-plan-card__name" id={headingId}>
          {name}
        </h3>
        <p className="c-plan-card__fit">{fit}</p>
      </div>
      <div className="c-plan-card__pricing">
        <p className="c-plan-card__price">
          <b className="c-plan-card__amount">{priceText}</b>
          {priceUnit ? <span className="c-plan-card__unit">{priceUnit}</span> : null}
        </p>
        {minText ? <span className="c-plan-card__min">{minText}</span> : null}
      </div>
      {points.length ? (
        <ul aria-label={`${name} includes`} className="c-plan-card__points">
          {points.map((point) => (
            <li className="c-plan-card__point" key={point}>
              <Icon className="c-plan-card__check" name="check" size="md" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="c-plan-card__action">
        <Button
          ariaLabel={button.ariaLabel}
          fullWidth={tone === 'custom'}
          href={button.href}
          size="lg"
          variant={tone === 'default' ? 'outline' : 'accent'}
        >
          {button.label}
        </Button>
      </div>
    </article>
  )
}
