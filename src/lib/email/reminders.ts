import type { CollectionAfterChangeHook, Payload, PayloadRequest } from 'payload'

import {
  computeScheduledReminders,
  defaultReminderOffsets,
  isReminderOffset,
  type ReminderOffset,
} from './schedule'

export type ReminderEventDoc = {
  id: string | number
  _status?: string | null
  type?: string | null
  kind?: string | null
  registration?: string | null
  archived?: boolean | null
  startDate: string
  startTime?: string | null
  timeZone?: string | null
  email?: {
    reminderOffsets?: unknown
  } | null
}

function relationId(val: unknown): string {
  if (val && typeof val === 'object' && 'id' in val) {
    return String((val as { id: string | number }).id)
  }
  return String(val ?? '')
}

export function resolveEventOffsets(event: Pick<ReminderEventDoc, 'kind' | 'email'>): ReminderOffset[] {
  const configured = event.email?.reminderOffsets
  if (Array.isArray(configured)) {
    return configured.filter(isReminderOffset)
  }
  return defaultReminderOffsets(event.kind)
}

export function isSchedulableEvent(event: ReminderEventDoc | null | undefined): boolean {
  if (!event) return false
  if (event._status !== 'published') return false
  if (event.type !== 'event') return false
  if (event.archived) return false
  if (event.registration !== 'form') return false
  return Boolean(event.startDate)
}

/**
 * Schedules reminder rows for a single registration.
 * Strictly requires the event to be published (`_status === 'published'`) so draft events
 * never schedule outbound jobs (FR-EM-2).
 */
export async function scheduleRemindersForRegistration(params: {
  payload: Payload
  req?: PayloadRequest
  event: ReminderEventDoc
  registrationId: string | number
  now?: Date
}): Promise<number> {
  const { payload, req, event, registrationId, now = new Date() } = params
  if (!isSchedulableEvent(event)) return 0

  const offsets = resolveEventOffsets(event)
  const schedule = computeScheduledReminders(
    {
      startDate: event.startDate,
      startTime: event.startTime,
      timeZone: event.timeZone,
      offsets,
    },
    { now },
  )
  if (schedule.length === 0) return 0

  const existing = await payload.find({
    collection: 'email-reminders',
    depth: 0,
    limit: 50,
    overrideAccess: true,
    ...(req ? { req } : {}),
    where: {
      and: [
        { event: { equals: event.id } },
        { registration: { equals: registrationId } },
      ],
    },
  })

  const existingOffsets = new Set(
    (existing.docs as Array<{ offset?: string }>).map((d) => String(d.offset ?? '')),
  )

  let created = 0
  for (const item of schedule) {
    if (existingOffsets.has(item.offset)) continue
    await payload.create({
      collection: 'email-reminders',
      overrideAccess: true,
      ...(req ? { req } : {}),
      data: {
        event: String(event.id),
        registration: String(registrationId),
        offset: item.offset,
        sendAt: item.sendAt.toISOString(),
        status: 'pending',
      },
    })
    created += 1
  }
  return created
}

/**
 * Deletes `pending` reminders for a published event and rewrites future ones based on
 * the updated event schedule. Already `sent` (or `claimed`) rows are never touched (FR-EM-9).
 * Draft saves do nothing (FR-EM-2).
 */
export async function reschedulePendingRemindersForEvent(params: {
  payload: Payload
  req?: PayloadRequest
  event: ReminderEventDoc
  now?: Date
}): Promise<{ deletedPending: boolean; created: number }> {
  const { payload, req, event, now = new Date() } = params
  if (event._status !== 'published') {
    return { deletedPending: false, created: 0 }
  }

  await payload.delete({
    collection: 'email-reminders',
    overrideAccess: true,
    ...(req ? { req } : {}),
    where: {
      and: [
        { event: { equals: event.id } },
        { status: { equals: 'pending' } },
      ],
    },
  })

  if (!isSchedulableEvent(event)) {
    return { deletedPending: true, created: 0 }
  }

  const offsets = resolveEventOffsets(event)
  const schedule = computeScheduledReminders(
    {
      startDate: event.startDate,
      startTime: event.startTime,
      timeZone: event.timeZone,
      offsets,
    },
    { now },
  )
  if (schedule.length === 0) {
    return { deletedPending: true, created: 0 }
  }

  const [regsRes, nonPendingRes] = await Promise.all([
    payload.find({
      collection: 'registrations',
      depth: 0,
      limit: 2000,
      overrideAccess: true,
      ...(req ? { req } : {}),
      where: { event: { equals: event.id } },
    }),
    payload.find({
      collection: 'email-reminders',
      depth: 0,
      limit: 5000,
      overrideAccess: true,
      ...(req ? { req } : {}),
      where: {
        and: [
          { event: { equals: event.id } },
          { status: { in: ['sent', 'claimed'] } },
        ],
      },
    }),
  ])

  const deliveredKeys = new Set(
    (nonPendingRes.docs as Array<{ registration?: unknown; offset?: string }>).map(
      (r) => `${relationId(r.registration)}::${String(r.offset ?? '')}`,
    ),
  )

  let created = 0
  for (const reg of regsRes.docs as Array<{ id: string | number }>) {
    for (const item of schedule) {
      const key = `${String(reg.id)}::${item.offset}`
      if (deliveredKeys.has(key)) continue
      await payload.create({
        collection: 'email-reminders',
        overrideAccess: true,
        ...(req ? { req } : {}),
        data: {
          event: String(event.id),
          registration: String(reg.id),
          offset: item.offset,
          sendAt: item.sendAt.toISOString(),
          status: 'pending',
        },
      })
      created += 1
    }
  }

  return { deletedPending: true, created }
}

function offsetsKey(offsets: unknown): string {
  return Array.isArray(offsets) ? offsets.map(String).sort().join(',') : 'default'
}

export function scheduleRelevantChanged(
  doc: ReminderEventDoc,
  prev?: Partial<ReminderEventDoc> | null,
): boolean {
  if (!prev) return true
  if (prev._status !== 'published') return true
  return (
    doc.startDate !== prev.startDate ||
    (doc.startTime ?? '') !== (prev.startTime ?? '') ||
    (doc.timeZone ?? '') !== (prev.timeZone ?? '') ||
    (doc.kind ?? '') !== (prev.kind ?? '') ||
    (doc.registration ?? '') !== (prev.registration ?? '') ||
    Boolean(doc.archived) !== Boolean(prev.archived) ||
    offsetsKey(doc.email?.reminderOffsets) !== offsetsKey(prev.email?.reminderOffsets)
  )
}

/**
 * Payload `Events.afterChange` hook: reschedules pending reminders only when a
 * published event changes (never on draft saves).
 */
export const syncEventRemindersAfterChange: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  req,
}) => {
  if (req.context?.skipReminderSync) return doc
  const current = doc as ReminderEventDoc
  if (current._status !== 'published') return doc
  const prev = previousDoc as Partial<ReminderEventDoc> | undefined
  if (!scheduleRelevantChanged(current, prev)) return doc

  await reschedulePendingRemindersForEvent({
    payload: req.payload,
    req,
    event: current,
  })
  return doc
}
