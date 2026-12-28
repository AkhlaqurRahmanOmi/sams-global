import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { TextLink } from '@/components/atoms/TextLink'

import './TrialAside.css'

export interface TrialAsideProps {
  /** "Micro from £12.50", one per plan, from the pricing global (CT-3). */
  planPrices: string[]
  pricingHref: string
  helpHref: string
  demoHref: string
  phone?: string | null
  phoneHref?: string | null
  email?: string | null
}

const INCLUDED = [
  'The full SAMS CRM for 14 days',
  'Leads, applications and offer letters',
  'Student and sub-agent portals',
  'Reports, tasks and reminders',
  'No payment details needed',
]

function joinOr(items: string[]): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} or ${items[items.length - 1]}`
}

/** Trial page sidebar (spec 18, CT-3; CrmTrial.dc.html:121–144). */
export function TrialAside({
  planPrices,
  pricingHref,
  helpHref,
  demoHref,
  phone,
  phoneHref,
  email,
}: TrialAsideProps) {
  return (
    <aside aria-label="About the trial" className="c-trial-aside">
      <div className="c-trial-aside__card">
        <h2 className="c-trial-aside__heading">What’s included</h2>
        <ul className="c-trial-aside__list">
          {INCLUDED.map((item) => (
            <li className="c-trial-aside__item" key={item}>
              <Icon className="c-trial-aside__check" name="check" size="md" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
      {planPrices.length ? (
        <div className="c-trial-aside__card c-trial-aside__card--muted">
          <h2 className="c-trial-aside__heading">After 14 days</h2>
          <p className="c-trial-aside__text">
            Choose a plan to keep your data and carry on: {joinOr(planPrices)} per user a month,
            billed annually.
          </p>
          <TextLink className="c-trial-aside__link" href={pricingHref}>
            Compare plans
          </TextLink>
        </div>
      ) : null}
      <div className="c-trial-aside__card c-trial-aside__card--help">
        <h2 className="c-trial-aside__heading">Need help setting up your free trial?</h2>
        <p className="c-trial-aside__text">
          We offer support and guidance at every step, from registering to completing your business
          profile. Get in touch and we’ll help you get set up.
        </p>
        <div>
          <Button href={helpHref} variant="accent">
            Get in touch
          </Button>
        </div>
        {(phone && phoneHref) || email ? (
          <p className="c-trial-aside__contact">
            Or{' '}
            {phone && phoneHref ? (
              <>
                call{' '}
                <a className="c-trial-aside__contact-link" href={phoneHref}>
                  {phone}
                </a>
              </>
            ) : null}
            {phone && phoneHref && email ? ' or ' : null}
            {email ? (
              <>
                email{' '}
                <a className="c-trial-aside__contact-link" href={`mailto:${email}`}>
                  {email}
                </a>
              </>
            ) : null}
          </p>
        ) : null}
      </div>
      <div className="c-trial-aside__card">
        <h2 className="c-trial-aside__heading">Prefer a guided tour?</h2>
        <p className="c-trial-aside__text">We’ll show your team SAMS CRM using your own process.</p>
        <TextLink className="c-trial-aside__link" href={demoHref}>
          Book a demo
        </TextLink>
      </div>
    </aside>
  )
}
