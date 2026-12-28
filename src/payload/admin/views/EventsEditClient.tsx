'use client'
// Client: Events & Insights custom editor matching Admin-Events.dc.html (Details, Registrations, Tracking links).

import { Link } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { type ClipboardEvent, useRef, useState } from 'react'

import { defaultReminderOffsets } from '@/lib/email/schedule'
import { dateTile } from '@/lib/events/dates'
import { parseEventText } from '@/lib/events/text'
import { EVENT_KIND_LABELS } from '@/lib/events/view'
import { convertPastedHtml, convertPastedPlainText, markdownToLexical } from '@/lib/richtext/paste'
import { validateHref } from '@/payload/fields/href'

import { Button } from '../atoms/Button'
import { Pill, type PillTone } from '../atoms/Pill'
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog'
import { DataTable, type DataTableColumn, type DataTableRow } from '../molecules/DataTable'
import { EmptyState } from '../molecules/EmptyState'
import { FieldCard } from '../molecules/FieldCard'
import { StatusBar } from '../molecules/StatusBar'
import { Tabs, type TabItem } from '../molecules/Tabs'
import {
  type EmailLogRow,
  type EmailReminderRow,
  type EventEmailDraft,
  EventsEmailPanel,
} from './EventsEmailPanel'

export type SpeakerDraft = { name: string; role: string; org: string }
export type SessionDraft = {
  time: string
  title: string
  description: string
  speakers: string[]
}
export type AgendaDayDraft = { heading: string; sessions: SessionDraft[] }
export type TrackingLinkDraft = { key: string; label: string }

export type EventEditorDoc = {
  id: string | null
  hasPublishedDoc: boolean
  status: 'published' | 'draft'
  updatedAt: string | null
  title: string
  slug: string
  type: 'event' | 'article'
  kind: 'in-person' | 'attending' | 'webinar'
  organiser: string
  role: string
  featured: boolean
  featureLabel: string
  archived: boolean
  startDate: string
  endDate: string
  dateLabel: string
  startTime: string
  endTime: string
  timeZone: string
  location: string
  meetLink: string
  email: EventEmailDraft
  registration: 'form' | 'external' | 'interest' | 'invite' | 'none'
  registerUrl: string
  summary: string
  about: string
  recap: string
  details: string
  externalUrl: string
  recordingUrl: string
  articleUrl: string
  slidesUrl: string
  speakers: SpeakerDraft[]
  agenda: AgendaDayDraft[]
  trackingLinks: TrackingLinkDraft[]
}

export type RegistrationRow = {
  id: string
  name: string
  email: string
  organisation: string
  source: string
  createdAt: string
}

export type EventsEditClientProps = {
  initialDoc: EventEditorDoc
  registrations: readonly RegistrationRow[]
  emailLogs: readonly EmailLogRow[]
  emailReminders: readonly EmailReminderRow[]
  canEdit: boolean
  canPublish: boolean
  canViewRegs: boolean
  canExportRegs: boolean
  canEmailRegs: boolean
  emailConfigured: boolean
  senderFrom: string
  readOnlyViewAs: boolean
}

const REG_COLUMNS: readonly DataTableColumn[] = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Work email' },
  { key: 'org', label: 'Organisation' },
  { key: 'date', label: 'Registered' },
  { key: 'source', label: 'Source' },
]

const TRACK_COLUMNS: readonly DataTableColumn[] = [
  { key: 'link', label: 'Link' },
  { key: 'count', label: 'Registrations' },
  { key: 'actions', label: 'Actions', align: 'right', srOnly: true },
]

const KINDS: readonly {
  key: EventEditorDoc['kind']
  label: string
  help: string
}[] = [
  { key: 'webinar', label: 'SAMS webinar', help: 'Online session with registration' },
  { key: 'attending', label: 'Event we’re attending', help: 'Conference or external fair' },
  { key: 'in-person', label: 'SAMS in-person event', help: 'Our own hosted event or conference' },
]

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function moveItem<T>(list: readonly T[], index: number, dir: -1 | 1): T[] {
  const next = [...list]
  const target = index + dir
  if (target < 0 || target >= next.length) return next
  ;[next[index], next[target]] = [next[target], next[index]]
  return next
}

