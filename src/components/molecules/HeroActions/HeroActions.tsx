import { Button } from '@/components/atoms/Button'
import type { HeroButton } from '@/lib/hero'
import { isExternalHref } from '@/lib/links'

import './HeroActions.css'

export interface HeroActionsProps {
  primary: HeroButton | null
  secondary: HeroButton | null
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

export function HeroActions({ primary, secondary, className }: HeroActionsProps) {
  if (!primary && !secondary) {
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
    </div>
  )
}
