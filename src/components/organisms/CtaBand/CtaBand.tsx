import { Button } from '@/components/atoms/Button'

import './CtaBand.css'

export interface CtaBandContact {
  email?: string | null
  phone?: string | null
  phoneHref?: string | null
}

export interface CtaBandProps {
  heading: string
  text?: string | null
  button: {
    label: string
    href: string
  }
  secondaryButton?: {
    label: string
    href: string
  } | null
  /** More outline buttons after the secondary one (spec 18, CL-1: CRM "See pricing", "Start a free trial"). */
  extraButtons?: ReadonlyArray<{ label: string; href: string }>
  variant?: 'brand' | 'light' | 'teal'
  /** Adds top space, for a band that follows a tinted section (spec 18 pricing page). */
  spaced?: boolean
  contact?: CtaBandContact | null
  id?: string
  headingId?: string
  className?: string
}

export function CtaBand({
  heading,
  text,
  button,
  secondaryButton,
  extraButtons = [],
  variant = 'brand',
  spaced = false,
  contact,
  id,
  headingId = 'cta-band-title',
  className,
}: CtaBandProps) {
  const classes = [
    'c-cta-band',
    variant === 'light' ? 'c-cta-band--light' : '',
    variant === 'teal' ? 'c-cta-band--teal' : '',
    spaced ? 'c-cta-band--spaced' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const hasContact = Boolean(contact && (contact.email || (contact.phone && contact.phoneHref)))

  return (
    <section aria-labelledby={headingId} className={classes} id={id}>
      <div className="u-container">
        <div className="c-cta-band__panel">
          <div className="c-cta-band__copy">
            <h2 className="c-cta-band__heading" id={headingId}>
              {heading}
            </h2>
            {text ? <p className="c-cta-band__text">{text}</p> : null}
          </div>
          {hasContact && contact ? (
            <div className="c-cta-band__actions">
              <Button className="c-cta-band__btn" href={button.href} size="lg" variant="accent">
                {button.label}
              </Button>
              <p className="c-cta-band__contact">
                Or contact us:{' '}
                {contact.email ? (
                  <a className="c-cta-band__contact-link" href={`mailto:${contact.email}`}>
                    {contact.email}
                  </a>
                ) : null}
                {contact.email && contact.phone && contact.phoneHref ? ' · ' : null}
                {contact.phone && contact.phoneHref ? (
                  <a className="c-cta-band__contact-link" href={contact.phoneHref}>
                    {contact.phone}
                  </a>
                ) : null}
              </p>
            </div>
          ) : secondaryButton || extraButtons.length ? (
            <div className="c-cta-band__buttons">
              <Button className="c-cta-band__btn" href={button.href} size="lg" variant="accent">
                {button.label}
              </Button>
              {[...(secondaryButton ? [secondaryButton] : []), ...extraButtons].map((item) => (
                <Button
                  className="c-cta-band__btn"
                  href={item.href}
                  key={item.href}
                  size="lg"
                  variant={variant === 'light' ? 'outline' : 'outline-inverse'}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          ) : (
            <Button className="c-cta-band__btn" href={button.href} size="lg" variant="accent">
              {button.label}
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