export function EventsEditClient({
  initialDoc,
  registrations,
  emailLogs,
  emailReminders,
  canEdit,
  canPublish,
  canViewRegs,
  canExportRegs,
  canEmailRegs,
  emailConfigured,
  senderFrom,
  readOnlyViewAs,
}: EventsEditClientProps) {
  const router = useRouter()
  const [doc, setDoc] = useState<EventEditorDoc>(initialDoc)
  const [tab, setTab] = useState<'details' | 'registrations' | 'links' | 'emails'>('details')
  const [customSlug, setCustomSlug] = useState(Boolean(initialDoc.slug))
  const [showPreview, setShowPreview] = useState(true)
  const [saving, setSaving] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmMode, setConfirmMode] = useState<'publish' | 'unpublish' | 'archive' | null>(null)
  const [regSearch, setRegSearch] = useState('')
  const [newTrackLabel, setNewTrackLabel] = useState('')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [customReminders, setCustomReminders] = useState(Boolean(initialDoc.id))
  const detailsRef = useRef<HTMLTextAreaElement>(null)

  const disabled = !canEdit || readOnlyViewAs || saving
  const isEvent = doc.type === 'event'
  const slugLocked = doc.hasPublishedDoc

  const statusTone: PillTone = doc.archived
    ? 'archived'
    : doc.status === 'published'
      ? 'published'
      : 'draft'
  const statusLabel = doc.archived
    ? 'Archived'
    : doc.status === 'published'
      ? 'Published'
      : 'Draft'

  const setField = <K extends keyof EventEditorDoc>(key: K, value: EventEditorDoc[K]) => {
    setDoc((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'title' && !customSlug && !slugLocked) {
        next.slug = slugify(String(value))
      }
      if (key === 'kind' && !customReminders && !prev.id) {
        next.email = {
          ...prev.email,
          reminderOffsets: defaultReminderOffsets(String(value)),
        }
      }
      return next
    })
  }

  const persist = async (
    mode: 'draft' | 'publish' | 'unpublish',
    overrides: Partial<EventEditorDoc> = {},
  ) => {
    setError(null)
    setFlash(null)
    setSaving(true)
    const nextDoc = { ...doc, ...overrides }
    const targetStatus: 'draft' | 'published' = mode === 'publish' ? 'published' : 'draft'
    try {
      const isNew = !nextDoc.id
      const base = isNew ? '/api/events' : `/api/events/${nextDoc.id}`
      const url = mode === 'draft' && !isNew ? `${base}?draft=true` : base
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: nextDoc.title,
          slug: nextDoc.slug,
          type: nextDoc.type,
          kind: nextDoc.type === 'event' ? nextDoc.kind : undefined,
          organiser: nextDoc.organiser || undefined,
          role: nextDoc.role || undefined,
          featured: nextDoc.featured,
          featureLabel: nextDoc.featureLabel || undefined,
          archived: nextDoc.archived,
          startDate: nextDoc.startDate,
          endDate: nextDoc.endDate || nextDoc.startDate,
          dateLabel: nextDoc.dateLabel,
          startTime: nextDoc.startTime || undefined,
          endTime: nextDoc.endTime || undefined,
          timeZone: nextDoc.timeZone || 'Europe/London',
          location: nextDoc.location || undefined,
          meetLink: nextDoc.type === 'event' && nextDoc.kind === 'webinar' ? nextDoc.meetLink || undefined : undefined,
          email:
            nextDoc.type === 'event'
              ? {
                  confirmationSubject: nextDoc.email.confirmationSubject || undefined,
                  confirmationBody: nextDoc.email.confirmationBody.trim()
                    ? markdownToLexical(nextDoc.email.confirmationBody)
                    : null,
                  reminderOffsets: nextDoc.email.reminderOffsets,
                  reminderSubject: nextDoc.email.reminderSubject || undefined,
                  reminderBody: nextDoc.email.reminderBody || undefined,
                }
              : undefined,
          registration: nextDoc.type === 'event' ? nextDoc.registration : 'none',
          registerUrl: nextDoc.registerUrl || undefined,
          summary: nextDoc.summary,
          about: nextDoc.about || undefined,
          recap: nextDoc.recap || undefined,
          details: nextDoc.details || undefined,
          externalUrl: nextDoc.externalUrl || undefined,
          recordingUrl: nextDoc.recordingUrl || undefined,
          articleUrl: nextDoc.articleUrl || undefined,
          slidesUrl: nextDoc.slidesUrl || undefined,
          speakers: nextDoc.speakers,
          agenda: nextDoc.agenda,
          trackingLinks: nextDoc.trackingLinks,
          _status: targetStatus,
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        doc?: { id?: string; _status?: 'draft' | 'published'; updatedAt?: string }
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not save event.')
        return false
      }
      const savedId = body.doc?.id ? String(body.doc.id) : nextDoc.id
      setDoc({
        ...nextDoc,
        id: savedId,
        status: targetStatus,
        hasPublishedDoc: nextDoc.hasPublishedDoc || targetStatus === 'published',
        updatedAt: body.doc?.updatedAt ?? new Date().toISOString(),
      })
      setFlash(
        mode === 'publish'
          ? 'Published to Events & Insights.'
          : mode === 'unpublish'
            ? 'Unpublished and returned to Draft.'
            : 'Draft saved.',
      )
      if (isNew && savedId) {
        router.replace(`/admin/collections/events/${savedId}`)
      } else {
        router.refresh()
      }
      return true
    } finally {
      setSaving(false)
    }
  }

  const applyWrap = (before: string, after = before) => {
    const el = detailsRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const sel = doc.details.slice(start, end) || 'text'
    const next = `${doc.details.slice(0, start)}${before}${sel}${after}${doc.details.slice(end)}`
    setField('details', next)
  }

  const applyLinePrefix = (prefix: string) => {
    const el = detailsRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const sel = doc.details.slice(start, end) || 'Item'
    const formatted = sel
      .split('\n')
      .map((l, i) => (prefix === '1. ' ? `${i + 1}. ${l}` : `${prefix}${l}`))
      .join('\n')
    setField('details', `${doc.details.slice(0, start)}${formatted}${doc.details.slice(end)}`)
  }

  const insertLink = () => {
    const url = window.prompt('Link URL (https://, mailto:, tel:, #anchor, or /path):', 'https://')
    if (!url) return
    const check = validateHref(url.trim(), { required: true })
    if (check !== true) {
      setError(`Link rejected: ${check}`)
      return
    }
    applyWrap('[', `](${url.trim()})`)
  }

  const handleDetailsPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const html = e.clipboardData?.getData('text/html')
    const plain = e.clipboardData?.getData('text/plain')
    if (!html && !plain) return
    const converted = html ? convertPastedHtml(html) : convertPastedPlainText(plain ?? '')
    if (!converted) return
    e.preventDefault()
    const el = e.currentTarget
    const start = el.selectionStart
    const end = el.selectionEnd
    setField('details', `${doc.details.slice(0, start)}${converted}${doc.details.slice(end)}`)
  }

  const tabs: TabItem[] = [
    { key: 'details', label: 'Details' },
    ...(isEvent && doc.id
      ? [
          {
            key: 'registrations',
            label: 'Registrations',
            statusLabel: canViewRegs ? String(registrations.length) : undefined,
            statusTone: 'info' as const,
          },
          {
            key: 'links',
            label: 'Tracking links',
            statusLabel: doc.trackingLinks.length ? String(doc.trackingLinks.length) : undefined,
            statusTone: 'pending' as const,
          },
        ]
      : []),
    ...(isEvent ? [{ key: 'emails', label: 'Emails' }] : []),
  ]

  const filteredRegs = registrations.filter((r) => {
    const q = regSearch.trim().toLowerCase()
    if (!q) return true
    return (
      r.name.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      r.organisation.toLowerCase().includes(q)
    )
  })

  const regRows: DataTableRow[] = filteredRegs.map((r) => ({
    key: r.id,
    cells: {
      name: <strong>{r.name}</strong>,
      email: r.email,
      org: r.organisation,
      date: r.createdAt
        ? new Date(r.createdAt).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })
        : '',
      source: <Pill tone={r.source ? 'info' : 'pending'}>{r.source || 'Direct'}</Pill>,
    },
  }))

  const addTrackingLink = async () => {
    const label = newTrackLabel.trim()
    const key = slugify(label).slice(0, 40)
    if (!label || !key) return
    if (doc.trackingLinks.some((t) => t.key === key)) {
      setError(`A tracking link with key "${key}" already exists.`)
      return
    }
    const nextLinks = [...doc.trackingLinks, { key, label }]
    setNewTrackLabel('')
    await persist(doc.status === 'published' ? 'publish' : 'draft', { trackingLinks: nextLinks })
  }

  const removeTrackingLink = async (key: string) => {
    const nextLinks = doc.trackingLinks.filter((t) => t.key !== key)
    await persist(doc.status === 'published' ? 'publish' : 'draft', { trackingLinks: nextLinks })
  }

  const trackRows: DataTableRow[] = doc.trackingLinks.map((t) => {
    const fullUrl = `/events-and-insights/${doc.slug}/?src=${encodeURIComponent(t.key)}`
    const count = registrations.filter((r) => r.source === t.key).length
    return {
      key: t.key,
      cells: {
        link: (
          <>
            <strong>{t.label}</strong>
            <code className="c-adm-events__item-slug">{fullUrl}</code>
          </>
        ),
        count: <strong>{count}</strong>,
        actions: (
          <div className="c-adm-events__row-actions">
            <Button
              size="sm"
              variant="secondary"
              onClick={async () => {
                await navigator.clipboard?.writeText(`${window.location.origin}${fullUrl}`)
                setCopiedKey(t.key)
              }}
            >
              {copiedKey === t.key ? 'Copied' : 'Copy'}
            </Button>
            {!disabled ? (
              <Button size="sm" variant="quiet" onClick={() => removeTrackingLink(t.key)}>
                Remove
              </Button>
            ) : null}
          </div>
        ),
      },
    }
  })

  const previewTile = dateTile(doc.startDate || '2027-01-01', doc.endDate || doc.startDate || '2027-01-01', doc.dateLabel || 'Date TBC')
  const previewBlocks = parseEventText(doc.details)

  return (
    <>
      <div className="c-adm-events__row-head">
        <div className="c-adm-events__field">
          <Link className="c-adm-events__back" href="/admin/collections/events">
            ← Events &amp; Insights
          </Link>
          <h1 className="c-adm-pagehead__title">
            {doc.title || (isEvent ? 'New event' : 'New article')}
          </h1>
          <p className="c-adm-events__help" aria-live="polite">
            {statusLabel}
            {doc.updatedAt
              ? ` · saved ${new Date(doc.updatedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}`
              : ''}
          </p>
        </div>
        <Pill tone={statusTone}>{statusLabel}</Pill>
      </div>

      {flash ? (
        <p className="c-adm-events__flash" role="status">
          {flash}
        </p>
      ) : null}
      {error ? (
        <p className="c-adm-events__error" role="alert">
          {error}
        </p>
      ) : null}

      {tabs.length > 1 ? (
        <Tabs
          items={tabs}
          activeKey={tab}
          label="Event sections"
          onChange={(k) => setTab(k as typeof tab)}
        />
      ) : null}

      {tab === 'details' ? (
        <>
          <StatusBar
            title={doc.title || (isEvent ? 'Event' : 'Article')}
            statusLabel={statusLabel}
            statusTone={statusTone}
            detail={
              canPublish
                ? 'Ready to save a draft or publish changes.'
                : 'You can save drafts and preview. Publishing requires Events publish rights.'
            }
            actions={
              <>
                <Button variant="secondary" disabled={disabled} onClick={() => persist('draft')}>
                  {saving ? 'Saving…' : 'Save draft'}
                </Button>
                <Button
                  variant="secondary"
                  aria-pressed={showPreview}
                  onClick={() => setShowPreview((v) => !v)}
                >
                  {showPreview ? 'Hide preview' : 'Preview'}
                </Button>
                <Button
                  variant="primary"
                  disabled={disabled || !canPublish}
                  onClick={() => setConfirmMode('publish')}
                >
                  Publish
                </Button>
                {doc.status === 'published' && canPublish ? (
                  <Button
                    variant="quiet"
                    disabled={disabled}
                    onClick={() => setConfirmMode('unpublish')}
                  >
                    Unpublish
                  </Button>
                ) : null}
                {doc.id && canPublish ? (
                  <Button
                    variant="quiet"
                    disabled={disabled}
                    onClick={() => setConfirmMode('archive')}
                  >
                    {doc.archived ? 'Restore' : 'Archive'}
                  </Button>
                ) : null}
              </>
            }
          />

          <div
            className={`c-adm-events__editor${showPreview ? ' c-adm-events__editor--with-preview' : ''}`}
          >
            <form
              className="c-adm-events__form"
              onSubmit={(e) => {
                e.preventDefault()
                persist('draft')
              }}
            >
              {isEvent ? (
                <FieldCard title="Event type" as="fieldset">
                  <div className="c-adm-events__kinds">
                    {KINDS.map((k) => (
                      <label
                        key={k.key}
                        className={`c-adm-events__kind${doc.kind === k.key ? ' c-adm-events__kind--active' : ''}`}
                      >
                        <input
                          type="radio"
                          name="kind"
                          value={k.key}
                          checked={doc.kind === k.key}
                          disabled={disabled}
                          onChange={() => setField('kind', k.key)}
                        />
                        <span>
                          <span className="c-adm-events__kind-title">{k.label}</span>
                          <span className="c-adm-events__kind-help">{k.help}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </FieldCard>
              ) : null}

              <FieldCard title="Title, link & summary">
                <div className="c-adm-events__grid2">
                  <div className="c-adm-events__field c-adm-events__full">
                    <label className="c-adm-events__label" htmlFor="ev-title">
                      {isEvent ? 'Event title' : 'Article headline'}
                    </label>
                    <input
                      id="ev-title"
                      className="c-adm-events__input"
                      value={doc.title}
                      disabled={disabled}
                      onChange={(e) => setField('title', e.target.value)}
                    />
                  </div>

                  <div className="c-adm-events__field c-adm-events__full">
                    <span className="c-adm-events__label">Public link</span>
                    <div className="c-adm-events__slug-box">
                      <code className="c-adm-events__slug-code">
                        /events-and-insights/<strong>{doc.slug || 'slug'}</strong>/
                      </code>
                      {slugLocked ? (
                        <Pill tone="published">Fixed: published</Pill>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setCustomSlug((v) => !v)}
                          >
                            {customSlug ? 'Hide link editor' : 'Edit link'}
                          </Button>
                          {customSlug ? (
                            <Button
                              size="sm"
                              variant="quiet"
                              onClick={() => {
                                setCustomSlug(false)
                                setField('slug', slugify(doc.title))
                              }}
                            >
                              Use automatic link
                            </Button>
                          ) : null}
                        </>
                      )}
                    </div>
                    {customSlug && !slugLocked ? (
                      <input
                        className="c-adm-events__input"
                        aria-label="Editable part of the event link"
                        value={doc.slug}
                        disabled={disabled}
                        onChange={(e) => setField('slug', slugify(e.target.value))}
                      />
                    ) : null}
                  </div>

                  <div className="c-adm-events__field c-adm-events__full">
                    <label className="c-adm-events__label" htmlFor="ev-summary">
                      Short summary
                    </label>
                    <textarea
                      id="ev-summary"
                      className="c-adm-events__textarea"
                      rows={3}
                      value={doc.summary}
                      disabled={disabled}
                      onChange={(e) => setField('summary', e.target.value)}
                    />
                  </div>
                </div>
              </FieldCard>

              <FieldCard title="When & where">
                <div className="c-adm-events__grid2">
                  <div className="c-adm-events__field">
                    <label className="c-adm-events__label" htmlFor="ev-start">
                      Start date
                    </label>
                    <input
                      id="ev-start"
                      type="date"
                      className="c-adm-events__input"
                      value={doc.startDate}
                      disabled={disabled}
                      onChange={(e) => setField('startDate', e.target.value)}
                    />
                  </div>
                  <div className="c-adm-events__field">
                    <label className="c-adm-events__label" htmlFor="ev-end">
                      End date
                    </label>
                    <input
                      id="ev-end"
                      type="date"
                      className="c-adm-events__input"
                      value={doc.endDate}
                      disabled={disabled}
                      onChange={(e) => setField('endDate', e.target.value)}
                    />
                  </div>
                  <div className="c-adm-events__field c-adm-events__full">
                    <label className="c-adm-events__label" htmlFor="ev-datelabel">
                      Displayed date
                    </label>
                    <input
                      id="ev-datelabel"
                      className="c-adm-events__input"
                      placeholder="e.g. 26–27 January 2027"
                      value={doc.dateLabel}
                      disabled={disabled}
                      onChange={(e) => setField('dateLabel', e.target.value)}
                    />
                  </div>

                  {isEvent ? (
                    <>
                      <div className="c-adm-events__field">
                        <label className="c-adm-events__label" htmlFor="ev-stime">
                          Start time (optional)
                        </label>
                        <input
                          id="ev-stime"
                          type="time"
                          className="c-adm-events__input"
                          value={doc.startTime}
                          disabled={disabled}
                          onChange={(e) => setField('startTime', e.target.value)}
                        />
                      </div>
                      <div className="c-adm-events__field">
                        <label className="c-adm-events__label" htmlFor="ev-etime">
                          End time (optional)
                        </label>
                        <input
                          id="ev-etime"
                          type="time"
                          className="c-adm-events__input"
                          value={doc.endTime}
                          disabled={disabled}
                          onChange={(e) => setField('endTime', e.target.value)}
                        />
                      </div>
                      <div className="c-adm-events__field">
                        <label className="c-adm-events__label" htmlFor="ev-tz">
                          Time zone
                        </label>
                        <input
                          id="ev-tz"
                          className="c-adm-events__input"
                          value={doc.timeZone}
                          disabled={disabled}
                          onChange={(e) => setField('timeZone', e.target.value)}
                        />
                      </div>
                      <div className="c-adm-events__field">
                        <label className="c-adm-events__label" htmlFor="ev-loc">
                          Location / venue
                        </label>
                        <input
                          id="ev-loc"
                          className="c-adm-events__input"
                          value={doc.location}
                          disabled={disabled}
                          onChange={(e) => setField('location', e.target.value)}
                        />
                      </div>
                      {doc.kind === 'webinar' ? (
                        <div className="c-adm-events__field">
                          <label className="c-adm-events__label" htmlFor="ev-meetlink">
                            Google Meet joining link
                          </label>
                          <input
                            id="ev-meetlink"
                            type="url"
                            placeholder="https://meet.google.com/…"
                            className="c-adm-events__input"
                            value={doc.meetLink}
                            disabled={disabled}
                            onChange={(e) => setField('meetLink', e.target.value)}
                          />
                          <p className="c-adm-events__help">
                            Restricted to event editors; never shown on the public website.
                          </p>
                        </div>
                      ) : null}
                      <div className="c-adm-events__field">
                        <label className="c-adm-events__label" htmlFor="ev-reg">
                          Registration
                        </label>
                        <select
                          id="ev-reg"
                          className="c-adm-events__select"
                          value={doc.registration}
                          disabled={disabled}
                          onChange={(e) =>
                            setField('registration', e.target.value as EventEditorDoc['registration'])
                          }
                        >
                          <option value="form">SAMS registration form</option>
                          <option value="external">Organiser / external link</option>
                          <option value="interest">Register your interest</option>
                          <option value="invite">By invitation only</option>
                          <option value="none">None</option>
                        </select>
                      </div>
                      {doc.registration === 'external' || doc.kind === 'attending' ? (
                        <div className="c-adm-events__field">
                          <label className="c-adm-events__label" htmlFor="ev-regurl">
                            External registration URL
                          </label>
                          <input
                            id="ev-regurl"
                            type="url"
                            className="c-adm-events__input"
                            value={doc.registerUrl}
                            disabled={disabled}
                            onChange={(e) => setField('registerUrl', e.target.value)}
                          />
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <>
                      <div className="c-adm-events__field">
                        <label className="c-adm-events__label" htmlFor="ev-pub">
                          Published by
                        </label>
                        <input
                          id="ev-pub"
                          className="c-adm-events__input"
                          value={doc.location}
                          disabled={disabled}
                          onChange={(e) => setField('location', e.target.value)}
                        />
                      </div>
                      <div className="c-adm-events__field">
                        <label className="c-adm-events__label" htmlFor="ev-ext">
                          Article URL
                        </label>
                        <input
                          id="ev-ext"
                          type="url"
                          className="c-adm-events__input"
                          value={doc.externalUrl}
                          disabled={disabled}
                          onChange={(e) => setField('externalUrl', e.target.value)}
                        />
                      </div>
                    </>
                  )}
                </div>
              </FieldCard>

              {isEvent && doc.kind === 'in-person' ? (
                <FieldCard title="Event details">
                  <div className="c-adm-events__field">
                    <div
                      className="c-adm-events__rt-bar"
                      role="toolbar"
                      aria-label="Formatting for Event details"
                    >
                      <button
                        type="button"
                        className="c-adm-events__rt-btn"
                        disabled={disabled}
                        onClick={() => applyWrap('**')}
                      >
                        <strong>B</strong>
                      </button>
                      <button
                        type="button"
                        className="c-adm-events__rt-btn"
                        disabled={disabled}
                        onClick={() => applyWrap('*')}
                      >
                        <em>I</em>
                      </button>
                      <button
                        type="button"
                        className="c-adm-events__rt-btn"
                        disabled={disabled}
                        onClick={() => applyLinePrefix('- ')}
                      >
                        • List
                      </button>
                      <button
                        type="button"
                        className="c-adm-events__rt-btn"
                        disabled={disabled}
                        onClick={() => applyLinePrefix('1. ')}
                      >
                        1. List
                      </button>
                      <button
                        type="button"
                        className="c-adm-events__rt-btn"
                        disabled={disabled}
                        onClick={() => applyLinePrefix('### ')}
                      >
                        Subheading
                      </button>
                      <button
                        type="button"
                        className="c-adm-events__rt-btn"
                        disabled={disabled}
                        onClick={insertLink}
                      >
                        Link
                      </button>
                    </div>
                    <textarea
                      ref={detailsRef}
                      className="c-adm-events__textarea c-adm-events__rt-textarea"
                      rows={8}
                      aria-label="Event details"
                      value={doc.details}
                      disabled={disabled}
                      onPaste={handleDetailsPaste}
                      onChange={(e) => setField('details', e.target.value)}
                    />
                    <p className="c-adm-events__help">
                      Supports Word/Docs paste; styles and fonts are stripped automatically.
                    </p>
                  </div>
                </FieldCard>
              ) : null}

              {isEvent ? (
                <FieldCard title="Speakers">
                  {doc.speakers.map((s, idx) => (
                    <div key={`sp-${idx}`} className="c-adm-events__subcard">
                      <div className="c-adm-events__row-head">
                        <strong>Speaker {idx + 1}</strong>
                        <div className="c-adm-events__row-actions">
                          <Button
                            size="sm"
                            variant="quiet"
                            disabled={disabled || idx === 0}
                            onClick={() => setField('speakers', moveItem(doc.speakers, idx, -1))}
                          >
                            ↑
                          </Button>
                          <Button
                            size="sm"
                            variant="quiet"
                            disabled={disabled || idx === doc.speakers.length - 1}
                            onClick={() => setField('speakers', moveItem(doc.speakers, idx, 1))}
                          >
                            ↓
                          </Button>
                          <Button
                            size="sm"
                            variant="quiet"
                            disabled={disabled}
                            onClick={() =>
                              setField(
                                'speakers',
                                doc.speakers.filter((_, i) => i !== idx),
                              )
                            }
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                      <div className="c-adm-events__grid2">
                        <input
                          className="c-adm-events__input"
                          placeholder="Name"
                          value={s.name}
                          disabled={disabled}
                          onChange={(e) => {
                            const next = [...doc.speakers]
                            next[idx] = { ...s, name: e.target.value }
                            setField('speakers', next)
                          }}
                        />
                        <input
                          className="c-adm-events__input"
                          placeholder="Role"
                          value={s.role}
                          disabled={disabled}
                          onChange={(e) => {
                            const next = [...doc.speakers]
                            next[idx] = { ...s, role: e.target.value }
                            setField('speakers', next)
                          }}
                        />
                        <input
                          className="c-adm-events__input c-adm-events__full"
                          placeholder="Organisation"
                          value={s.org}
                          disabled={disabled}
                          onChange={(e) => {
                            const next = [...doc.speakers]
                            next[idx] = { ...s, org: e.target.value }
                            setField('speakers', next)
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={disabled}
                    onClick={() =>
                      setField('speakers', [...doc.speakers, { name: '', role: '', org: '' }])
                    }
                  >
                    Add a speaker
                  </Button>
                </FieldCard>
              ) : null}

              {isEvent && doc.kind === 'in-person' ? (
                <FieldCard title="Agenda">
                  {doc.agenda.map((day, dIdx) => (
                    <div key={`day-${dIdx}`} className="c-adm-events__subcard">
                      <div className="c-adm-events__row-head">
                        <input
                          className="c-adm-events__input"
                          placeholder={`Day ${dIdx + 1}`}
                          value={day.heading}
                          disabled={disabled}
                          onChange={(e) => {
                            const next = [...doc.agenda]
                            next[dIdx] = { ...day, heading: e.target.value }
                            setField('agenda', next)
                          }}
                        />
                        <div className="c-adm-events__row-actions">
                          <Button
                            size="sm"
                            variant="quiet"
                            disabled={disabled || dIdx === 0}
                            onClick={() => setField('agenda', moveItem(doc.agenda, dIdx, -1))}
                          >
                            ↑
                          </Button>
                          <Button
                            size="sm"
                            variant="quiet"
                            disabled={disabled || dIdx === doc.agenda.length - 1}
                            onClick={() => setField('agenda', moveItem(doc.agenda, dIdx, 1))}
                          >
                            ↓
                          </Button>
                          <Button
                            size="sm"
                            variant="quiet"
                            disabled={disabled}
                            onClick={() =>
                              setField(
                                'agenda',
                                doc.agenda.filter((_, i) => i !== dIdx),
                              )
                            }
                          >
                            Remove day
                          </Button>
                        </div>
                      </div>

                      {day.sessions.map((sess, sIdx) => (
                        <div key={`s-${dIdx}-${sIdx}`} className="c-adm-events__subcard">
                          <div className="c-adm-events__grid2">
                            <input
                              className="c-adm-events__input"
                              placeholder="Time (e.g. 09:30)"
                              value={sess.time}
                              disabled={disabled}
                              onChange={(e) => {
                                const next = [...doc.agenda]
                                const sessions = [...day.sessions]
                                sessions[sIdx] = { ...sess, time: e.target.value }
                                next[dIdx] = { ...day, sessions }
                                setField('agenda', next)
                              }}
                            />
                            <input
                              className="c-adm-events__input"
                              placeholder="Session title"
                              value={sess.title}
                              disabled={disabled}
                              onChange={(e) => {
                                const next = [...doc.agenda]
                                const sessions = [...day.sessions]
                                sessions[sIdx] = { ...sess, title: e.target.value }
                                next[dIdx] = { ...day, sessions }
                                setField('agenda', next)
                              }}
                            />
                            <textarea
                              className="c-adm-events__textarea c-adm-events__full"
                              rows={2}
                              placeholder="Description (optional)"
                              value={sess.description}
                              disabled={disabled}
                              onChange={(e) => {
                                const next = [...doc.agenda]
                                const sessions = [...day.sessions]
                                sessions[sIdx] = { ...sess, description: e.target.value }
                                next[dIdx] = { ...day, sessions }
                                setField('agenda', next)
                              }}
                            />
                          </div>
                          <div className="c-adm-events__row-actions">
                            <Button
                              size="sm"
                              variant="quiet"
                              disabled={disabled || sIdx === 0}
                              onClick={() => {
                                const next = [...doc.agenda]
                                next[dIdx] = { ...day, sessions: moveItem(day.sessions, sIdx, -1) }
                                setField('agenda', next)
                              }}
                            >
                              ↑
                            </Button>
                            <Button
                              size="sm"
                              variant="quiet"
                              disabled={disabled || sIdx === day.sessions.length - 1}
                              onClick={() => {
                                const next = [...doc.agenda]
                                next[dIdx] = { ...day, sessions: moveItem(day.sessions, sIdx, 1) }
                                setField('agenda', next)
                              }}
                            >
                              ↓
                            </Button>
                            <Button
                              size="sm"
                              variant="quiet"
                              disabled={disabled}
                              onClick={() => {
                                const next = [...doc.agenda]
                                next[dIdx] = {
                                  ...day,
                                  sessions: day.sessions.filter((_, i) => i !== sIdx),
                                }
                                setField('agenda', next)
                              }}
                            >
                              Remove session
                            </Button>
                          </div>
                        </div>
                      ))}

                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={disabled}
                        onClick={() => {
                          const next = [...doc.agenda]
                          next[dIdx] = {
                            ...day,
                            sessions: [
                              ...day.sessions,
                              { time: '', title: '', description: '', speakers: [] },
                            ],
                          }
                          setField('agenda', next)
                        }}
                      >
                        Add session
                      </Button>
                    </div>
                  ))}
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={disabled}
                    onClick={() =>
                      setField('agenda', [
                        ...doc.agenda,
                        { heading: `Day ${doc.agenda.length + 1}`, sessions: [] },
                      ])
                    }
                  >
                    Add day
                  </Button>
                </FieldCard>
              ) : null}

              {isEvent ? (
                <FieldCard title="After the event: write-up">
                  <div className="c-adm-events__grid2">
                    <div className="c-adm-events__field c-adm-events__full">
                      <label className="c-adm-events__label" htmlFor="ev-recap">
                        Write-up
                      </label>
                      <textarea
                        id="ev-recap"
                        className="c-adm-events__textarea"
                        rows={5}
                        value={doc.recap}
                        disabled={disabled}
                        onChange={(e) => setField('recap', e.target.value)}
                      />
                    </div>
                    <div className="c-adm-events__field c-adm-events__full">
                      <label className="c-adm-events__label" htmlFor="ev-about">
                        About the event (optional)
                      </label>
                      <textarea
                        id="ev-about"
                        className="c-adm-events__textarea"
                        rows={4}
                        value={doc.about}
                        disabled={disabled}
                        onChange={(e) => setField('about', e.target.value)}
                      />
                    </div>
                    <div className="c-adm-events__field">
                      <label className="c-adm-events__label" htmlFor="ev-role">
                        Our role (optional)
                      </label>
                      <input
                        id="ev-role"
                        className="c-adm-events__input"
                        value={doc.role}
                        disabled={disabled}
                        onChange={(e) => setField('role', e.target.value)}
                      />
                    </div>
                    <div className="c-adm-events__field">
                      <label className="c-adm-events__check">
                        <input
                          type="checkbox"
                          checked={doc.featured}
                          disabled={disabled}
                          onChange={(e) => setField('featured', e.target.checked)}
                        />
                        <span>Feature this event</span>
                      </label>
                    </div>
                    <div className="c-adm-events__field">
                      <label className="c-adm-events__label" htmlFor="ev-rec-url">
                        Recording link
                      </label>
                      <input
                        id="ev-rec-url"
                        type="url"
                        className="c-adm-events__input"
                        value={doc.recordingUrl}
                        disabled={disabled}
                        onChange={(e) => setField('recordingUrl', e.target.value)}
                      />
                    </div>
                    <div className="c-adm-events__field">
                      <label className="c-adm-events__label" htmlFor="ev-slides-url">
                        Slides link
                      </label>
                      <input
                        id="ev-slides-url"
                        type="url"
                        className="c-adm-events__input"
                        value={doc.slidesUrl}
                        disabled={disabled}
                        onChange={(e) => setField('slidesUrl', e.target.value)}
                      />
                    </div>
                  </div>
                </FieldCard>
              ) : null}
            </form>

            {showPreview ? (
              <aside className="c-adm-events__preview" aria-label="Preview: public page">
                <div className="c-adm-events__row-head">
                  <strong>Preview: public page</strong>
                  <Pill tone={statusTone}>{statusLabel}</Pill>
                </div>
                <article className="c-adm-events__preview-card">
                  <div className="c-adm-events__row-head">
                    <span className="c-adm-events__tile">
                      <span className="c-adm-events__tile-day">{previewTile.day}</span>
                      <span className="c-adm-events__tile-mon">{previewTile.mon}</span>
                    </span>
                    <Pill tone="info">
                      {isEvent ? EVENT_KIND_LABELS[doc.kind] : 'Article'}
                    </Pill>
                  </div>
                  <h2 className="c-adm-events__preview-title">{doc.title || 'Untitled'}</h2>
                  <p className="c-adm-events__help">
                    {[doc.dateLabel, doc.location].filter(Boolean).join(' · ')}
                  </p>
                  <p>{doc.summary}</p>
                  {previewBlocks.map((b, i) =>
                    b.kind === 'paragraph' ? (
                      <p key={`pb-${i}`}>{b.text}</p>
                    ) : (
                      <ul key={`pb-${i}`}>
                        {b.items.map((it, j) => (
                          <li key={`li-${j}`}>{it}</li>
                        ))}
                      </ul>
                    ),
                  )}
                </article>
              </aside>
            ) : null}
          </div>
        </>
      ) : null}

      {tab === 'registrations' ? (
        <FieldCard title="Registrations">
          {!canViewRegs ? (
            <p className="c-adm-events__notice-box">
              Registrations hold people’s contact details, so they’re only shown to people with
              permission to view them.
            </p>
          ) : (
            <>
              <div className="c-adm-events__row-head">
                <p>
                  <strong>{registrations.length}</strong> registrations
                </p>
                <div className="c-adm-events__row-actions">
                  <input
                    className="c-adm-events__input"
                    type="search"
                    placeholder="Search name, email or organisation"
                    aria-label="Search registrations"
                    value={regSearch}
                    onChange={(e) => setRegSearch(e.target.value)}
                  />
                  {canExportRegs && doc.id ? (
                    <Button
                      variant="secondary"
                      href={`/api/registrations/export?event=${encodeURIComponent(doc.id)}`}
                      external
                    >
                      Export CSV
                    </Button>
                  ) : null}
                </div>
              </div>
              <DataTable
                caption="Event registrations"
                columns={REG_COLUMNS}
                rows={regRows}
                empty={
                  <EmptyState
                    title="No registrations yet"
                    text="Registrations submitted on the event page will appear here."
                  />
                }
              />
            </>
          )}
        </FieldCard>
      ) : null}

      {tab === 'links' ? (
        <FieldCard
          title="Tracking links"
          description="Create a named ?src= link for each channel. Registrations record which link brought the visitor."
        >
          <div className="c-adm-events__track-form">
            <div className="c-adm-events__field">
              <label className="c-adm-events__label" htmlFor="ev-track-name">
                New link name
              </label>
              <input
                id="ev-track-name"
                className="c-adm-events__input"
                placeholder="e.g. LinkedIn, SAMS Connect"
                value={newTrackLabel}
                disabled={disabled}
                onChange={(e) => setNewTrackLabel(e.target.value)}
              />
            </div>
            <Button
              variant="primary"
              disabled={disabled || !newTrackLabel.trim()}
              onClick={addTrackingLink}
            >
              Create link
            </Button>
          </div>
          <DataTable
            caption="Event tracking links"
            columns={TRACK_COLUMNS}
            rows={trackRows}
            empty={
              <EmptyState
                title="No tracking links yet"
                text="Add a link above to measure registrations by source."
              />
            }
          />
        </FieldCard>
      ) : null}

      {tab === 'emails' && isEvent ? (
        <EventsEmailPanel
          eventId={doc.id}
          title={doc.title}
          slug={doc.slug}
          kind={doc.kind}
          status={doc.status}
          dateLabel={doc.dateLabel}
          startDate={doc.startDate}
          endDate={doc.endDate}
          startTime={doc.startTime}
          endTime={doc.endTime}
          timeZone={doc.timeZone}
          location={doc.location}
          meetLink={doc.meetLink}
          email={doc.email}
          onChangeEmail={(patch) => {
            if (patch.reminderOffsets !== undefined) setCustomReminders(true)
            setField('email', { ...doc.email, ...patch })
          }}
          registrations={registrations}
          emailLogs={emailLogs}
          emailReminders={emailReminders}
          disabled={disabled}
          canEmailRegs={canEmailRegs && !readOnlyViewAs}
          emailConfigured={emailConfigured}
          senderFrom={senderFrom}
          onFlash={(msg) => setFlash(msg)}
          onError={(msg) => setError(msg || null)}
        />
      ) : null}

      <ConfirmDialog
        open={confirmMode === 'publish'}
        title={`Publish “${doc.title || 'this event'}”?`}
        text="Visitors will see this version on Events & Insights straight away."
        confirmLabel="Publish"
        onConfirm={async () => {
          setConfirmMode(null)
          await persist('publish')
        }}
        onCancel={() => setConfirmMode(null)}
      />

      <ConfirmDialog
        open={confirmMode === 'unpublish'}
        title={`Unpublish “${doc.title || 'this event'}”?`}
        text="The event will return to Draft and leave the public website."
        confirmLabel="Unpublish"
        tone="danger"
        onConfirm={async () => {
          setConfirmMode(null)
          await persist('unpublish')
        }}
        onCancel={() => setConfirmMode(null)}
      />

      <ConfirmDialog
        open={confirmMode === 'archive'}
        title={`${doc.archived ? 'Restore' : 'Archive'} “${doc.title || 'this event'}”?`}
        text={
          doc.archived
            ? 'Restoring returns the event to the public listings.'
            : 'Archived events keep their URL and write-up but leave every listing.'
        }
        confirmLabel={doc.archived ? 'Restore' : 'Archive'}
        onConfirm={async () => {
          setConfirmMode(null)
          await persist(doc.status === 'published' ? 'publish' : 'draft', {
            archived: !doc.archived,
          })
        }}
        onCancel={() => setConfirmMode(null)}
      />
    </>
  )
}
