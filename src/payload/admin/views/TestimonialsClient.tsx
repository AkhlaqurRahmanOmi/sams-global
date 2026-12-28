'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState, type ChangeEvent } from 'react'

import {
  normaliseDuration,
  parseYouTubeId,
  youtubeEmbedUrl,
  youtubeThumbnailUrl,
} from '@/lib/testimonials/youtube'

import { Button } from '../atoms/Button'
import { Pill, type PillTone } from '../atoms/Pill'
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog'
import { EmptyState } from '../molecules/EmptyState'
import { FieldCard } from '../molecules/FieldCard'
import { AdminPageHeader } from '../organisms/AdminPageHeader'

export type TestimonialKind = 'quote' | 'video'

export type TestimonialEditorItem = {
  id: string
  type: TestimonialKind
  organisationId: string
  organisationName: string
  organisationLogoUrl: string
  productId: string
  productName: string
  quote: string
  reviewState: 'approved' | 'check'
  reviewNote: string
  speakerName: string
  speakerRole: string
  youtubeUrl: string
  youtubeId: string
  duration: string
  coverId: string
  coverUrl: string
  coverAlt: string
  transcript: string
  captionsOnYouTube: boolean
  archived: boolean
  sortOrder: number
  status: 'draft' | 'published'
  hasLive: boolean
  hasPendingChanges: boolean
  updatedAt: string
}

export type TestimonialOrgOption = {
  id: string
  name: string
  logoUrl: string
}

export type TestimonialProductOption = {
  id: string
  name: string
}

type Props = {
  initialItems: TestimonialEditorItem[]
  initialPublishedOrder: string[]
  initialDraftOrder: string[]
  organisations: TestimonialOrgOption[]
  products: TestimonialProductOption[]
  initialSelectedId: string
  initialCreateType?: TestimonialKind
  canEdit: boolean
  canPublish: boolean
  canArchive: boolean
}

function sameOrder(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i])
}

type YouTubeInfo = {
  id: string
  available: boolean | null
  title: string | null
  authorName: string | null
  thumbnailUrl: string
}

const VIDEO_FIELDS_EMPTY = {
  speakerName: '',
  speakerRole: '',
  youtubeUrl: '',
  youtubeId: '',
  duration: '',
  coverId: '',
  coverUrl: '',
  coverAlt: '',
  transcript: '',
  captionsOnYouTube: false,
}

function emptyDraft(
  orgs: TestimonialOrgOption[],
  count: number,
  type: TestimonialKind = 'quote',
): TestimonialEditorItem {
  return {
    id: '',
    type,
    ...VIDEO_FIELDS_EMPTY,
    organisationId: orgs[0]?.id ?? '',
    organisationName: orgs[0]?.name ?? '',
    organisationLogoUrl: orgs[0]?.logoUrl ?? '',
    productId: '',
    productName: '',
    quote: '',
    reviewState: 'check',
    reviewNote: 'Confirm wording and permission before approving.',
    archived: false,
    sortOrder: count,
    status: 'draft',
    hasLive: false,
    hasPendingChanges: false,
    updatedAt: '',
  }
}

function statusPillInfo(item: TestimonialEditorItem): { label: string; tone: PillTone } {
  if (item.archived) return { label: 'Archived', tone: 'archived' }
  if (!item.hasLive && item.status !== 'published') {
    return { label: 'Draft, not published', tone: 'draft' }
  }
  if (item.hasPendingChanges) {
    return { label: 'Published · draft changes', tone: 'review' }
  }
  return { label: 'Published', tone: 'published' }
}

/** The items a video still needs, worded as the server's publish gate (FR-TS-8 as changed). */
function videoProblems(draft: TestimonialEditorItem): string[] {
  return [
    !parseYouTubeId(draft.youtubeUrl) ? 'Paste a YouTube link.' : '',
    !draft.coverAlt.trim() ? 'Add alternative text for the cover image.' : '',
    !draft.transcript.trim() ? 'Add the transcript.' : '',
    !draft.captionsOnYouTube
      ? 'Confirm that captions are switched on for this video on YouTube.'
      : '',
    draft.duration.trim() && !normaliseDuration(draft.duration)
      ? 'Enter the video length as minutes and seconds, for example 2:14.'
      : '',
  ].filter(Boolean)
}

