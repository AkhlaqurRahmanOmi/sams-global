'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'

import {
  buildEventEmail,
  DEFAULT_CONFIRMATION_BODY,
  DEFAULT_CONFIRMATION_SUBJECT,
  DEFAULT_REMINDER_BODY,
  DEFAULT_REMINDER_SUBJECT,
} from '@/lib/email/render'
import {
  computeReminderSendAt,
  formatDateTimeInZone,
  offsetLabel,
  REMINDER_OFFSET_DEFS,
  type ReminderOffset,
  safeTimeZone,
} from '@/lib/email/schedule'

import { Button } from '../atoms/Button'
import { Pill, type PillTone } from '../atoms/Pill'
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog'
import { DataTable, type DataTableColumn, type DataTableRow } from '../molecules/DataTable'
import { EmptyState } from '../molecules/EmptyState'
import { FieldCard } from '../molecules/FieldCard'
import { RichTextBar } from '../molecules/RichTextBar'

export type EventEmailDraft = {
  confirmationSubject: string
  confirmationBody: string
  reminderOffsets: ReminderOffset[]
  reminderSubject: string
  reminderBody: string
}

export type EmailLogRow = {
  id: string
  to: string
  subject: string
  kind: string
  registration: string
  meetLink: string
  status: 'logged' | 'sent' | 'failed'
  error: string
  sentAt: string
}

export type EmailReminderRow = {
  id: string
  offset: string
  status: 'pending' | 'claimed' | 'sent' | 'failed'
  sendAt: string
}

export type EventsEmailPanelProps = {
  eventId: string | null
  title: string
  slug: string
  kind: 'in-person' | 'attending' | 'webinar'
  status: 'draft' | 'published'
  dateLabel: string
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  timeZone: string
  location: string
  meetLink: string
  email: EventEmailDraft
  onChangeEmail: (patch: Partial<EventEmailDraft>) => void
  registrations: readonly { id: string; name: string; email: string }[]
  emailLogs: readonly EmailLogRow[]
  emailReminders: readonly EmailReminderRow[]
  disabled: boolean
  canEmailRegs: boolean
  emailConfigured: boolean
  senderFrom: string
  onFlash: (msg: string) => void
  onError: (msg: string) => void
}

const LOG_COLUMNS: readonly DataTableColumn[] = [
  { key: 'when', label: 'When' },
  { key: 'kind', label: 'Email' },
  { key: 'to', label: 'To' },
  { key: 'meet', label: 'Joining link' },
  { key: 'status', label: 'Status' },
]

const KIND_LABELS: Record<string, string> = {
  confirmation: 'Confirmation',
  reminder: 'Reminder',
  'joining-link': 'Joining link',
  update: 'Update',
}

function statusPillTone(status: EmailLogRow['status']): PillTone {
  if (status === 'sent') return 'published'
  if (status === 'failed') return 'alert'
  return 'info'
}

