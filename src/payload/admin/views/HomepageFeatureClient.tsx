'use client'
// Client: interactive controls for featured upcoming events, fallback choice, and live preview iframe.

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { Pill } from '../atoms/Pill'
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog'
import { EmptyState } from '../molecules/EmptyState'
import { FieldCard } from '../molecules/FieldCard'
import { StatusBar } from '../molecules/StatusBar'

export type UpcomingEventOption = {
  id: string
  title: string
  dateLabel: string
  featured: boolean
  isPublished: boolean
}

export type PickerOption = {
  id: string
  label: string
  type?: 'event' | 'article'
}

export type HomepageFeatureClientProps = {
  initialStatus: 'published' | 'draft'
  updatedAt: string | null
  initialFallbackKind: 'brochure' | 'event' | 'article'
  initialFallbackEventId: string
  initialFallbackBrochureId: string
  publishedSnapshot: {
    fallbackKind: 'brochure' | 'event' | 'article'
    fallbackEventId: string
    fallbackBrochureId: string
  } | null
  upcomingEvents: readonly UpcomingEventOption[]
  eventsAndArticles: readonly PickerOption[]
  brochures: readonly PickerOption[]
  canPublishHomepage: boolean
  canEditEvents: boolean
  canPublishEvents: boolean
  readOnlyViewAs: boolean
}