/** Written and video testimonials with a draftable site order (spec 19 AD-7, Tasks B8 and G6). */
export function TestimonialsClient({
  initialItems,
  initialPublishedOrder,
  initialDraftOrder,
  organisations,
  products,
  initialSelectedId,
  initialCreateType = 'quote',
  canEdit,
  canPublish,
  canArchive,
}: Props) {
  const router = useRouter()

  const [items, setItems] = useState<TestimonialEditorItem[]>(initialItems)
  const [publishedOrder, setPublishedOrder] = useState<string[]>(initialPublishedOrder)
  const [savedDraftOrder, setSavedDraftOrder] = useState<string[]>(initialDraftOrder)
  const [workOrder, setWorkOrder] = useState<string[]>(initialDraftOrder)
  const [showArchived, setShowArchived] = useState(false)

  const [selectedId, setSelectedId] = useState<string>(initialSelectedId)
  const [draft, setDraft] = useState<TestimonialEditorItem | null>(() => {
    if (!initialSelectedId) return null
    if (initialSelectedId === '__new__') {
      return emptyDraft(organisations, initialItems.length, initialCreateType)
    }
    return initialItems.find((t) => t.id === initialSelectedId) ?? null
  })

  const [previewOpen, setPreviewOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savingOrder, setSavingOrder] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmMode, setConfirmMode] = useState<'archive' | 'restore' | 'delete' | null>(null)
  const [uploadingCover, setUploadingCover] = useState(false)
  const [previewPlaying, setPreviewPlaying] = useState(false)
  const [ytInfo, setYtInfo] = useState<YouTubeInfo | null>(null)

  const draftYouTubeId = draft?.type === 'video' ? parseYouTubeId(draft.youtubeUrl) : null
  const draftYouTubeUrl = draft?.youtubeUrl ?? ''

  // G6: once a valid link is pasted, show the video's title and thumbnail (oEmbed on the server).
  useEffect(() => {
    if (!draftYouTubeId) return
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      fetch(`/api/testimonials/youtube-info?${new URLSearchParams({ url: draftYouTubeUrl })}`, {
        signal: controller.signal,
      })
        .then((res) => (res.ok ? (res.json() as Promise<YouTubeInfo>) : null))
        .then((info) => {
          if (info) setYtInfo(info)
        })
        .catch(() => undefined)
    }, 300)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
    // Only the parsed ID matters: another link to the same video is not looked up again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftYouTubeId])

  const shownYtInfo = ytInfo && ytInfo.id === draftYouTubeId ? ytInfo : null

  const hasUnsavedOrderWork = !sameOrder(workOrder, savedDraftOrder)
  const hasDraftOrderVsLive = !sameOrder(savedDraftOrder, publishedOrder)
  const orderPill: { label: string; tone: PillTone } = hasUnsavedOrderWork
    ? { label: 'Unsaved changes', tone: 'review' }
    : hasDraftOrderVsLive
      ? { label: 'Draft order saved', tone: 'draft' }
      : { label: 'Published', tone: 'published' }

  const visibleOrderIds = workOrder.filter((id) => {
    const item = items.find((t) => t.id === id)
    return item && (showArchived || !item.archived)
  })

  const openItem = (item: TestimonialEditorItem) => {
    setSelectedId(item.id)
    setDraft(item)
    setPreviewOpen(false)
    setPreviewPlaying(false)
    setError(null)
    setFlash(null)
  }

  const startCreate = (type: TestimonialKind) => {
    if (!canEdit) return
    const fresh = emptyDraft(organisations, items.length, type)
    setSelectedId('__new__')
    setDraft(fresh)
    setPreviewOpen(false)
    setPreviewPlaying(false)
    setError(null)
    setFlash(null)
  }

  const moveInOrder = (id: string, delta: -1 | 1) => {
    if (!canEdit) return
    setFlash(null)
    setError(null)
    setWorkOrder((prev) => {
      const idx = prev.indexOf(id)
      const target = idx + delta
      if (idx < 0 || target < 0 || target >= prev.length) return prev
      const next = [...prev]
      const [moved] = next.splice(idx, 1)
      next.splice(target, 0, moved)
      return next
    })
  }

  const persistOrder = async (mode: 'draft' | 'publish') => {
    setError(null)
    setFlash(null)
    setSavingOrder(true)
    try {
      const url =
        mode === 'draft'
          ? '/api/globals/testimonial-order?draft=true'
          : '/api/globals/testimonial-order'
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order: workOrder,
          _status: mode === 'publish' ? 'published' : 'draft',
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not save testimonial order.')
        return
      }
      setSavedDraftOrder([...workOrder])
      if (mode === 'publish') {
        setPublishedOrder([...workOrder])
        setFlash('Testimonial order published. About and What our Partners Say now use this order.')
      } else {
        setFlash('Draft testimonial order saved. Visitors still see the published order.')
      }
      router.refresh()
    } finally {
      setSavingOrder(false)
    }
  }

  const discardOrderChanges = async () => {
    setError(null)
    setFlash(null)
    setSavingOrder(true)
    try {
      await fetch('/api/globals/testimonial-order?draft=true', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order: publishedOrder,
          _status: 'published',
        }),
      })
      setWorkOrder([...publishedOrder])
      setSavedDraftOrder([...publishedOrder])
      setFlash('Order changes discarded and reset to the published order.')
      router.refresh()
    } finally {
      setSavingOrder(false)
    }
  }

  const updateDraft = (patch: Partial<TestimonialEditorItem>) => {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            ...patch,
            hasPendingChanges: prev.hasLive || prev.hasPendingChanges,
          }
        : prev,
    )
  }

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !draft || !canEdit) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPEG, PNG or WebP image for the cover.')
      return
    }
    setError(null)
    setUploadingCover(true)
    try {
      const alt =
        draft.coverAlt.trim() || `Video testimonial from ${draft.organisationName || 'a partner'}`
      const form = new FormData()
      form.append('_payload', JSON.stringify({ alt }))
      form.append('file', file)
      const res = await fetch('/api/media', { method: 'POST', body: form })
      const body = (await res.json().catch(() => ({}))) as {
        doc?: { id?: string; url?: string }
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok || !body.doc?.id) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not upload the cover image.')
        return
      }
      updateDraft({
        coverId: String(body.doc.id),
        coverUrl: (body.doc.url ?? '').replace(/\/+$/, ''),
      })
    } finally {
      setUploadingCover(false)
    }
  }

  const persistTestimonial = async (mode: 'draft' | 'publish') => {
    if (!draft) return
    setError(null)
    setFlash(null)
    setSaving(true)
    try {
      const isNew = !draft.id
      const base = isNew ? '/api/testimonials' : `/api/testimonials/${draft.id}`
      const url = mode === 'draft' && !isNew ? `${base}?draft=true` : base
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organisation: draft.organisationId || undefined,
          product: draft.productId || null,
          type: draft.type,
          // FR-TS-3: preserve quote verbatim without trimming or rewriting.
          quote: draft.quote,
          reviewState: draft.reviewState,
          reviewNote: draft.reviewNote || null,
          sortOrder: draft.sortOrder,
          ...(draft.type === 'video'
            ? {
                speakerName: draft.speakerName || null,
                speakerRole: draft.speakerRole || null,
                youtubeUrl: draft.youtubeUrl,
                duration: draft.duration,
                cover: draft.coverId || null,
                coverAlt: draft.coverAlt || null,
                transcript: draft.transcript || null,
                captionsOnYouTube: draft.captionsOnYouTube,
              }
            : {}),
          _status: mode === 'publish' ? 'published' : 'draft',
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        doc?: { id?: string; updatedAt?: string }
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok || !body.doc?.id) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not save testimonial.')
        return
      }
      const savedId = String(body.doc.id)
      const saved: TestimonialEditorItem = {
        ...draft,
        youtubeId:
          draft.type === 'video' ? (parseYouTubeId(draft.youtubeUrl) ?? '') : draft.youtubeId,
        duration:
          draft.type === 'video' ? (normaliseDuration(draft.duration) ?? '') : draft.duration,
        id: savedId,
        status: mode === 'publish' ? 'published' : 'draft',
        hasLive: mode === 'publish' ? true : draft.hasLive,
        hasPendingChanges: mode === 'draft' && draft.hasLive,
        updatedAt: body.doc.updatedAt ?? new Date().toISOString(),
      }
      setDraft(saved)
      setSelectedId(savedId)
      setItems((prev) => {
        const exists = prev.some((t) => t.id === savedId)
        return exists ? prev.map((t) => (t.id === savedId ? saved : t)) : [...prev, saved]
      })
      if (isNew) {
        setWorkOrder((prev) => (prev.includes(savedId) ? prev : [...prev, savedId]))
        setSavedDraftOrder((prev) => (prev.includes(savedId) ? prev : [...prev, savedId]))
      }
      setFlash(
        mode === 'publish'
          ? 'Testimonial published on About and What our Partners Say.'
          : 'Draft testimonial saved. Visitors do not see it until published.',
      )
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const discardTestimonialChanges = async () => {
    if (!draft?.id || !draft.hasLive || !canEdit) return
    setError(null)
    setFlash(null)
    setSaving(true)
    try {
      const liveRes = await fetch(`/api/testimonials/${draft.id}?draft=false&depth=1`)
      const live = (await liveRes.json().catch(() => null)) as Record<string, unknown> | null
      if (!liveRes.ok || !live) {
        setError('Could not load published testimonial to restore.')
        return
      }
      const orgObj =
        live.organisation && typeof live.organisation === 'object'
          ? (live.organisation as { id?: string; name?: string })
          : null
      const prodObj =
        live.product && typeof live.product === 'object'
          ? (live.product as { id?: string; name?: string })
          : null
      const coverObj =
        live.cover && typeof live.cover === 'object'
          ? (live.cover as { id?: string; url?: string })
          : null
      const liveText = (key: string) => (typeof live[key] === 'string' ? (live[key] as string) : '')
      const liveVideo = {
        type: (live.type === 'video' ? 'video' : 'quote') as TestimonialKind,
        speakerName: liveText('speakerName'),
        speakerRole: liveText('speakerRole'),
        youtubeUrl: liveText('youtubeUrl'),
        youtubeId: liveText('youtubeId'),
        duration: liveText('duration'),
        coverId: coverObj?.id ? String(coverObj.id) : liveText('cover'),
        coverUrl: (coverObj?.url ?? '').replace(/\/+$/, ''),
        coverAlt: liveText('coverAlt'),
        transcript: liveText('transcript'),
        captionsOnYouTube: Boolean(live.captionsOnYouTube),
      }
      const orgId = orgObj?.id ? String(orgObj.id) : String(live.organisation ?? '')
      const prodId = prodObj?.id ? String(prodObj.id) : typeof live.product === 'string' ? live.product : ''

      await fetch(`/api/testimonials/${draft.id}?draft=true`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organisation: orgId,
          product: prodId || null,
          quote: typeof live.quote === 'string' ? live.quote : '',
          reviewState: live.reviewState === 'approved' ? 'approved' : 'check',
          reviewNote: typeof live.reviewNote === 'string' ? live.reviewNote : null,
          type: liveVideo.type,
          speakerName: liveVideo.speakerName || null,
          speakerRole: liveVideo.speakerRole || null,
          youtubeUrl: liveVideo.youtubeUrl,
          duration: liveVideo.duration,
          cover: liveVideo.coverId || null,
          coverAlt: liveVideo.coverAlt || null,
          transcript: liveVideo.transcript || null,
          captionsOnYouTube: liveVideo.captionsOnYouTube,
          _status: 'published',
        }),
      })

      const orgOption = organisations.find((o) => o.id === orgId)
      const restored: TestimonialEditorItem = {
        ...draft,
        organisationId: orgId,
        organisationName: orgObj?.name ?? orgOption?.name ?? draft.organisationName,
        organisationLogoUrl: orgOption?.logoUrl ?? draft.organisationLogoUrl,
        productId: prodId,
        productName: prodObj?.name ?? '',
        quote: typeof live.quote === 'string' ? live.quote : '',
        reviewState: live.reviewState === 'approved' ? 'approved' : 'check',
        reviewNote: typeof live.reviewNote === 'string' ? live.reviewNote : '',
        ...liveVideo,
        hasPendingChanges: false,
      }
      setDraft(restored)
      setItems((prev) => prev.map((t) => (t.id === restored.id ? restored : t)))
      setFlash('Draft changes discarded.')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const toggleArchive = async (archive: boolean) => {
    if (!draft?.id || !canArchive) return
    setError(null)
    setFlash(null)
    setSaving(true)
    try {
      const res = await fetch(`/api/testimonials/${draft.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ archived: archive }),
      })
      if (!res.ok) {
        const b = (await res.json().catch(() => ({}))) as { message?: string }
        setError(b.message ?? 'Could not update archive status.')
        return
      }
      const next: TestimonialEditorItem = { ...draft, archived: archive }
      setDraft(next)
      setItems((prev) => prev.map((t) => (t.id === next.id ? next : t)))
      setFlash(
        archive
          ? 'Archived. It no longer shows anywhere on the site.'
          : 'Restored and eligible to show on the site again.',
      )
      router.refresh()
    } finally {
      setSaving(false)
      setConfirmMode(null)
    }
  }

  const deleteDraft = async () => {
    if (!draft?.id || draft.hasLive || !canEdit) return
    setError(null)
    setFlash(null)
    setSaving(true)
    try {
      const res = await fetch(`/api/testimonials/${draft.id}`, { method: 'DELETE' })
      if (!res.ok) {
        const b = (await res.json().catch(() => ({}))) as { message?: string }
        setError(b.message ?? 'Could not delete draft testimonial.')
        return
      }
      const deletedId = draft.id
      setItems((prev) => prev.filter((t) => t.id !== deletedId))
      setWorkOrder((prev) => prev.filter((id) => id !== deletedId))
      setSavedDraftOrder((prev) => prev.filter((id) => id !== deletedId))
      setPublishedOrder((prev) => prev.filter((id) => id !== deletedId))
      setSelectedId('')
      setDraft(null)
      setFlash('Draft testimonial deleted.')
      router.refresh()
    } finally {
      setSaving(false)
      setConfirmMode(null)
    }
  }

  const isVideo = draft?.type === 'video'
  const publishProblems = draft
    ? [
        !draft.organisationId ? 'Choose the institution the quote is attributed to.' : '',
        !isVideo && !draft.quote.trim() ? 'Add the quote text.' : '',
        draft.reviewState === 'check'
          ? 'Set Wording check to "Approved by the institution" before publishing.'
          : '',
        ...(isVideo ? videoProblems(draft) : []),
      ].filter(Boolean)
    : []
  const linkText = !draftYouTubeUrl.trim()
    ? 'Paste the page address of the video on YouTube. It plays here, from YouTube.'
    : draftYouTubeId
      ? shownYtInfo?.available === false
        ? 'YouTube says this video is not available. Check it is public or unlisted, and that embedding is allowed.'
        : 'Recognised YouTube video. It loads only when a visitor presses Play.'
      : 'Not a YouTube link. Use https://www.youtube.com/watch?v=…, https://youtu.be/…, https://www.youtube.com/shorts/… or https://www.youtube.com/embed/….'
  const previewCover =
    draft?.coverUrl || (draftYouTubeId ? youtubeThumbnailUrl(draftYouTubeId) : '')

  const editorPill = draft ? statusPillInfo(draft) : null
  const isLocked = !canEdit || Boolean(draft?.archived)

  return (
    <div className="c-adm-testimonials">
      <AdminPageHeader
        breadcrumbs={[{ label: 'Content', href: '/admin' }, { label: 'Testimonials' }]}
        title="Testimonials"
        intro="Keep quotes exactly as each institution approved them. Drafts are private; visitors only see published testimonials, in the published order. Video testimonials appear on About and What our Partners Say once one is published."
        helpGuide="testimonials"
        actions={
          canEdit ? (
            <>
              <Button variant="primary" onClick={() => startCreate('quote')}>
                + Add a written testimonial
              </Button>
              <Button variant="secondary" onClick={() => startCreate('video')}>
                + Add a video testimonial
              </Button>
            </>
          ) : null
        }
      />

      {flash ? (
        <p className="c-adm-testimonials__flash" role="status">
          {flash}
        </p>
      ) : null}
      {error ? (
        <p className="c-adm-testimonials__error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="c-adm-testimonials__split">
        <FieldCard
          title="Order on the site"
          headingId="testimonials-order-heading"
          headerRight={<Pill tone={orderPill.tone}>{orderPill.label}</Pill>}
        >
          <p className="c-adm-testimonials__hint">
            {hasDraftOrderVsLive || hasUnsavedOrderWork
              ? 'Visitors still see the published order until you publish this order.'
              : 'The site shows approved testimonials in this order. Drafts and archived entries are listed here but never shown publicly.'}
          </p>

          <div className="c-adm-testimonials__order-controls">
            <label className="c-adm-testimonials__check">
              <input
                type="checkbox"
                checked={showArchived}
                onChange={(e) => setShowArchived(e.target.checked)}
              />
              <span>Show archived</span>
            </label>
            <div className="c-adm-testimonials__order-actions">
              {hasDraftOrderVsLive || hasUnsavedOrderWork ? (
                <Button
                  variant="quiet"
                  size="sm"
                  disabled={!canEdit || savingOrder}
                  onClick={() => void discardOrderChanges()}
                >
                  Discard order changes
                </Button>
              ) : null}
              <Button
                variant="secondary"
                size="sm"
                disabled={!canEdit || !hasUnsavedOrderWork || savingOrder}
                onClick={() => void persistOrder('draft')}
              >
                Save order
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={
                  !canPublish || (!hasDraftOrderVsLive && !hasUnsavedOrderWork) || savingOrder
                }
                onClick={() => void persistOrder('publish')}
              >
                Publish order
              </Button>
            </div>
          </div>

          {visibleOrderIds.length === 0 ? (
            <EmptyState
              title="No testimonials yet"
              text="Add a written or video testimonial to queue it for approval and site ordering."
            />
          ) : (
            <ol className="c-adm-testimonials__list">
              {visibleOrderIds.map((id, idx) => {
                const item = items.find((t) => t.id === id)
                if (!item) return null
                const pill = statusPillInfo(item)
                const isSelected = selectedId === item.id
                return (
                  <li
                    key={item.id}
                    className={`c-adm-testimonials__row${isSelected ? ' c-adm-testimonials__row--selected' : ''}`}
                  >
                    <span className="c-adm-testimonials__rank">{idx + 1}</span>
                    <div className="c-adm-testimonials__row-main">
                      <button
                        type="button"
                        className="c-adm-testimonials__row-open"
                        onClick={() => openItem(item)}
                      >
                        <strong>{item.organisationName || 'Untitled organisation'}</strong>
                        <span className="c-adm-testimonials__row-meta">
                          {item.productName || 'SAMS Global'} ·{' '}
                          {item.type === 'video' ? 'Video' : 'Written quote'}
                        </span>
                      </button>
                      <Pill tone={pill.tone}>{pill.label}</Pill>
                    </div>
                    <div className="c-adm-testimonials__row-move">
                      <Button
                        variant="quiet"
                        size="sm"
                        aria-label={`Move ${item.organisationName || 'testimonial'} up`}
                        disabled={!canEdit || idx === 0}
                        onClick={() => moveInOrder(item.id, -1)}
                      >
                        ↑
                      </Button>
                      <Button
                        variant="quiet"
                        size="sm"
                        aria-label={`Move ${item.organisationName || 'testimonial'} down`}
                        disabled={!canEdit || idx === visibleOrderIds.length - 1}
                        onClick={() => moveInOrder(item.id, 1)}
                      >
                        ↓
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ol>
          )}
        </FieldCard>

        <div className="c-adm-testimonials__editor-col">
          {!draft ? (
            <FieldCard title="Select a testimonial" headingId="testimonial-empty-heading">
              <EmptyState
                title="Pick a testimonial from the list"
                text="Select any entry to read the verbatim quote, preview how it displays publicly, or publish changes."
              />
            </FieldCard>
          ) : (
            <FieldCard
              title={
                draft.organisationName ||
                (isVideo ? 'New video testimonial' : 'New written testimonial')
              }
              headingId="testimonial-editor-heading"
              headerRight={
                editorPill ? <Pill tone={editorPill.tone}>{editorPill.label}</Pill> : undefined
              }
            >
              <div className="c-adm-testimonials__ed-actions">
                {draft.hasLive && draft.hasPendingChanges && !draft.archived ? (
                  <Button
                    variant="quiet"
                    size="sm"
                    disabled={!canEdit || saving}
                    onClick={() => void discardTestimonialChanges()}
                  >
                    Discard changes
                  </Button>
                ) : null}
                {!draft.archived ? (
                  <>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={!canEdit || saving}
                      onClick={() => void persistTestimonial('draft')}
                    >
                      Save draft
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      aria-pressed={previewOpen}
                      onClick={() => setPreviewOpen((p) => !p)}
                    >
                      {previewOpen ? 'Hide preview' : 'Preview'}
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={!canPublish || publishProblems.length > 0 || saving}
                      onClick={() => void persistTestimonial('publish')}
                    >
                      Publish
                    </Button>
                  </>
                ) : null}
                {canArchive && !draft.archived && draft.hasLive ? (
                  <Button
                    variant="quiet"
                    size="sm"
                    disabled={saving}
                    onClick={() => setConfirmMode('archive')}
                  >
                    Archive
                  </Button>
                ) : null}
                {canArchive && draft.archived ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={saving}
                    onClick={() => setConfirmMode('restore')}
                  >
                    Restore
                  </Button>
                ) : null}
                {canEdit && draft.id && !draft.hasLive && !draft.archived ? (
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={saving}
                    onClick={() => setConfirmMode('delete')}
                  >
                    Delete draft
                  </Button>
                ) : null}
              </div>

              {!canArchive && (draft.archived || draft.hasLive) ? (
                <p className="c-adm-testimonials__hint">
                  Only an administrator with Archive access can archive or restore published testimonials.
                </p>
              ) : null}

              {publishProblems.length > 0 && !draft.archived ? (
                <div className="c-adm-testimonials__problems" role="status">
                  <strong>Before publishing:</strong>
                  <ul>
                    {publishProblems.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <fieldset className="c-adm-testimonials__kind" disabled={isLocked}>
                <legend className="c-adm-testimonials__hint">Type</legend>
                <label className="c-adm-testimonials__check">
                  <input
                    type="radio"
                    name="testimonial-kind"
                    value="quote"
                    checked={!isVideo}
                    onChange={() => updateDraft({ type: 'quote' })}
                  />
                  <span>Written quote</span>
                </label>
                <label className="c-adm-testimonials__check">
                  <input
                    type="radio"
                    name="testimonial-kind"
                    value="video"
                    checked={isVideo}
                    onChange={() => updateDraft({ type: 'video' })}
                  />
                  <span>Video</span>
                </label>
              </fieldset>

              <div className="c-adm-testimonials__grid2">
                <label className="c-adm-testimonials__field">
                  <span className="c-adm-testimonials__label">Institution (attribution)</span>
                  <select
                    className="c-adm-testimonials__select"
                    value={draft.organisationId}
                    disabled={isLocked}
                    onChange={(e) => {
                      const chosen = organisations.find((o) => o.id === e.target.value)
                      updateDraft({
                        organisationId: e.target.value,
                        organisationName: chosen?.name ?? '',
                        organisationLogoUrl: chosen?.logoUrl ?? '',
                      })
                    }}
                  >
                    {organisations.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="c-adm-testimonials__field">
                  <span className="c-adm-testimonials__label">Product</span>
                  <select
                    className="c-adm-testimonials__select"
                    value={draft.productId}
                    disabled={isLocked}
                    onChange={(e) => {
                      const chosen = products.find((p) => p.id === e.target.value)
                      updateDraft({
                        productId: e.target.value,
                        productName: chosen?.name ?? '',
                      })
                    }}
                  >
                    <option value="">SAMS Global (general)</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="c-adm-testimonials__field c-adm-testimonials__full">
                  <span className="c-adm-testimonials__label">Wording check</span>
                  <select
                    className="c-adm-testimonials__select"
                    value={draft.reviewState}
                    disabled={isLocked}
                    onChange={(e) =>
                      updateDraft({
                        reviewState: e.target.value === 'approved' ? 'approved' : 'check',
                      })
                    }
                  >
                    <option value="approved">Approved by the institution</option>
                    <option value="check">Open review query (draft only until approved)</option>
                  </select>
                </label>

                {draft.reviewState === 'check' || draft.reviewNote ? (
                  <label className="c-adm-testimonials__field c-adm-testimonials__full">
                    <span className="c-adm-testimonials__label">
                      Private review note (admin only, never shown on the site)
                    </span>
                    <input
                      type="text"
                      className="c-adm-testimonials__input"
                      value={draft.reviewNote}
                      disabled={isLocked}
                      onChange={(e) => updateDraft({ reviewNote: e.target.value })}
                    />
                  </label>
                ) : null}

                <label className="c-adm-testimonials__field c-adm-testimonials__full">
                  <span className="c-adm-testimonials__label">
                    {isVideo
                      ? 'Short quote shown with the video (optional)'
                      : 'Quote (stored verbatim)'}
                  </span>
                  <textarea
                    className="c-adm-testimonials__textarea"
                    rows={isVideo ? 3 : 5}
                    value={draft.quote}
                    disabled={isLocked}
                    onChange={(e) => updateDraft({ quote: e.target.value })}
                  />
                  <span className="c-adm-testimonials__hint">
                    {isVideo
                      ? 'Take it word for word from the video.'
                      : 'Saved exactly as typed without trimming spaces or changing quotation marks.'}
                  </span>
                </label>
              </div>

              {isVideo ? (
                <div className="c-adm-testimonials__video">
                  <div className="c-adm-testimonials__grid2">
                    <label className="c-adm-testimonials__field">
                      <span className="c-adm-testimonials__label">
                        Speaker name <span className="c-adm-testimonials__hint">optional</span>
                      </span>
                      <input
                        type="text"
                        className="c-adm-testimonials__input"
                        value={draft.speakerName}
                        disabled={isLocked}
                        onChange={(e) => updateDraft({ speakerName: e.target.value })}
                      />
                    </label>
                    <label className="c-adm-testimonials__field">
                      <span className="c-adm-testimonials__label">
                        Speaker role <span className="c-adm-testimonials__hint">optional</span>
                      </span>
                      <input
                        type="text"
                        className="c-adm-testimonials__input"
                        value={draft.speakerRole}
                        disabled={isLocked}
                        onChange={(e) => updateDraft({ speakerRole: e.target.value })}
                      />
                    </label>

                    <label className="c-adm-testimonials__field c-adm-testimonials__full">
                      <span className="c-adm-testimonials__label">YouTube link</span>
                      <input
                        type="url"
                        className="c-adm-testimonials__input"
                        value={draft.youtubeUrl}
                        placeholder="https://www.youtube.com/watch?v=…"
                        aria-invalid={Boolean(draft.youtubeUrl.trim()) && !draftYouTubeId}
                        aria-describedby="testimonial-youtube-help"
                        disabled={isLocked}
                        onChange={(e) => updateDraft({ youtubeUrl: e.target.value })}
                      />
                      <span
                        id="testimonial-youtube-help"
                        className={
                          draft.youtubeUrl.trim() && !draftYouTubeId
                            ? 'c-adm-testimonials__field-error'
                            : 'c-adm-testimonials__hint'
                        }
                      >
                        {linkText}
                      </span>
                    </label>

                    {draftYouTubeId ? (
                      <div className="c-adm-testimonials__yt c-adm-testimonials__full">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={youtubeThumbnailUrl(draftYouTubeId)}
                          alt=""
                          className="c-adm-testimonials__yt-thumb"
                        />
                        <div className="c-adm-testimonials__yt-text">
                          <strong>{shownYtInfo?.title ?? 'YouTube video'}</strong>
                          <span className="c-adm-testimonials__hint">
                            {shownYtInfo?.authorName
                              ? `${shownYtInfo.authorName} · ID ${draftYouTubeId}`
                              : `ID ${draftYouTubeId}`}
                          </span>
                        </div>
                      </div>
                    ) : null}

                    <label className="c-adm-testimonials__field">
                      <span className="c-adm-testimonials__label">
                        Video length <span className="c-adm-testimonials__hint">optional</span>
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        className="c-adm-testimonials__input"
                        value={draft.duration}
                        placeholder="2:14"
                        disabled={isLocked}
                        onChange={(e) => updateDraft({ duration: e.target.value })}
                      />
                      <span className="c-adm-testimonials__hint">Shown on the play button.</span>
                    </label>

                    <div className="c-adm-testimonials__field">
                      <label className="c-adm-testimonials__label" htmlFor="testimonial-cover">
                        Cover image (recommended)
                      </label>
                      <input
                        id="testimonial-cover"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="c-adm-testimonials__file"
                        disabled={isLocked || uploadingCover}
                        onChange={(e) => void handleCoverUpload(e)}
                      />
                      <span className="c-adm-testimonials__hint">
                        {uploadingCover
                          ? 'Uploading…'
                          : draft.coverId
                            ? 'Cover image added.'
                            : 'JPEG, PNG or WebP, 16:9 works best. Without one, the YouTube thumbnail is used.'}
                      </span>
                      {draft.coverId && !isLocked ? (
                        <Button
                          variant="quiet"
                          size="sm"
                          onClick={() => updateDraft({ coverId: '', coverUrl: '' })}
                        >
                          Use the YouTube thumbnail instead
                        </Button>
                      ) : null}
                    </div>

                    <label className="c-adm-testimonials__field c-adm-testimonials__full">
                      <span className="c-adm-testimonials__label">
                        Cover image alternative text
                      </span>
                      <input
                        type="text"
                        className="c-adm-testimonials__input"
                        value={draft.coverAlt}
                        disabled={isLocked}
                        onChange={(e) => updateDraft({ coverAlt: e.target.value })}
                      />
                      <span className="c-adm-testimonials__hint">
                        Describe the cover, whether it is your upload or the YouTube thumbnail.
                      </span>
                    </label>

                    <label className="c-adm-testimonials__field c-adm-testimonials__full">
                      <span className="c-adm-testimonials__label">Transcript (required)</span>
                      <textarea
                        className="c-adm-testimonials__textarea"
                        rows={5}
                        value={draft.transcript}
                        disabled={isLocked}
                        onChange={(e) => updateDraft({ transcript: e.target.value })}
                      />
                      <span className="c-adm-testimonials__hint">
                        Shown under the video as “Read the transcript”.
                      </span>
                    </label>

                    <label className="c-adm-testimonials__check c-adm-testimonials__full">
                      <input
                        type="checkbox"
                        checked={draft.captionsOnYouTube}
                        disabled={isLocked}
                        onChange={(e) => updateDraft({ captionsOnYouTube: e.target.checked })}
                      />
                      <span>Captions are switched on for this video on YouTube</span>
                    </label>
                  </div>
                </div>
              ) : null}

              {previewOpen && isVideo ? (
                <div className="c-adm-testimonials__preview">
                  <p className="c-adm-testimonials__hint">
                    Preview
                    {draft.hasLive && !draft.hasPendingChanges
                      ? ' (published version)'
                      : ' (your changes, not yet visible to visitors)'}
                  </p>
                  <div className="c-adm-testimonials__pv-player">
                    {previewPlaying && draftYouTubeId ? (
                      <iframe
                        src={youtubeEmbedUrl(draftYouTubeId)}
                        title="Preview video"
                        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                      />
                    ) : (
                      <>
                        {previewCover ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={previewCover} alt={draft.coverAlt} />
                        ) : null}
                        {draftYouTubeId ? (
                          <button
                            type="button"
                            className="c-adm-testimonials__pv-play"
                            aria-label="Play preview video"
                            onClick={() => setPreviewPlaying(true)}
                          >
                            <span aria-hidden="true">
                              <svg width="24" height="24" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z" fill="currentColor" />
                              </svg>
                            </span>
                          </button>
                        ) : null}
                      </>
                    )}
                  </div>
                  <p className="c-adm-testimonials__pv-caption">
                    <strong>{draft.organisationName || 'Institution'}</strong>{' '}
                    <Pill tone="info">{draft.productName || 'SAMS Global'}</Pill>
                  </p>
                </div>
              ) : null}

              {previewOpen && !isVideo ? (
                <figure className="c-adm-testimonials__preview">
                  <div className="c-adm-testimonials__preview-top">
                    {draft.organisationLogoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={draft.organisationLogoUrl}
                        alt={draft.organisationName}
                        className="c-adm-testimonials__preview-logo"
                      />
                    ) : (
                      <span className="c-adm-testimonials__hint">{draft.organisationName}</span>
                    )}
                    <Pill tone="info">{draft.productName || 'SAMS Global'}</Pill>
                  </div>
                  <blockquote className="c-adm-testimonials__preview-quote">
                    <p>{draft.quote}</p>
                  </blockquote>
                  <figcaption className="c-adm-testimonials__preview-author">
                    {draft.organisationName}
                  </figcaption>
                </figure>
              ) : null}
            </FieldCard>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmMode === 'archive'}
        title="Archive this testimonial?"
        text="It disappears from About and What our Partners Say straight away. It stays here as Archived so an administrator can restore it."
        confirmLabel="Archive testimonial"
        tone="danger"
        onConfirm={() => void toggleArchive(true)}
        onCancel={() => setConfirmMode(null)}
      />

      <ConfirmDialog
        open={confirmMode === 'restore'}
        title="Restore this testimonial?"
        text="It will be unarchived and eligible to show in the published site order."
        confirmLabel="Restore testimonial"
        onConfirm={() => void toggleArchive(false)}
        onCancel={() => setConfirmMode(null)}
      />

      <ConfirmDialog
        open={confirmMode === 'delete'}
        title="Delete draft testimonial?"
        text="This unpublished draft has never gone live and will be permanently removed."
        confirmLabel="Delete draft"
        tone="danger"
        onConfirm={() => void deleteDraft()}
        onCancel={() => setConfirmMode(null)}
      />
    </div>
  )
}
