import { Button } from '@/components/atoms/Button'
import { TextLink } from '@/components/atoms/TextLink'
import type { AudienceProgramme } from '@/lib/audience'

import './ProgrammeCallout.css'

export interface ProgrammeCalloutProps {
  programme: AudienceProgramme
  variant: 'strip' | 'card'
  headingId?: string
  className?: string
}

export function ProgrammeCallout({
  programme,
  variant,
  headingId = 'programme-callout-title',
  className,
}: ProgrammeCalloutProps) {
  const classes = ['c-programme-callout', `c-programme-callout--${variant}`, className]
    .filter(Boolean)
    .join(' ')

  return (
    <section aria-labelledby={headingId} className={classes} id="agent-maturity">
      <div className="u-container c-programme-callout__inner">
        <div className="c-programme-callout__panel">
          <div className="c-programme-callout__copy">
            {programme.eyebrow ? (
              <span className="c-programme-callout__eyebrow">{programme.eyebrow}</span>
            ) : null}
            <h2 className="c-programme-callout__heading" id={headingId}>
              {programme.heading}
            </h2>
            {programme.text ? (
              <p className="c-programme-callout__text">{programme.text}</p>
            ) : null}
          </div>

          {programme.actionLabel && programme.actionHref ? (
            variant === 'card' ? (
              <Button
                className="c-programme-callout__btn"
                href={programme.actionHref}
                size="lg"
                variant="accent"
              >
                {programme.actionLabel}
              </Button>
            ) : (
              <TextLink className="c-programme-callout__link" href={programme.actionHref}>
                {programme.actionLabel} <span aria-hidden="true">→</span>
              </TextLink>
            )
          ) : null}
        </div>
      </div>
    </section>
  )
}
