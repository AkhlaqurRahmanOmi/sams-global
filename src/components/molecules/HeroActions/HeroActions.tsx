import { Button } from '@/components/atoms/Button'
import type { HeroButton } from '@/lib/hero'
import { isExternalHref } from '@/lib/links'

import './HeroActions.css'

export interface HeroActionsProps {
  primary: HeroButton | null
  secondary: HeroButton | null
  /** More outline buttons after the secondary one (spec 18: CRM "See pricing", "Start a free trial"). */
  extraButtons?: ReadonlyArray<HeroButton>
  className?: string
}

function renderButtonLabel(button: HeroButton) {
  if (!isExternalHref(button.href)) {
    return button.label
  }

  return (
    <>
      <span>{button.label}</span>
      <span aria-hidden="true">↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </>
  )
}

export function HeroActions({
  primary,
  secondary,
  extraButtons = [],
  className,
}: HeroActionsProps) {
  if (!primary && !secondary && extraButtons.length === 0) {
    return null
  }

  const classes = ['c-hero-actions', className].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      {primary ? (
        <Button href={primary.href} size="lg" variant="accent">
          {renderButtonLabel(primary)}
        </Button>
      ) : null}
      {secondary ? (
        <Button href={secondary.href} size="lg" variant="outline-inverse">
          {renderButtonLabel(secondary)}
        </Button>
      ) : null}
      {extraButtons.map((button) => (
        <Button href={button.href} key={button.href} size="lg" variant="outline-inverse">
          {renderButtonLabel(button)}
        </Button>
      ))}
    </div>
  )
}
