import type { ShellSiteSettings } from '@/lib/site-shell'

import './ContactAside.css'

export interface ContactAsideProps {
  nextHeading: string
  nextSteps: readonly string[]
  directHeading: string
  settings: Pick<
    ShellSiteSettings,
    'companyName' | 'addressLines' | 'email' | 'phone' | 'phoneHref'
  >
}

export function ContactAside({
  nextHeading,
  nextSteps,
  directHeading,
  settings,
}: ContactAsideProps) {
  const companyAddress = [settings.companyName, ...settings.addressLines].filter(Boolean).join(', ')

  return (
    <aside className="c-contact-aside">
      {nextSteps.length > 0 ? (
        <div className="c-contact-aside__card c-contact-aside__card--next">
          <h2 className="c-contact-aside__heading">{nextHeading}</h2>
          <ol className="c-contact-aside__list">
            {nextSteps.map((step, index) => (
              <li className="c-contact-aside__step" key={`${index}-${step}`}>
                {step}
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <div className="c-contact-aside__card c-contact-aside__card--direct">
        <h2 className="c-contact-aside__heading">{directHeading}</h2>
        {settings.email ? (
          <a className="c-contact-aside__link" href={`mailto:${settings.email}`}>
            {settings.email}
          </a>
        ) : null}
        {settings.phone && settings.phoneHref ? (
          <a className="c-contact-aside__link" href={settings.phoneHref}>
            {settings.phone}
          </a>
        ) : null}
        {companyAddress ? <p className="c-contact-aside__address">{companyAddress}</p> : null}
      </div>
    </aside>
  )
}
