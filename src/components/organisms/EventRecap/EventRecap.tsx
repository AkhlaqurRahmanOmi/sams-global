import { Button } from '@/components/atoms/Button'
import { AgendaDay } from '@/components/molecules/AgendaDay'
import { FactList } from '@/components/molecules/FactList'
import { YouTubeFacade } from '@/components/molecules/YouTubeFacade'
import { parseEventText } from '@/lib/events/text'
import type { PublicEvent } from '@/lib/events/types'
import { agendaFor, factsFor, recapLinksFor } from '@/lib/events/view'
import { youtubeId } from '@/lib/events/youtube'

import './EventRecap.css'

export interface EventRecapProps {
  event: PublicEvent
  className?: string
}

function renderBlocks(raw: string | null) {
  const blocks = parseEventText(raw)
  return blocks.map((block, index) => {
    if (block.kind === 'paragraph') {
      return (
        <p className="c-event-recap__para" key={`p-${index}`}>
          {block.text}
        </p>
      )
    }
    return (
      <div className="c-event-recap__list-block" key={`l-${index}`}>
        {block.intro ? <p className="c-event-recap__list-intro">{block.intro}</p> : null}
        <ul className="c-event-recap__list">
          {block.items.map((item, itemIdx) => (
            <li key={`li-${index}-${itemIdx}`}>{item}</li>
          ))}
        </ul>
      </div>
    )
  })
}

export function EventRecap({ event, className }: EventRecapProps) {
  const facts = factsFor(event, false)
  const videoId = youtubeId(event.recordingUrl)
  const recapLinks = recapLinksFor(event)
  const agenda = agendaFor(event)
  const hasDetails = event.kind === 'in-person' && Boolean(event.details)
  const hasMain = Boolean(event.about || event.recap || videoId || recapLinks.length > 0)
  const aboutHeading = /conference/i.test(event.featureLabel ?? '')
    ? 'About the conference'
    : 'About the event'

  const classes = ['c-event-recap', className].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <section className="c-event-recap__top">
        <div className="u-container">
          <div className="c-event-recap__layout">
            <aside aria-labelledby="ev-details" className="c-event-recap__aside">
              <h2 className="c-event-recap__aside-heading" id="ev-details">
                Event details
              </h2>
              <FactList facts={facts} layout="dl" />
            </aside>

            {hasMain ? (
              <div className="c-event-recap__main">
                {event.about ? (
                  <div className="c-event-recap__section">
                    <h2 className="c-event-recap__heading">{aboutHeading}</h2>
                    {renderBlocks(event.about)}
                  </div>
                ) : null}

                {videoId ? (
                  <div className="c-event-recap__section">
                    <h2 className="c-event-recap__heading">Watch the recording</h2>
                    <YouTubeFacade title={`Recording: ${event.title}`} videoId={videoId} />
                  </div>
                ) : null}

                {event.recap ? (
                  <div className="c-event-recap__section">
                    <h2 className="c-event-recap__heading">Event write-up</h2>
                    {renderBlocks(event.recap)}
                  </div>
                ) : null}

                {recapLinks.length > 0 ? (
                  <div className="c-event-recap__links">
                    {recapLinks.map((link) => (
                      <a
                        className="c-event-recap__link-pill"
                        href={link.href}
                        key={link.href}
                        rel="noopener"
                        target="_blank"
                      >
                        {link.label} <span aria-hidden="true">↗</span>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {hasDetails || agenda.length > 0 ? (
        <section className="c-event-recap__extra">
          <div className="u-container">
            <div className="c-event-recap__extra-inner">
              {hasDetails ? (
                <div className="c-event-recap__section">
                  <h2 className="c-event-recap__heading">Event details</h2>
                  {renderBlocks(event.details)}
                </div>
              ) : null}

              {agenda.length > 0 ? (
                <div className="c-event-recap__section">
                  <h2 className="c-event-recap__heading">Agenda</h2>
                  <div className="c-event-recap__agenda-grid">
                    {agenda.map((day, index) => (
                      <AgendaDay day={day} key={`${day.heading}-${index}`} />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      <section className="c-event-recap__footer-band">
        <div className="u-container">
          <div className="c-event-recap__footer-inner">
            <p className="c-event-recap__footer-text">
              See what else is coming up, or read write-ups from other events.
            </p>
            <Button href="/events-and-insights/" variant="primary">
              All events and insights
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
