import type { Payload, TaskConfig } from 'payload'

import { emailMetaHeaders } from '@/lib/email/adapter'
import { buildEventEmail, type EventForEmail } from '@/lib/email/render'

export type ClaimedReminder = {
  id: string | number
  event: string | number
  registration: string | number
  offset: string
  sendAt: string
}

export type ClaimDueRemindersFn = (
  payload: Payload,
  nowIso: string,
  limit?: number,
) => Promise<ClaimedReminder[]>

type PgPoolLike = {
  query?: (
    sql: string,
    params?: unknown[],
  ) => Promise<{ rows?: Array<Record<string, unknown>> }>
}

function relationId(value: unknown): string | number {
  if (value && typeof value === 'object' && 'id' in value) {
    return (value as { id: string | number }).id
  }
  return value as string | number
}

/**
 * Atomically claims due `pending` reminder rows in Postgres with a single
 * `UPDATE … WHERE id IN (SELECT … FOR UPDATE SKIP LOCKED) RETURNING` statement (FR-EM-10),
 * preventing duplicate sends across concurrent job runners. Falls back to conditional
 * compare-and-set updates when a Postgres pool is not attached (e.g. unit mocks).
 */
export async function defaultClaimDueReminders(
  payload: Payload,
  nowIso: string,
  limit = 50,
): Promise<ClaimedReminder[]> {
  const pool = (payload.db as { pool?: PgPoolLike } | undefined)?.pool
  if (typeof pool?.query === 'function') {
    const sql = `
      UPDATE "email_reminders"
      SET "status" = 'claimed',
          "claimed_at" = NOW(),
          "updated_at" = NOW()
      WHERE "id" IN (
        SELECT "id"
        FROM "email_reminders"
        WHERE "status" = 'pending'
          AND "send_at" <= $1
        ORDER BY "send_at" ASC
        FOR UPDATE SKIP LOCKED
        LIMIT $2
      )
      RETURNING "id", "event_id" AS "event", "registration_id" AS "registration", "offset", "send_at" AS "sendAt"
    `
    const result = await pool.query(sql, [nowIso, limit])
    return (result.rows ?? []).map((row) => ({
      id: row.id as string | number,
      event: row.event as string | number,
      registration: row.registration as string | number,
      offset: String(row.offset ?? ''),
      sendAt: String(row.sendAt ?? ''),
    }))
  }

  const found = await payload.find({
    collection: 'email-reminders',
    depth: 0,
    limit,
    sort: 'sendAt',
    overrideAccess: true,
    where: {
      and: [
        { status: { equals: 'pending' } },
        { sendAt: { less_than_equal: nowIso } },
      ],
    },
  })

  const claimed: ClaimedReminder[] = []
  for (const doc of found.docs) {
    const res = await payload.update({
      collection: 'email-reminders',
      overrideAccess: true,
      where: {
        and: [
          { id: { equals: doc.id } },
          { status: { equals: 'pending' } },
        ],
      },
      data: {
        status: 'claimed',
        claimedAt: nowIso,
      },
    })
    const won = res.docs?.[0]
    if (won && won.id !== undefined) {
      claimed.push({
        id: won.id,
        event: relationId(won.event ?? doc.event),
        registration: relationId(won.registration ?? doc.registration),
        offset: String(won.offset ?? doc.offset ?? ''),
        sendAt: String(won.sendAt ?? doc.sendAt ?? ''),
      })
    }
  }
  return claimed
}

export async function runSendDueReminders(params: {
  payload: Payload
  now?: Date
  limit?: number
  claimDueRows?: ClaimDueRemindersFn
}): Promise<{ claimed: number; sent: number; failed: number }> {
  const { payload, now = new Date(), limit = 50, claimDueRows = defaultClaimDueReminders } = params
  const nowIso = now.toISOString()

  const due = await claimDueRows(payload, nowIso, limit)
  let sent = 0
  let failed = 0

  for (const row of due) {
    try {
      const [eventDoc, regDoc] = await Promise.all([
        payload
          .findByID({
            collection: 'events',
            id: row.event,
            depth: 0,
            overrideAccess: true,
          })
          .catch(() => null),
        payload
          .findByID({
            collection: 'registrations',
            id: row.registration,
            depth: 0,
            overrideAccess: true,
          })
          .catch(() => null),
      ])

      const event = eventDoc as (EventForEmail & { _status?: string; archived?: boolean; type?: string }) | null
      const registration = regDoc as { id: string | number; name?: string; email?: string } | null

      if (
        !event ||
        event._status !== 'published' ||
        event.type !== 'event' ||
        event.archived ||
        !registration?.email
      ) {
        await payload.update({
          collection: 'email-reminders',
          id: row.id,
          overrideAccess: true,
          data: {
            status: 'failed',
            error: 'Event is not published or registration was removed.',
          },
        })
        failed += 1
        continue
      }

      const emailPayload = buildEventEmail({
        event,
        recipientName: registration.name ?? '',
        kind: 'reminder',
      })

      await payload.sendEmail({
        to: registration.email,
        subject: emailPayload.subject,
        text: emailPayload.text,
        html: emailPayload.html,
        attachments: [emailPayload.ics],
        headers: emailMetaHeaders({
          kind: 'reminder',
          eventId: String(event.id),
          registrationId: String(registration.id),
          meetLink: event.kind === 'webinar' ? (event.meetLink ?? undefined) : undefined,
        }),
      })

      await payload.update({
        collection: 'email-reminders',
        id: row.id,
        overrideAccess: true,
        data: {
          status: 'sent',
          sentAt: new Date().toISOString(),
        },
      })
      sent += 1
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      await payload.update({
        collection: 'email-reminders',
        id: row.id,
        overrideAccess: true,
        data: {
          status: 'failed',
          error: msg.slice(0, 1000),
        },
      })
      failed += 1
    }
  }

  return { claimed: due.length, sent, failed }
}

export const sendDueRemindersTask: TaskConfig<{
  input: Record<string, never>
  output: { claimed: number; sent: number; failed: number }
}> = {
  slug: 'sendDueReminders',
  schedule: [
    {
      cron: '* * * * *',
      queue: 'email',
    },
  ],
  outputSchema: [
    { name: 'claimed', type: 'number', required: true },
    { name: 'sent', type: 'number', required: true },
    { name: 'failed', type: 'number', required: true },
  ],
  handler: async ({ req }) => {
    const output = await runSendDueReminders({ payload: req.payload })
    return { output }
  },
}
