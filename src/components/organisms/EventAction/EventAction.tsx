import { Button } from '@/components/atoms/Button'
import { FactList } from '@/components/molecules/FactList'
import { RegisterForm } from '@/components/organisms/RegisterForm'
import type { PublicEvent } from '@/lib/events/types'
import type { RegistrationActionState } from '@/lib/events/validate'
import { actionPanel, factsFor } from '@/lib/events/view'

import './EventAction.css'

export interface EventActionProps {
  event: PublicEvent
  source: string
  action: (
    prevState: RegistrationActionState,
    formData: FormData,
  ) => Promise<RegistrationActionState>
  className?: string
}

export function EventAction({ event, source, action, className }: EventActionProps) {
  const panel = actionPanel(event)
  if (panel.mode === 'none') {
    return null
  }

  const classes = ['c-event-action', className].filter(Boolean).join(' ')

  if (panel.mode === 'simple') {
    return (
      <section className={classes}>
        <div className="u-container">
          <div className="c-event-action__simple">
            <div className="c-event-action__simple-copy">
              <h2 className="c-event-action__heading">{panel.heading}</h2>
              <p className="c-event-action__text">{panel.text}</p>
            </div>
            {panel.href && panel.label ? (
              <Button
                className="c-event-action__btn"
                external={panel.external}
                href={panel.href}
                size="lg"
                variant="accent"
              >
                {panel.label}
                {panel.external ? (
                  <>
                    <span aria-hidden="true"> ↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </>
                ) : null}
              </Button>
            ) : null}
          </div>
        </div>
      </section>
    )
  }

  const facts = factsFor(event, true)
  const formHeading =
    event.kind === 'webinar' ? 'Register for the webinar' : 'Register for this event'
  const submitLabel = event.kind === 'webinar' ? 'Register for the webinar' : 'Register'

  return (
    <section className={classes}>
      <div className="u-container">
        <div className="c-event-action__split">
          <div className="c-event-action__info">
            <h2 className="c-event-action__heading">{formHeading}</h2>
            <FactList facts={facts} layout="list" />
            {event.speakers.length > 0 ? (
              <div className="c-event-action__speakers">
                <h3 className="c-event-action__speakers-title">Speakers</h3>
                <ul className="c-event-action__speakers-list">
                  {event.speakers.map((speaker, index) => {
                    const meta = [speaker.role, speaker.org].filter(Boolean).join(', ')
                    return (
                      <li key={`${speaker.name}-${index}`}>
                        <strong>{speaker.name}</strong>
                        {meta ? `, ${meta}` : ''}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ) : null}
          </div>
          <div className="c-event-action__form-col">
            <RegisterForm
              action={action}
              slug={event.slug}
              source={source}
              submitLabel={submitLabel}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
