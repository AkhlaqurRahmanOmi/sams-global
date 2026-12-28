import type { ReactNode } from 'react'

import { Button } from '@/components/atoms/Button'
import { Eyebrow } from '@/components/atoms/Eyebrow'
import { TextLink } from '@/components/atoms/TextLink'

import './ErrorState.css'

export interface ErrorStateLink {
  label: string
  href: string
}

export interface ErrorStateSuggestion {
  title: string
  text: string
  href: string
  linkLabel: string
}

export interface ErrorStateProps {
  /** Status code shown large, e.g. "404". Decorative. */
  code: string
  eyebrow: string
  heading: string
  text: string
  /** First link is the primary (orange) button; the rest are outline. */
  links: ErrorStateLink[]
  /** Extra action shown first, e.g. the 500 page's "Try again" button. */
  action?: ReactNode
  suggestionsHeading?: string
  suggestions?: ErrorStateSuggestion[]
  /** Full-viewport layout for `global-error`, which has no header or footer. */
  standalone?: boolean
}

export function ErrorState({
  code,
  eyebrow,
  heading,
  text,
  links,
  action,
  suggestionsHeading,
  suggestions = [],
  standalone,
}: ErrorStateProps) {
  const classes = ['c-error-state', standalone ? 'c-error-state--standalone' : '']
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      <section aria-labelledby="error-state-title" className="c-error-state__band">
        <div className="c-error-state__in">
          <div className="c-error-state__copy">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 className="c-error-state__title" id="error-state-title">
              {heading}
            </h1>
            <p className="c-error-state__text">{text}</p>
            <div className="c-error-state__actions">
              {action}
              {links.map((link, index) => (
                <Button
                  href={link.href}
                  key={link.href}
                  variant={index === 0 && !action ? 'accent' : 'outline-inverse'}
                >
                  {link.label}
                </Button>
              ))}
            </div>
          </div>
          <p aria-hidden="true" className="c-error-state__code">
            {code}
          </p>
        </div>
      </section>

      {suggestions.length > 0 ? (
        <section aria-labelledby="error-state-suggestions" className="c-error-state__more">
          <div className="u-container">
            <h2 className="c-error-state__more-heading" id="error-state-suggestions">
              {suggestionsHeading ?? 'Popular pages'}
            </h2>
            <ul className="c-error-state__grid">
              {suggestions.map((item) => (
                <li className="c-error-state__card" key={item.href}>
                  <h3 className="c-error-state__card-title">{item.title}</h3>
                  <p className="c-error-state__card-text">{item.text}</p>
                  <TextLink className="c-error-state__card-link" href={item.href}>
                    {item.linkLabel} →
                  </TextLink>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </div>
  )
}
