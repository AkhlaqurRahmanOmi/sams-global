import { Gutter, SetStepNav } from '@payloadcms/ui'
import type { DocumentViewServerProps } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'
import { getViewAsContext } from '@/lib/admin/viewAsServer'
import { formatEmailFrom, isEmailSenderConfigured } from '@/lib/email/adapter'
import { bodyToMarkdown } from '@/lib/email/render'
import { defaultReminderOffsets, isReminderOffset } from '@/lib/email/schedule'

import { EventsEditClient, type RegistrationRow } from './EventsEditClient'
import type { EmailLogRow, EmailReminderRow } from './EventsEmailPanel'

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

function singleParam(v: unknown): string {
  if (Array.isArray(v)) return typeof v[0] === 'string' ? v[0] : ''
  return typeof v === 'string' ? v : ''
}

/**
 * Custom edit.root view for Events & Insights (server, spec 19 AD-8, Task B2).
 */
export async function EventsEditView({
  doc,
  hasPublishedDoc,
  initPageResult,
  searchParams,
  user,
}: DocumentViewServerProps) {
  const { req } = initPageResult
  const payload = req.payload
  const { effectiveUser, viewingAsRole } = await getViewAsContext(
    payload,
    (user ?? req?.user ?? null) as AccessUser | null,
    req?.headers ?? null,
  )

  const canEdit = can(effectiveUser, 'events.edit')
  const canPublish = can(effectiveUser, 'events.publish')
  const canViewRegs = can(effectiveUser, 'registrations.view')
  const canExportRegs = can(effectiveUser, 'registrations.export')
  const canEmailRegs = can(effectiveUser, 'registrations.email')

  const row = (doc ?? {}) as Record<string, unknown>
  const id = row.id != null ? String(row.id) : null
  const createType = singleParam(searchParams?.type) === 'article' ? 'article' : 'event'

  let registrations: RegistrationRow[] = []
  let emailLogs: EmailLogRow[] = []
  let emailReminders: EmailReminderRow[] = []
  if (id && canViewRegs) {
    const regRes = await payload
      .find({
        collection: 'registrations',
        where: { event: { equals: id } },
        sort: '-createdAt',
        pagination: false,
        depth: 0,
        overrideAccess: false,
        user: effectiveUser ?? undefined,
      })
      .catch(() => null)
    registrations = (regRes?.docs ?? []).map((r) => {
      const rr = r as unknown as Record<string, unknown>
      return {
        id: String(rr.id),
        name: str(rr.name),
        email: str(rr.email),
        organisation: str(rr.organisation),
        source: str(rr.source),
        createdAt: str(rr.createdAt),
      }
    })
  }
  if (id && canEmailRegs) {
    const [logsRes, remRes] = await Promise.all([
      payload
        .find({
          collection: 'email-log',
          where: { event: { equals: id } },
          sort: '-sentAt',
          limit: 100,
          depth: 0,
          overrideAccess: false,
          user: effectiveUser ?? undefined,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'email-reminders',
          where: { event: { equals: id } },
          sort: 'sendAt',
          limit: 200,
          depth: 0,
          overrideAccess: false,
          user: effectiveUser ?? undefined,
        })
        .catch(() => null),
    ])
    emailLogs = (logsRes?.docs ?? []).map((l) => {
      const ll = l as unknown as Record<string, unknown>
      return {
        id: String(ll.id),
        to: str(ll.to),
        subject: str(ll.subject),
        kind: str(ll.kind),
        registration: ll.registration != null ? String(ll.registration) : '',
        meetLink: str(ll.meetLink),
        status: (ll.status === 'sent' || ll.status === 'failed' ? ll.status : 'logged') as
          | 'logged'
          | 'sent'
          | 'failed',
        error: str(ll.error),
        sentAt: str(ll.sentAt),
      }
    })
    emailReminders = (remRes?.docs ?? []).map((rm) => {
      const rr = rm as unknown as Record<string, unknown>
      return {
        id: String(rr.id),
        offset: str(rr.offset),
        status: (rr.status === 'sent' || rr.status === 'claimed' || rr.status === 'failed'
          ? rr.status
          : 'pending') as 'pending' | 'claimed' | 'sent' | 'failed',
        sendAt: str(rr.sendAt),
      }
    })
  }

  const speakersRaw = Array.isArray(row.speakers) ? row.speakers : []
  const agendaRaw = Array.isArray(row.agenda) ? row.agenda : []
  const trackingRaw = Array.isArray(row.trackingLinks) ? row.trackingLinks : []
  const emailRaw =
    row.email && typeof row.email === 'object' ? (row.email as Record<string, unknown>) : {}
  const resolvedKind = (row.kind === 'webinar' || row.kind === 'attending' || row.kind === 'in-person'
    ? row.kind
    : 'in-person') as 'in-person' | 'attending' | 'webinar'
  const rawOffsets = Array.isArray(emailRaw.reminderOffsets)
    ? emailRaw.reminderOffsets.filter(isReminderOffset)
    : defaultReminderOffsets(resolvedKind)

  const initialDoc = {
    id,
    hasPublishedDoc: Boolean(hasPublishedDoc),
    status: (row._status === 'published' ? 'published' : 'draft') as 'published' | 'draft',
    updatedAt: str(row.updatedAt) || null,
    title: str(row.title),
    slug: str(row.slug),
    type: (row.type === 'article' ? 'article' : id ? 'event' : createType) as 'event' | 'article',
    kind: (row.kind === 'webinar' || row.kind === 'attending' || row.kind === 'in-person'
      ? row.kind
      : 'in-person') as 'in-person' | 'attending' | 'webinar',
    organiser: str(row.organiser),
    role: str(row.role),
    featured: Boolean(row.featured),
    featureLabel: str(row.featureLabel),
    archived: Boolean(row.archived),
    startDate: str(row.startDate),
    endDate: str(row.endDate),
    dateLabel: str(row.dateLabel),
    startTime: str(row.startTime),
    endTime: str(row.endTime),
    timeZone: str(row.timeZone, 'Europe/London'),
    location: str(row.location),
    meetLink: str(row.meetLink),
    email: {
      confirmationSubject: str(emailRaw.confirmationSubject),
      confirmationBody: bodyToMarkdown(emailRaw.confirmationBody),
      reminderOffsets: rawOffsets,
      reminderSubject: str(emailRaw.reminderSubject),
      reminderBody: str(emailRaw.reminderBody),
    },
    registration: (typeof row.registration === 'string' ? row.registration : 'form') as
      | 'form'
      | 'external'
      | 'interest'
      | 'invite'
      | 'none',
    registerUrl: str(row.registerUrl),
    summary: str(row.summary),
    about: str(row.about),
    recap: str(row.recap),
    details: str(row.details),
    externalUrl: str(row.externalUrl),
    recordingUrl: str(row.recordingUrl),
    articleUrl: str(row.articleUrl),
    slidesUrl: str(row.slidesUrl),
    speakers: speakersRaw.map((s) => {
      const sp = s as Record<string, unknown>
      return { name: str(sp.name), role: str(sp.role), org: str(sp.org) }
    }),
    agenda: agendaRaw.map((d) => {
      const day = d as Record<string, unknown>
      const sessions = Array.isArray(day.sessions) ? day.sessions : []
      return {
        heading: str(day.heading),
        sessions: sessions.map((xs) => {
          const sess = xs as Record<string, unknown>
          return {
            time: str(sess.time),
            title: str(sess.title),
            description: str(sess.description),
            speakers: Array.isArray(sess.speakers)
              ? sess.speakers.filter((n): n is string => typeof n === 'string')
              : [],
          }
        }),
      }
    }),
    trackingLinks: trackingRaw.map((t) => {
      const tl = t as Record<string, unknown>
      return { key: str(tl.key), label: str(tl.label) }
    }),
  }

  return (
    <Gutter className="c-adm-events">
      <SetStepNav
        nav={[
          { label: 'Events & Insights', url: '/admin/collections/events' },
          { label: initialDoc.title || (initialDoc.type === 'article' ? 'New article' : 'New event') },
        ]}
      />
      <EventsEditClient
        initialDoc={initialDoc}
        registrations={registrations}
        emailLogs={emailLogs}
        emailReminders={emailReminders}
        canEdit={canEdit}
        canPublish={canPublish}
        canViewRegs={canViewRegs}
        canExportRegs={canExportRegs}
        canEmailRegs={canEmailRegs}
        emailConfigured={isEmailSenderConfigured()}
        senderFrom={formatEmailFrom()}
        readOnlyViewAs={Boolean(viewingAsRole)}
      />
    </Gutter>
  )
}
