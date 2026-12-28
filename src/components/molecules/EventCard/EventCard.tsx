import Link from 'next/link'

import { DateTile } from '@/components/atoms/DateTile'
import { StatusPill } from '@/components/atoms/StatusPill'
import { dateTile } from '@/lib/events/dates'
import type { PublicEvent } from '@/lib/events/types'
import { youtubeId } from '@/lib/events/youtube'

import './EventCard.css'

export interface EventCardProps {
  event: PublicEvent
  upcoming?: boolean
  showRecording?: boolean
  className?: string
}

export function EventCard({
  event,
  upcoming = false,
  showRecording = false,
  className,
}: EventCardProps) {
  const tile = dateTile(event.startDate, event.endDate, event.dateLabel)
  const hasRecording = showRecording && Boolean(youtubeId(event.recordingUrl))
  const classes = [
    'c-event-card',
    upcoming ? 'c-event-card--upcoming' : '',
    event.featured ? 'c-event-card--featured' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <li
      className={
        event.featured ? 'c-event-card-item c-event-card-item--featured' : 'c-event-card-item'
      }
    >
      <Link className={classes} href={`/events-and-insights/${event.slug}/`}>
        {event.featured && event.featureLabel ? (
          <StatusPill tone="featured">{event.featureLabel}</StatusPill>
        ) : null}
        <span className="c-event-card__head">
          <DateTile day={tile.day} label={tile.label} mon={tile.mon} upcoming={upcoming} />
          <span className="c-event-card__title-wrap">
            <StatusPill tone="info">{event.kindLabel}</StatusPill>
            <h3 className="c-event-card__title">{event.title}</h3>
          </span>
        </span>
        {event.location ? (
          <span className="c-event-card__location">
            <span aria-hidden="true">📍 </span>
            {event.location}
          </span>
        ) : null}
        {hasRecording ? (
          <StatusPill tone="recording">
            <span aria-hidden="true">▶</span> Recording available
          </StatusPill>
        ) : null}
        <p className="c-event-card__summary">{event.summary}</p>
        <span className="c-event-card__cta">
          View event <span aria-hidden="true">→</span>
        </span>
      </Link>
    </li>
  )
}
