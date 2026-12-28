import { APIError, type Endpoint, type PayloadRequest } from 'payload'

import { requirePermission } from '@/lib/access/require'
import { emailMetaHeaders } from '@/lib/email/adapter'
import { buildEventEmail, type EventForEmail } from '@/lib/email/render'

import { writeAudit } from '../hooks/audit'

type EventRecord = EventForEmail & {
  _status?: string | null
  type?: string | null
  archived?: boolean | null
}

type RegistrationRecord = {
  id: string | number
  name?: string | null
  email?: string | null
}

type LogRecord = {
  id: string | number
  registration?: string | number | { id: string | number } | null
  meetLink?: string | null
  sentAt?: string | null
  createdAt?: string | null
}

function relationId(value: unknown): string {
  if (value && typeof value === 'object' && 'id' in value) {
    return String((value as { id: string | number }).id)
  }
  return String(value ?? '')
}

async function readJsonBody(req: PayloadRequest): Promise<Record<string, unknown>> {
  try {
    const parsed = await req.json?.()
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

async function loadPublishedEvent(req: PayloadRequest, id: string): Promise<EventRecord> {
  if (!id) throw new APIError('Event ID is required.', 400)
  const doc = (await req.payload
    .findByID({
      collection: 'events',
      id,
      depth: 0,
      overrideAccess: true,
      req,
    })
    .catch(() => null)) as EventRecord | null

  if (!doc) throw new APIError('Event not found.', 404)
  if (doc.type !== 'event') {
    throw new APIError('Only events can email registered attendees.', 400)
  }
  if (doc._status !== 'published') {
    throw new APIError('Publish the event before sending attendee emails.', 400)
  }
  return doc
}

/** Finds registration IDs whose most recent logged/sent joining link differs from `currentLink`. */
export function findStaleRegistrationIds(
  logs: readonly LogRecord[],
  registrations: readonly RegistrationRecord[],
  currentLink: string,
): Set<string> {
  const latestLinkByReg = new Map<string, string>()
  const sorted = [...logs].sort((a, b) =>
    String(b.sentAt ?? b.createdAt ?? '').localeCompare(String(a.sentAt ?? a.createdAt ?? '')),
  )
  for (const log of sorted) {
    const regId = relationId(log.registration)
    if (!regId || latestLinkByReg.has(regId)) continue
    if (typeof log.meetLink === 'string' && log.meetLink.trim()) {
      latestLinkByReg.set(regId, log.meetLink.trim())
    }
  }

  const stale = new Set<string>()
  for (const reg of registrations) {
    const sent = latestLinkByReg.get(String(reg.id))
    if (sent && sent !== currentLink.trim()) {
      stale.add(String(reg.id))
    }
  }
  return stale
}

export async function sendJoiningLinkHandler(req: PayloadRequest): Promise<Response> {
  await requirePermission('registrations.email', req)
  const eventId = String(req.routeParams?.id ?? '')
  const event = await loadPublishedEvent(req, eventId)

  const currentLink = event.meetLink?.trim() ?? ''
  if (event.kind !== 'webinar' || !currentLink) {
    throw new APIError('Add a webinar Google Meet joining link before sending it.', 400)
  }

  const body = await readJsonBody(req)
  const includeAll = body.mode === 'all'

  const [regsRes, logsRes] = await Promise.all([
    req.payload.find({
      collection: 'registrations',
      depth: 0,
      limit: 2000,
      overrideAccess: true,
      req,
      where: { event: { equals: event.id } },
    }),
    req.payload.find({
      collection: 'email-log',
      depth: 0,
      limit: 5000,
      sort: '-sentAt',
      overrideAccess: true,
      req,
      where: { event: { equals: event.id } },
    }),
  ])

  const registrations = (regsRes.docs as RegistrationRecord[]).filter((r) => Boolean(r.email))
  const staleIds = findStaleRegistrationIds(logsRes.docs as LogRecord[], registrations, currentLink)
  const targets = includeAll
    ? registrations
    : staleIds.size > 0
      ? registrations.filter((r) => staleIds.has(String(r.id)))
      : registrations

  let sent = 0
  for (const reg of targets) {
    const mail = buildEventEmail({
      event,
      recipientName: reg.name ?? '',
      kind: 'joining-link',
    })
    await req.payload.sendEmail({
      to: reg.email!,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      attachments: [mail.ics],
      headers: emailMetaHeaders({
        kind: 'joining-link',
        eventId: String(event.id),
        registrationId: String(reg.id),
        meetLink: currentLink,
      }),
    })
    sent += 1
  }

  await writeAudit(req, {
    action: 'email.send',
    entityType: 'events',
    entityId: event.id,
    entityLabel: event.title,
    detail: `joining-link to ${sent} registrant(s)`,
  })

  return Response.json({
    sent,
    recipients: targets.length,
    totalRegistrations: registrations.length,
  })
}

export async function sendOneOffUpdateHandler(req: PayloadRequest): Promise<Response> {
  await requirePermission('registrations.email', req)
  const eventId = String(req.routeParams?.id ?? '')
  const event = await loadPublishedEvent(req, eventId)

  const body = await readJsonBody(req)
  const subject = typeof body.subject === 'string' ? body.subject.trim() : ''
  const message = typeof body.message === 'string' ? body.message.trim() : ''
  if (!subject || !message) {
    throw new APIError('Enter both a subject and message for the update.', 400)
  }

  const regsRes = await req.payload.find({
    collection: 'registrations',
    depth: 0,
    limit: 2000,
    overrideAccess: true,
    req,
    where: { event: { equals: event.id } },
  })
  const registrations = (regsRes.docs as RegistrationRecord[]).filter((r) => Boolean(r.email))

  let sent = 0
  for (const reg of registrations) {
    const mail = buildEventEmail({
      event,
      recipientName: reg.name ?? '',
      kind: 'update',
      subjectOverride: subject,
      bodyOverride: message,
    })
    await req.payload.sendEmail({
      to: reg.email!,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      attachments: [mail.ics],
      headers: emailMetaHeaders({
        kind: 'update',
        eventId: String(event.id),
        registrationId: String(reg.id),
        meetLink: event.kind === 'webinar' ? (event.meetLink ?? undefined) : undefined,
      }),
    })
    sent += 1
  }

  await writeAudit(req, {
    action: 'email.send',
    entityType: 'events',
    entityId: event.id,
    entityLabel: event.title,
    detail: `one-off update "${subject.slice(0, 80)}" to ${sent} registrant(s)`,
  })

  return Response.json({
    sent,
    recipients: registrations.length,
    totalRegistrations: registrations.length,
  })
}

export const eventEmailEndpoints: Endpoint[] = [
  {
    path: '/:id/send-joining-link',
    method: 'post',
    handler: sendJoiningLinkHandler,
  },
  {
    path: '/:id/send-update',
    method: 'post',
    handler: sendOneOffUpdateHandler,
  },
]