export function HomepageFeatureClient({
  initialStatus,
  updatedAt,
  initialFallbackKind,
  initialFallbackEventId,
  initialFallbackBrochureId,
  publishedSnapshot,
  upcomingEvents: initialEvents,
  eventsAndArticles,
  brochures,
  canPublishHomepage,
  canEditEvents,
  canPublishEvents,
  readOnlyViewAs,
}: HomepageFeatureClientProps) {
  const router = useRouter()
  const [status, setStatus] = useState<'published' | 'draft'>(initialStatus)
  const [fallbackKind, setFallbackKind] = useState<'brochure' | 'event' | 'article'>(
    initialFallbackKind,
  )
  const [fallbackEventId, setFallbackEventId] = useState(initialFallbackEventId)
  const [fallbackBrochureId, setFallbackBrochureId] = useState(initialFallbackBrochureId)
  const [events, setEvents] = useState<UpcomingEventOption[]>([...initialEvents])
  const [saving, setSaving] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [detail, setDetail] = useState(
    updatedAt
      ? `Last saved ${new Date(updatedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}`
      : 'Default settings (SAMS Global brochure fallback).',
  )
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [previewKey, setPreviewKey] = useState(0)

  const dirty =
    fallbackKind !== (publishedSnapshot?.fallbackKind ?? initialFallbackKind) ||
    fallbackEventId !== (publishedSnapshot?.fallbackEventId ?? initialFallbackEventId) ||
    fallbackBrochureId !== (publishedSnapshot?.fallbackBrochureId ?? initialFallbackBrochureId)

  const previewQuery = new URLSearchParams({
    fallbackKind,
    ...(fallbackKind !== 'brochure' && fallbackEventId ? { fallbackEventId } : {}),
    ...(fallbackKind === 'brochure' && fallbackBrochureId ? { fallbackBrochureId } : {}),
    _v: String(previewKey),
  }).toString()

  const saveGlobal = async (publish: boolean) => {
    setError(null)
    setSaving(true)
    try {
      const url = publish
        ? '/api/globals/homepage-feature'
        : '/api/globals/homepage-feature?draft=true'
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fallbackKind,
          fallbackEvent: fallbackKind === 'brochure' ? null : fallbackEventId || null,
          fallbackBrochure: fallbackKind === 'brochure' ? fallbackBrochureId || null : null,
          _status: publish ? 'published' : 'draft',
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not save changes.')
        return
      }
      setStatus(publish ? 'published' : 'draft')
      setDetail(publish ? 'Published to the live website.' : 'Draft saved.')
      setPreviewKey((k) => k + 1)
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const discard = () => {
    if (!publishedSnapshot) return
    setFallbackKind(publishedSnapshot.fallbackKind)
    setFallbackEventId(publishedSnapshot.fallbackEventId)
    setFallbackBrochureId(publishedSnapshot.fallbackBrochureId)
    setError(null)
    setDetail('Reverted unsaved changes to the published version.')
  }

  const toggleFeatured = async (ev: UpcomingEventOption) => {
    if (readOnlyViewAs || !canEditEvents) return
    setError(null)
    setTogglingId(ev.id)
    const nextFeatured = !ev.featured
    try {
      const asDraft = ev.isPublished && !canPublishEvents
      const url = asDraft ? `/api/events/${ev.id}?draft=true` : `/api/events/${ev.id}`
      const res = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          featured: nextFeatured,
          ...(asDraft ? { _status: 'draft' } : {}),
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not update event.')
        return
      }
      setEvents((prev) =>
        prev.map((item) => (item.id === ev.id ? { ...item, featured: nextFeatured } : item)),
      )
      setPreviewKey((k) => k + 1)
      setDetail(
        asDraft
          ? `Saved “${ev.title}” as a draft; someone with publish rights puts it live.`
          : `${ev.title} ${nextFeatured ? 'is now featured' : 'was removed from featured'}.`,
      )
      router.refresh()
    } finally {
      setTogglingId(null)
    }
  }

  const filteredEvents = eventsAndArticles.filter((e) => e.type === fallbackKind)

  return (
    <>
      <StatusBar
        title="Homepage feature"
        statusLabel={status === 'published' ? 'Published' : 'Draft'}
        statusTone={status === 'published' ? 'published' : 'draft'}
        detail={detail}
        saving={saving}
        canDiscard={Boolean(publishedSnapshot) && dirty && !readOnlyViewAs}
        canSaveDraft={!readOnlyViewAs}
        canPublish={canPublishHomepage && !readOnlyViewAs}
        publishDisabledReason={
          readOnlyViewAs
            ? 'Stop "Viewing as" to publish.'
            : 'You can save drafts here, but only Homepage publishers can put changes live.'
        }
        onDiscard={discard}
        onSaveDraft={() => saveGlobal(false)}
        onPublish={() => setConfirmOpen(true)}
      />

      {error ? (
        <p className="c-adm-hf__error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="c-adm-hf__layout">
        <div className="c-adm-hf__main">
          <FieldCard
            title="Upcoming events"
            description="The homepage shows the next upcoming published event ticked below."
            headingId="hf-events"
          >
            {events.length ? (
              <ul className="c-adm-hf__events" role="list">
                {events.map((ev) => (
                  <li key={ev.id} className="c-adm-hf__event">
                    <div className="c-adm-hf__event-info">
                      <span className="c-adm-hf__event-title">{ev.title}</span>
                      <span className="c-adm-hf__event-meta">
                        {ev.dateLabel}{' '}
                        <Pill tone={ev.isPublished ? 'published' : 'draft'}>
                          {ev.isPublished ? 'Published' : 'Draft'}
                        </Pill>
                      </span>
                    </div>
                    <label className="c-adm-hf__toggle">
                      <input
                        type="checkbox"
                        checked={ev.featured}
                        disabled={readOnlyViewAs || !canEditEvents || togglingId === ev.id}
                        onChange={() => toggleFeatured(ev)}
                      />
                      <span>Featured on homepage</span>
                    </label>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                title="No upcoming events"
                text="While no upcoming event is featured, the homepage shows your fallback choice below."
              />
            )}
            {!canEditEvents ? (
              <p className="c-adm-card__desc">
                Changing an event’s featured toggle requires Events edit permission.
              </p>
            ) : null}
          </FieldCard>

          <FieldCard
            title="Fallback when no featured event is upcoming"
            description="Shown in the “What’s coming up” slot whenever no upcoming published event is marked featured."
            headingId="hf-fallback"
          >
            <div className="c-adm-hf__field">
              <label className="c-adm-hf__label" htmlFor="hf-kind">
                Fallback item type
              </label>
              <select
                id="hf-kind"
                className="c-adm-hf__select"
                value={fallbackKind}
                disabled={readOnlyViewAs}
                onChange={(e) => {
                  const next = e.target.value as 'brochure' | 'event' | 'article'
                  setFallbackKind(next)
                  setFallbackEventId('')
                }}
              >
                <option value="brochure">Brochure</option>
                <option value="event">Event</option>
                <option value="article">Article</option>
              </select>
            </div>

            {fallbackKind === 'brochure' ? (
              <div className="c-adm-hf__field">
                <label className="c-adm-hf__label" htmlFor="hf-brochure">
                  Brochure
                </label>
                <select
                  id="hf-brochure"
                  className="c-adm-hf__select"
                  value={fallbackBrochureId}
                  disabled={readOnlyViewAs}
                  onChange={(e) => setFallbackBrochureId(e.target.value)}
                >
                  <option value="">Default (SAMS Global Business Brochure)</option>
                  {brochures.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="c-adm-hf__field">
                <label className="c-adm-hf__label" htmlFor="hf-event">
                  {fallbackKind === 'article' ? 'Article' : 'Event'}
                </label>
                <select
                  id="hf-event"
                  className="c-adm-hf__select"
                  value={fallbackEventId}
                  disabled={readOnlyViewAs}
                  onChange={(e) => setFallbackEventId(e.target.value)}
                >
                  <option value="">
                    Choose {fallbackKind === 'article' ? 'an article' : 'an event'}…
                  </option>
                  {filteredEvents.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </FieldCard>
        </div>

        <aside className="c-adm-hf__preview" aria-label="Live homepage card preview">
          <div className="c-adm-hf__preview-head">
            <h2 className="c-adm-hf__preview-title">Homepage card preview</h2>
            <span className="c-adm-hf__preview-note">Rendered by the public component</span>
          </div>
          <iframe
            className="c-adm-hf__frame"
            title="Homepage feature card preview"
            src={`/_preview/homepage-feature?${previewQuery}`}
          />
        </aside>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Publish Homepage feature?"
        text="Visitors will see this fallback setting on the homepage straight away."
        confirmLabel="Publish"
        onConfirm={async () => {
          setConfirmOpen(false)
          await saveGlobal(true)
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  )
}
