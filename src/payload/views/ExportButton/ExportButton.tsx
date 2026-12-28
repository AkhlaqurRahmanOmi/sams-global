import type { Payload, TypedUser } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'

import './ExportButton.css'

type Props = {
  payload: Payload
  user?: TypedUser
  /** API path segment, e.g. `registrations`. */
  collection: string
  permission: string
  eventPicker?: boolean
}

/**
 * "Export CSV" above a contact-data list (server component, admin only). A plain GET form, so the browser
 * downloads with the session cookie and no client JS. Hidden without the export permission; the endpoint
 * re-checks it on every request.
 */
export async function ExportButton({ payload, user, collection, permission, eventPicker }: Props) {
  if (!can(user as unknown as AccessUser, permission)) return null

  const events = eventPicker
    ? (
        await payload.find({
          collection: 'events',
          depth: 0,
          draft: true,
          limit: 200,
          overrideAccess: true,
          pagination: false,
          select: { title: true, startDate: true },
          sort: '-startDate',
        })
      ).docs
    : []

  return (
    <form className="export-csv" method="get" action={`/api/${collection}/export`}>
      {eventPicker && (
        <label className="export-csv__field">
          <span className="export-csv__label">Event</span>
          <select className="export-csv__select" name="event" defaultValue="">
            <option value="">All events</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {[e.startDate, e.title].filter(Boolean).join(' · ')}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="export-csv__field">
        <span className="export-csv__label">From</span>
        <input className="export-csv__select" type="date" name="from" />
      </label>
      <label className="export-csv__field">
        <span className="export-csv__label">To</span>
        <input className="export-csv__select" type="date" name="to" />
      </label>
      <button className="btn btn--style-secondary btn--size-small export-csv__button" type="submit">
        Export CSV
      </button>
    </form>
  )
}