export function EventsEmailPanel({
  eventId,
  title,
  slug,
  kind,
  status,
  dateLabel,
  startDate,
  endDate,
  startTime,
  endTime,
  timeZone,
  location,
  meetLink,
  email,
  onChangeEmail,
  registrations,
  emailLogs,
  emailReminders,
  disabled,
  canEmailRegs,
  emailConfigured,
  senderFrom,
  onFlash,
  onError,
}: EventsEmailPanelProps) {
  const router = useRouter()
  const confirmBodyRef = useRef<HTMLTextAreaElement>(null)
  const [previewKey, setPreviewKey] = useState<'confirmation' | ReminderOffset>('confirmation')
  const [updateSubject, setUpdateSubject] = useState('')
  const [updateMessage, setUpdateMessage] = useState('')
  const [confirmKind, setConfirmKind] = useState<'joining-link' | 'update' | null>(null)
  const [sending, setSending] = useState(false)

  const tz = safeTimeZone(timeZone)
  const validStartDate = /^\d{4}-\d{2}-\d{2}/.test(startDate) ? startDate : '2027-01-01'

  const toggleOffset = (offset: ReminderOffset) => {
    const has = email.reminderOffsets.includes(offset)
    const next = has
      ? email.reminderOffsets.filter((o) => o !== offset)
      : [...email.reminderOffsets, offset]
    onChangeEmail({ reminderOffsets: next })
    if (has && previewKey === offset) {
      setPreviewKey('confirmation')
    }
  }

  const computeOffsetTime = (offset: ReminderOffset): string => {
    try {
      const dt = computeReminderSendAt(
        { startDate: validStartDate, startTime, timeZone: tz },
        offset,
      )
      return formatDateTimeInZone(dt, tz)
    } catch {
      return ''
    }
  }

  const trimmedLink = meetLink.trim()
  const staleCount = (() => {
    if (kind !== 'webinar' || !trimmedLink) return 0
    const latestByReg = new Map<string, string>()
    for (const log of emailLogs) {
      if (!log.registration || latestByReg.has(log.registration)) continue
      if (log.meetLink.trim()) latestByReg.set(log.registration, log.meetLink.trim())
    }
    return registrations.filter((reg) => {
      const sent = latestByReg.get(reg.id)
      return Boolean(sent && sent !== trimmedLink)
    }).length
  })()

  const previewRender = buildEventEmail({
    event: {
      id: eventId ?? 'preview',
      slug: slug || 'event-preview',
      title: title || 'Untitled event',
      kind,
      dateLabel: dateLabel || validStartDate,
      startDate: validStartDate,
      endDate: endDate || validStartDate,
      startTime,
      endTime,
      timeZone: tz,
      location,
      meetLink,
      email: {
        confirmationSubject: email.confirmationSubject,
        confirmationBody: email.confirmationBody,
        reminderSubject: email.reminderSubject,
        reminderBody: email.reminderBody,
      },
    },
    recipientName: 'Alex Jones',
    kind: previewKey !== 'confirmation' ? 'reminder' : 'confirmation',
  })

  const runBatchEndpoint = async (action: 'joining-link' | 'update') => {
    if (!eventId) return
    setSending(true)
    onError('')
    try {
      const path =
        action === 'joining-link'
          ? `/api/events/${eventId}/send-joining-link`
          : `/api/events/${eventId}/send-update`
      const body =
        action === 'update'
          ? JSON.stringify({ subject: updateSubject.trim(), message: updateMessage.trim() })
          : JSON.stringify({})

      const res = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      })
      const json = (await res.json().catch(() => ({}))) as {
        sent?: number
        message?: string
        errors?: { message?: string }[]
      }
      if (!res.ok) {
        onError(json.errors?.[0]?.message ?? json.message ?? 'Could not send emails.')
        return
      }
      const count = Number(json.sent ?? 0)
      if (action === 'update') {
        setUpdateSubject('')
        setUpdateMessage('')
      }
      onFlash(
        action === 'joining-link'
          ? `Sent new joining link to ${count} ${count === 1 ? 'registrant' : 'registrants'}.`
          : `Sent update to ${count} ${count === 1 ? 'registrant' : 'registrants'}.`,
      )
      router.refresh()
    } finally {
      setSending(false)
    }
  }

  const logRows: DataTableRow[] = emailLogs.map((row) => ({
    key: row.id,
    cells: {
      when: row.sentAt
        ? new Date(row.sentAt).toLocaleString('en-GB', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          })
        : '—',
      kind: KIND_LABELS[row.kind] ?? row.kind,
      to: row.to,
      meet: row.meetLink || '—',
      status: <Pill tone={statusPillTone(row.status)}>{row.status}</Pill>,
    },
  }))

  const previewSendAt =
    previewKey === 'confirmation'
      ? ''
      : computeOffsetTime(previewKey)

  return (
    <div className="c-adm-events__email">
      <p className="c-adm-events__email-banner" role="status">
        {emailConfigured
          ? `Outbound sender active (${senderFrom}). Saving a draft never schedules reminders or sends emails.`
          : 'No sender configured yet (EMAIL_FROM / MAIL_* settings empty) — messages are written to the Send log instead of leaving the server. Saving a draft never schedules reminders or sends emails.'}
      </p>

      <div className="c-adm-events__email-grid">
        <div className="c-adm-events__email-col">
          <FieldCard
            title="Confirmation"
            description="Sent automatically when someone registers."
          >
            <div className="c-adm-events__field">
              <label className="c-adm-events__label" htmlFor="ev-em-c-subj">
                Subject
              </label>
              <input
                id="ev-em-c-subj"
                className="c-adm-events__input"
                placeholder={DEFAULT_CONFIRMATION_SUBJECT}
                value={email.confirmationSubject}
                disabled={disabled}
                onChange={(e) => onChangeEmail({ confirmationSubject: e.target.value })}
              />
            </div>
            <div className="c-adm-events__field">
              <label className="c-adm-events__label" htmlFor="ev-em-c-body">
                Message
              </label>
              <RichTextBar
                label="Confirmation message"
                value={email.confirmationBody}
                onChange={(next) => onChangeEmail({ confirmationBody: next })}
                textareaRef={confirmBodyRef}
                disabled={disabled}
              />
              <textarea
                id="ev-em-c-body"
                ref={confirmBodyRef}
                className="c-adm-events__textarea c-adm-events__rt-textarea"
                rows={4}
                placeholder={DEFAULT_CONFIRMATION_BODY}
                value={email.confirmationBody}
                disabled={disabled}
                onChange={(e) => onChangeEmail({ confirmationBody: e.target.value })}
              />
            </div>
          </FieldCard>

          <FieldCard
            title="Scheduled reminders"
            description={`Timed from the event's start in its own time zone (${tz}). Choose one or more.`}
          >
            <div className="c-adm-events__email-offsets">
              {REMINDER_OFFSET_DEFS.map((opt) => {
                const checked = email.reminderOffsets.includes(opt.value)
                const when = computeOffsetTime(opt.value)
                return (
                  <label key={opt.value} className="c-adm-events__email-offset-row">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggleOffset(opt.value)}
                    />
                    <span>
                      <strong>{opt.label}</strong>
                      {when ? <span className="c-adm-events__item-slug">{when}</span> : null}
                    </span>
                  </label>
                )
              })}
            </div>

            <div className="c-adm-events__field">
              <label className="c-adm-events__label" htmlFor="ev-em-r-subj">
                Reminder subject
              </label>
              <input
                id="ev-em-r-subj"
                className="c-adm-events__input"
                placeholder={DEFAULT_REMINDER_SUBJECT}
                value={email.reminderSubject}
                disabled={disabled}
                onChange={(e) => onChangeEmail({ reminderSubject: e.target.value })}
              />
            </div>
            <div className="c-adm-events__field">
              <label className="c-adm-events__label" htmlFor="ev-em-r-body">
                Reminder message
              </label>
              <textarea
                id="ev-em-r-body"
                className="c-adm-events__textarea"
                rows={3}
                placeholder={DEFAULT_REMINDER_BODY}
                value={email.reminderBody}
                disabled={disabled}
                onChange={(e) => onChangeEmail({ reminderBody: e.target.value })}
              />
            </div>
          </FieldCard>

          <p className="c-adm-events__help">
            Use {'{first_name}'} and {'{event}'} in the subject or message. Event details and a
            calendar invite (invite.ics) are added automatically.
          </p>
        </div>

        <div className="c-adm-events__email-col">
          <FieldCard title="Preview">
            <div
              className="c-adm-events__email-pv-tabs"
              role="group"
              aria-label="Choose an email to preview"
            >
              <button
                type="button"
                className={`c-adm-events__email-pv-tab${previewKey === 'confirmation' ? ' c-adm-events__email-pv-tab--active' : ''}`}
                aria-pressed={previewKey === 'confirmation'}
                onClick={() => setPreviewKey('confirmation')}
              >
                Confirmation
              </button>
              {email.reminderOffsets.map((offset) => (
                <button
                  key={offset}
                  type="button"
                  className={`c-adm-events__email-pv-tab${previewKey === offset ? ' c-adm-events__email-pv-tab--active' : ''}`}
                  aria-pressed={previewKey === offset}
                  onClick={() => setPreviewKey(offset)}
                >
                  Reminder · {offsetLabel(offset)}
                </button>
              ))}
            </div>

            <div className="c-adm-events__email-pv-box">
              <div className="c-adm-events__email-pv-head">
                <div>
                  <strong>From:</strong> {senderFrom}
                </div>
                <div>
                  <strong>To:</strong> Alex Jones &lt;alex.jones@university.ac.uk&gt;
                </div>
                <div>
                  <strong>Subject:</strong> {previewRender.subject}
                </div>
                {previewSendAt ? (
                  <div>
                    <strong>Sends:</strong> {previewSendAt}
                  </div>
                ) : null}
              </div>
              <pre className="c-adm-events__email-pv-body">{previewRender.text}</pre>
              <div className="c-adm-events__email-pv-ics">
                invite.ics · {startTime ? `TZID=${tz}` : 'VALUE=DATE (all-day)'}
              </div>
            </div>

            {kind === 'webinar' && !meetLink.trim() ? (
              <p className="c-adm-events__help">
                Add a Google Meet joining link under Details → When and where so webinar registrants
                receive it automatically.
              </p>
            ) : null}
          </FieldCard>
        </div>
      </div>

      {!eventId || status !== 'published' ? (
        <p className="c-adm-events__notice-box">
          This event is currently a draft. Reminders will be scheduled and attendee emails enabled
          once it is published.
        </p>
      ) : (
        <>
          <FieldCard title="Reminder schedule">
            {email.reminderOffsets.length === 0 ? (
              <p className="c-adm-events__help">No reminders chosen.</p>
            ) : (
              <ul className="c-adm-events__email-sched-list">
                {email.reminderOffsets.map((offset) => {
                  const matching = emailReminders.filter((r) => r.offset === offset)
                  const sentCount = matching.filter((r) => r.status === 'sent').length
                  const pendingCount = matching.filter((r) => r.status === 'pending').length
                  const when = computeOffsetTime(offset)
                  return (
                    <li key={offset} className="c-adm-events__email-sched-item">
                      <strong>{offsetLabel(offset)}</strong>
                      {when ? <span>· {when}</span> : null}
                      <span>
                        · {registrations.length}{' '}
                        {registrations.length === 1 ? 'registrant' : 'registrants'}
                      </span>
                      <Pill tone={sentCount > 0 ? 'published' : pendingCount > 0 ? 'info' : 'pending'}>
                        {sentCount > 0
                          ? `${sentCount} sent`
                          : pendingCount > 0
                            ? `${pendingCount} pending`
                            : 'Ready'}
                      </Pill>
                    </li>
                  )
                })}
              </ul>
            )}
          </FieldCard>

          {staleCount > 0 ? (
            <div className="c-adm-events__email-warn" role="status">
              <p>
                {staleCount} {staleCount === 1 ? 'person was' : 'people were'} sent an older
                joining link. Future emails use the new one.
              </p>
              {canEmailRegs ? (
                <Button
                  variant="primary"
                  disabled={sending}
                  onClick={() => setConfirmKind('joining-link')}
                >
                  Send the new joining link
                </Button>
              ) : null}
            </div>
          ) : null}

          <FieldCard title="Send a one-off update">
            {!canEmailRegs ? (
              <p className="c-adm-events__help">
                Emailing registrants needs its own permission, set by an administrator in Users &amp;
                access.
              </p>
            ) : (
              <>
                <div className="c-adm-events__field">
                  <label className="c-adm-events__label" htmlFor="ev-em-upd-subj">
                    Subject
                  </label>
                  <input
                    id="ev-em-upd-subj"
                    className="c-adm-events__input"
                    value={updateSubject}
                    disabled={sending}
                    onChange={(e) => setUpdateSubject(e.target.value)}
                  />
                </div>
                <div className="c-adm-events__field">
                  <label className="c-adm-events__label" htmlFor="ev-em-upd-msg">
                    Message
                  </label>
                  <textarea
                    id="ev-em-upd-msg"
                    className="c-adm-events__textarea"
                    rows={3}
                    value={updateMessage}
                    disabled={sending}
                    onChange={(e) => setUpdateMessage(e.target.value)}
                  />
                </div>
                <div>
                  <Button
                    variant="primary"
                    disabled={
                      sending ||
                      registrations.length === 0 ||
                      !updateSubject.trim() ||
                      !updateMessage.trim()
                    }
                    onClick={() => setConfirmKind('update')}
                  >
                    Send update to {registrations.length}{' '}
                    {registrations.length === 1 ? 'registrant' : 'registrants'}
                  </Button>
                </div>
              </>
            )}
          </FieldCard>

          <FieldCard title="Send log">
            {!canEmailRegs ? (
              <p className="c-adm-events__help">
                The Send log holds attendee email addresses and requires the registrations email
                permission.
              </p>
            ) : (
              <DataTable
                caption="Event email send log"
                columns={LOG_COLUMNS}
                rows={logRows}
                empty={
                  <EmptyState
                    title="Nothing sent yet"
                    text="Confirmation, reminder, and update emails sent for this event appear here."
                  />
                }
              />
            )}
          </FieldCard>
        </>
      )}

      <ConfirmDialog
        open={confirmKind === 'joining-link'}
        title={`Send the new joining link to ${staleCount} ${staleCount === 1 ? 'registrant' : 'registrants'}?`}
        text="Each recipient will receive the updated Google Meet link and a fresh calendar invite."
        confirmLabel={`Send to ${staleCount}`}
        onConfirm={async () => {
          setConfirmKind(null)
          await runBatchEndpoint('joining-link')
        }}
        onCancel={() => setConfirmKind(null)}
      />

      <ConfirmDialog
        open={confirmKind === 'update'}
        title={`Send this update to ${registrations.length} ${registrations.length === 1 ? 'registrant' : 'registrants'}?`}
        text="All registered attendees for this event will receive this email."
        confirmLabel={`Send to ${registrations.length}`}
        onConfirm={async () => {
          setConfirmKind(null)
          await runBatchEndpoint('update')
        }}
        onCancel={() => setConfirmKind(null)}
      />
    </div>
  )
}
