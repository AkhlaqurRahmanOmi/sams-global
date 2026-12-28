'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type ChangeEvent, type ClipboardEvent, useMemo, useRef, useState } from 'react'

import type { PublicPreviewCard } from '@/lib/preview-cards-data'
import type { CardTargetCollection } from '@/lib/previews/destination'
import {
  convertPastedHtml,
  convertPastedPlainText,
  markdownToLexical,
} from '@/lib/richtext/paste'

import { Button } from '../atoms/Button'
import { Pill, type PillTone } from '../atoms/Pill'
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog'
import { CropPreview } from '../molecules/CropPreview'
import { FocalPointPicker } from '../molecules/FocalPointPicker'
import { RichTextBar } from '../molecules/RichTextBar'
import { AdminPageHeader } from '../organisms/AdminPageHeader'
import { PreviewBridgeFrame } from '../organisms/PreviewBridge'

export type PreviewCardEditorItem = {
  id: string
  name: string
  eyebrow: string
  title: string
  subtitle: string
  details: string
  bodyMarkdown: string
  imageId: string | null
  imageUrl: string
  imageAlt: string
  cropX: number
  cropY: number
  cropZoom: number
  buttonLabel: string
  linkType: 'internal' | 'external'
  internalTarget: string
  externalUrl: string
  showOnHome: boolean
  showOnPages: string[]
  sortOrder: number
  archived: boolean
  status: 'draft' | 'published'
  hasLive: boolean
}

export type MediaPhotoOption = {
  id: string
  label: string
  alt: string
  url: string
}

export type TargetDestinationOption = {
  value: string
  relationTo: CardTargetCollection
  id: string
  label: string
  isLive: boolean
}

type Props = {
  initialCards: PreviewCardEditorItem[]
  initialSelectedId: string
  photos: MediaPhotoOption[]
  destinations: TargetDestinationOption[]
  pageOptions: Array<{ label: string; value: string }>
  canEdit: boolean
  canPublish: boolean
}

function emptyCard(count: number): PreviewCardEditorItem {
  return {
    id: '',
    name: 'New preview card',
    eyebrow: '',
    title: '',
    subtitle: '',
    details: '',
    bodyMarkdown: '',
    imageId: null,
    imageUrl: '',
    imageAlt: '',
    cropX: 50,
    cropY: 50,
    cropZoom: 1,
    buttonLabel: 'Learn more',
    linkType: 'internal',
    internalTarget: '',
    externalUrl: '',
    showOnHome: false,
    showOnPages: [],
    sortOrder: count,
    archived: false,
    status: 'draft',
    hasLive: false,
  }
}

/** Status labels as drawn in `Admin-CustomPreviews.dc.html` (statusOf). */
function statusPill(c: PreviewCardEditorItem, dirty = false): { label: string; tone: PillTone } {
  if (c.archived) return { label: 'Archived', tone: 'archived' }
  if (dirty) return { label: 'Unsaved changes', tone: 'review' }
  if (!c.hasLive) return { label: 'Draft, not published', tone: 'pending' }
  if (c.status === 'draft') return { label: 'Draft saved', tone: 'pending' }
  return { label: 'Published', tone: 'published' }
}

function whereLabel(c: PreviewCardEditorItem, pageLabel: (v: string) => string): string {
  const parts: string[] = []
  if (c.showOnHome) parts.push('Homepage')
  for (const page of c.showOnPages) parts.push(pageLabel(page))
  return parts.length ? parts.join(' and ') : 'Not placed'
}

const NEW_PAGE = '__new'

/** Preview cards manager with focal point picker, phone crop, and live preview (spec 19 AD-3, Task C3). */
export function PreviewCardsClient({
  initialCards,
  initialSelectedId,
  photos: initialPhotos,
  destinations,
  pageOptions,
  canEdit,
  canPublish,
}: Props) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  const [cards, setCards] = useState<PreviewCardEditorItem[]>(initialCards)
  const [photos, setPhotos] = useState<MediaPhotoOption[]>(initialPhotos)
  const [selectedId, setSelectedId] = useState<string>(initialSelectedId)
  const [draft, setDraft] = useState<PreviewCardEditorItem>(() => {
    if (initialSelectedId === '__new__') return emptyCard(initialCards.length)
    return initialCards.find((c) => c.id === initialSelectedId) ?? initialCards[0] ?? emptyCard(0)
  })
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmArchive, setConfirmArchive] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const detailsRef = useRef<HTMLTextAreaElement>(null)

  const selectCard = (c: PreviewCardEditorItem) => {
    setSelectedId(c.id)
    setDraft(c)
    setError(null)
    setFlash(null)
  }

  const startCreate = () => {
    if (!canEdit) return
    setSelectedId('__new__')
    setDraft(emptyCard(cards.length))
    setError(null)
    setFlash(null)
  }

  const handleBodyPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const html = e.clipboardData?.getData('text/html')
    const plain = e.clipboardData?.getData('text/plain')
    if (!html && !plain) return
    const converted = html ? convertPastedHtml(html) : convertPastedPlainText(plain ?? '')
    if (!converted) return
    e.preventDefault()
    const el = e.currentTarget
    const start = el.selectionStart
    const end = el.selectionEnd
    setDraft((d) => ({
      ...d,
      bodyMarkdown: `${d.bodyMarkdown.slice(0, start)}${converted}${d.bodyMarkdown.slice(end)}`,
    }))
  }

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !canEdit) return
    setError(null)
    setUploading(true)
    try {
      const alt = draft.imageAlt.trim() || draft.title.trim() || draft.name.trim() || 'Preview photo'
      const form = new FormData()
      form.append('_payload', JSON.stringify({ alt }))
      form.append('file', file)
      const res = await fetch('/api/media', { method: 'POST', body: form })
      const body = (await res.json().catch(() => ({}))) as {
        doc?: { id?: string; url?: string; alt?: string; filename?: string }
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok || !body.doc?.id) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not upload photo.')
        return
      }
      const added: MediaPhotoOption = {
        id: String(body.doc.id),
        label: body.doc.filename ?? file.name,
        alt: body.doc.alt ?? alt,
        url: (body.doc.url ?? '').replace(/\/+$/, ''),
      }
      setPhotos((prev) => [added, ...prev])
      setDraft((d) => ({
        ...d,
        imageId: added.id,
        imageUrl: added.url,
        imageAlt: added.alt,
      }))
      setFlash('Photo uploaded to media library.')
    } finally {
      setUploading(false)
    }
  }

  const chosenDestination = destinations.find((d) => d.value === draft.internalTarget) ?? null
  const destinationProblem =
    draft.linkType === 'external'
      ? !/^https:\/\/\S+/.test(draft.externalUrl.trim())
        ? 'Enter a full web address starting https://.'
        : ''
      : !draft.internalTarget || draft.internalTarget === NEW_PAGE
        ? 'Choose the page the button goes to.'
        : !chosenDestination
          ? 'The button’s page no longer exists. Choose another.'
          : !chosenDestination.isLive
            ? 'The button’s page isn’t published yet, so the link would be broken. Publish that page first, or choose another.'
            : ''

  // Wording and order from the artboard's problems().
  const publishProblems = [
    !draft.title.trim() ? 'Add a heading.' : '',
    !draft.buttonLabel.trim() ? 'Add a button label.' : '',
    draft.imageId && !draft.imageAlt.trim() ? 'Add alternative text for the uploaded photo.' : '',
    destinationProblem,
    !draft.showOnHome && draft.showOnPages.length === 0 ? 'Choose where the card appears.' : '',
  ].filter(Boolean)

  const saved = cards.find((c) => c.id === draft.id) ?? null
  const dirty = !saved || JSON.stringify(saved) !== JSON.stringify(draft)
  const destNote =
    draft.linkType !== 'internal'
      ? null
      : draft.internalTarget === NEW_PAGE
        ? {
            text: 'The page doesn’t exist yet. Save this card as a draft, create the page, publish it, then come back and choose it here.',
            create: true,
          }
        : chosenDestination && !chosenDestination.isLive
          ? {
              text: 'That page is still a draft. You can save this card as a draft now; it can be published once the page is.',
              create: false,
            }
          : null
  const pageLabel = (value: string) => pageOptions.find((o) => o.value === value)?.label ?? value

  const livePreviewCard: PublicPreviewCard = useMemo(
    () => ({
      id: draft.id || 'preview',
      eyebrow: draft.eyebrow.trim() || null,
      title: draft.title.trim() || 'Untitled preview card',
      subtitle: draft.subtitle.trim() || null,
      details: draft.details
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      body: (markdownToLexical(draft.bodyMarkdown) ?? null) as PublicPreviewCard['body'],
      image: draft.imageUrl
        ? {
            src: draft.imageUrl.replace(/\/+$/, ''),
            width: 1440,
            height: 960,
            alt: draft.imageAlt.trim() || draft.title.trim() || 'Preview photo',
          }
        : null,
      crop: {
        x: draft.cropX,
        y: draft.cropY,
        zoom: draft.cropZoom,
      },
      buttonLabel: draft.buttonLabel.trim() || 'Learn more',
      href: draft.linkType === 'external' ? draft.externalUrl || '#' : '#preview',
      external: draft.linkType === 'external',
    }),
    [draft],
  )

  const persist = async (mode: 'draft' | 'publish' | 'archive' | 'restore') => {
    setError(null)
    setFlash(null)
    if (mode === 'publish' && publishProblems.length > 0) {
      setError(`Not published: ${publishProblems.join(' ')}`)
      return
    }
    setSaving(true)
    try {
      if (draft.imageId && draft.imageAlt.trim()) {
        await fetch(`/api/media/${draft.imageId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ alt: draft.imageAlt.trim() }),
        }).catch(() => null)
      }

      const isNew = !draft.id
      const base = isNew ? '/api/preview-cards' : `/api/preview-cards/${draft.id}`
      const url = mode === 'draft' && !isNew ? `${base}?draft=true` : base
      const targetStatus =
        mode === 'publish' ? 'published' : mode === 'draft' ? 'draft' : draft.status
      const nextArchived = mode === 'archive' ? true : mode === 'restore' ? false : draft.archived

      const [relationTo, internalId] = draft.internalTarget.split(':')
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: draft.name.trim(),
          eyebrow: draft.eyebrow.trim() || null,
          title: draft.title.trim(),
          subtitle: draft.subtitle.trim() || null,
          details: draft.details,
          body: markdownToLexical(draft.bodyMarkdown),
          image: draft.imageId || null,
          crop: {
            x: draft.cropX,
            y: draft.cropY,
            zoom: draft.cropZoom,
          },
          buttonLabel: draft.buttonLabel.trim(),
          link:
            draft.linkType === 'external'
              ? { type: 'external', external: draft.externalUrl.trim() }
              : {
                  type: 'internal',
                  internal:
                    relationTo && internalId ? { relationTo, value: internalId } : null,
                },
          showOnHome: draft.showOnHome,
          showOnPages: draft.showOnPages,
          sortOrder: draft.sortOrder,
          archived: nextArchived,
          _status: targetStatus,
        }),
      })

      const body = (await res.json().catch(() => ({}))) as {
        doc?: { id?: string }
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok || !body.doc?.id) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not save preview card.')
        return
      }

      const savedId = String(body.doc.id)
      const updated: PreviewCardEditorItem = {
        ...draft,
        id: savedId,
        archived: nextArchived,
        status: targetStatus,
        hasLive: mode === 'publish' ? true : draft.hasLive,
      }
      setDraft(updated)
      setSelectedId(savedId)
      setCards((prev) =>
        prev.some((c) => c.id === savedId)
          ? prev.map((c) => (c.id === savedId ? updated : c))
          : [...prev, updated],
      )
      setFlash(
        mode === 'publish'
          ? 'Published'
          : mode === 'archive'
            ? 'Archived'
            : mode === 'restore'
              ? 'Restored'
              : 'Draft saved',
      )
      router.refresh()
    } finally {
      setSaving(false)
      setConfirmArchive(false)
    }
  }

  const resetTo = (next: PreviewCardEditorItem | null) => {
    setSelectedId(next?.id ?? '__new__')
    setDraft(next ?? emptyCard(cards.length))
    setError(null)
  }

  /** "Discard changes" on a live card restores its published version (Payload versions API). */
  const discard = async () => {
    setError(null)
    setFlash(null)
    if (!saved) {
      resetTo(cards[0] ?? null)
      return
    }
    if (!saved.hasLive) {
      setConfirmDelete(true)
      return
    }
    if (saved.status === 'draft') {
      setSaving(true)
      try {
        const q = new URLSearchParams({
          'where[parent][equals]': saved.id,
          'where[version._status][equals]': 'published',
          sort: '-updatedAt',
          limit: '1',
          depth: '0',
        })
        const list = (await fetch(`/api/preview-cards/versions?${q.toString()}`)
          .then((r) => r.json())
          .catch(() => null)) as { docs?: { id?: string }[] } | null
        const versionId = list?.docs?.[0]?.id
        const res = versionId
          ? await fetch(`/api/preview-cards/versions/${versionId}`, { method: 'POST' })
          : null
        if (!res?.ok) {
          setError('Could not discard the saved draft.')
          return
        }
      } finally {
        setSaving(false)
      }
      router.refresh()
    }
    resetTo(saved.status === 'draft' ? { ...saved, status: 'published' } : saved)
    setFlash('Changes discarded')
  }

  const deleteDraftCard = async () => {
    if (!saved) return
    setSaving(true)
    try {
      const res = await fetch(`/api/preview-cards/${saved.id}`, { method: 'DELETE' })
      if (!res.ok) {
        setError('Could not discard this card.')
        return
      }
      const rest = cards.filter((c) => c.id !== saved.id)
      setCards(rest)
      resetTo(rest[0] ?? null)
      router.refresh()
    } finally {
      setSaving(false)
      setConfirmDelete(false)
    }
  }

  const discardLabel = !saved ? 'Discard new card' : saved.hasLive ? 'Discard changes' : 'Discard card'
  const canDiscard = canEdit && (!saved || dirty || saved.status === 'draft')
  const canArchive = canPublish && Boolean(saved?.hasLive) && !draft.archived
  const permNote = !canEdit
    ? 'You can’t edit cards placed here.'
    : !canPublish
      ? 'You can save drafts. Publishing needs publishing rights for Homepage.'
      : ''
  const editorTitle = draft.name.trim() || draft.title.trim() || 'New preview card'
  const detailLine = [
    flash ?? '',
    saved?.hasLive && !saved.archived ? `Live on ${whereLabel(saved, pageLabel)}.` : '',
    saved ? '' : 'Not saved yet',
  ]
    .filter(Boolean)
    .join(' · ')
  const curPill = statusPill(draft, Boolean(saved) && dirty)
  const morePages = draft.showOnPages.slice(1)

  return (
    <div className="c-adm-pcards">
      <AdminPageHeader
        breadcrumbs={[
          { label: 'Homepage', href: '/admin' },
          { label: 'Product previews', href: '/admin/globals/product-previews' },
          { label: 'Preview cards' },
        ]}
        title="Preview cards"
        intro="Reusable cards with a photo, text and one button. Show a card on the homepage, on a page, or both. A button can go to a published page on this site or to another website. These cards are separate from the four animated product previews."
        helpGuide="cards-create"
      />

      <div className="c-adm-pcards__split">
        <section className="c-adm-card c-adm-pcards__listpanel" aria-labelledby="pcards-list-heading">
          <div className="c-adm-card__head">
            <h2 className="c-adm-card__title" id="pcards-list-heading">
              Your cards
            </h2>
            <Button variant="primary" size="sm" disabled={!canEdit} onClick={startCreate}>
              Create a preview
            </Button>
          </div>
          {cards.length === 0 ? <p className="c-adm-pcards__hint">No preview cards yet.</p> : null}
          <ul className="c-adm-pcards__list">
            {cards.map((card) => {
              const p = statusPill(card)
              const isSel = selectedId === card.id
              return (
                <li key={card.id}>
                  <button
                    type="button"
                    className={`c-adm-pcards__item${isSel ? ' c-adm-pcards__item--selected' : ''}`}
                    aria-current={isSel ? 'true' : undefined}
                    onClick={() => selectCard(card)}
                  >
                    <span className="c-adm-pcards__item-name">{card.name || card.title}</span>
                    <span className="c-adm-pcards__hint">{whereLabel(card, pageLabel)}</span>
                    <Pill tone={p.tone}>{p.label}</Pill>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="c-adm-card c-adm-pcards__editor" aria-labelledby="pcard-editor-heading">
          <div className="c-adm-card__head">
            <div>
              <h2 className="c-adm-card__title" id="pcard-editor-heading">
                {editorTitle}
              </h2>
              <p className="c-adm-pcards__hint" aria-live="polite">
                {detailLine}
              </p>
            </div>
            <Pill tone={curPill.tone}>{curPill.label}</Pill>
          </div>

          <form className="c-adm-pcards__form" onSubmit={(e) => e.preventDefault()}>
            <div className="c-adm-pcards__grid2">
              <label className="c-adm-pcards__field c-adm-pcards__full">
                <span className="c-adm-pcards__label">Name in the admin</span>
                <input
                  type="text"
                  className="c-adm-pcards__input"
                  value={draft.name}
                  placeholder="For example: Spring webinar card"
                  disabled={!canEdit}
                  onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                />
              </label>
              <label className="c-adm-pcards__field">
                <span className="c-adm-pcards__label">Eyebrow (optional)</span>
                <input
                  type="text"
                  className="c-adm-pcards__input"
                  value={draft.eyebrow}
                  disabled={!canEdit}
                  onChange={(e) => setDraft((d) => ({ ...d, eyebrow: e.target.value }))}
                />
              </label>
              <label className="c-adm-pcards__field">
                <span className="c-adm-pcards__label">Heading</span>
                <input
                  type="text"
                  className="c-adm-pcards__input"
                  value={draft.title}
                  aria-invalid={!draft.title.trim() ? true : undefined}
                  disabled={!canEdit}
                  onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                />
              </label>
              <label className="c-adm-pcards__field c-adm-pcards__full">
                <span className="c-adm-pcards__label">
                  Subtitle <span className="c-adm-pcards__opt">optional</span>
                </span>
                <textarea
                  rows={2}
                  className="c-adm-pcards__textarea"
                  value={draft.subtitle}
                  disabled={!canEdit}
                  onChange={(e) => setDraft((d) => ({ ...d, subtitle: e.target.value }))}
                />
                <span className="c-adm-pcards__hint">
                  A short line under the heading. Line breaks are kept. Leave blank if you don’t need it.
                </span>
              </label>
              <div className="c-adm-pcards__field c-adm-pcards__full">
                <label className="c-adm-pcards__label" htmlFor="pcard-details">
                  Details
                </label>
                <textarea
                  id="pcard-details"
                  ref={detailsRef}
                  rows={3}
                  className="c-adm-pcards__textarea"
                  value={draft.details}
                  disabled={!canEdit}
                  onChange={(e) => setDraft((d) => ({ ...d, details: e.target.value }))}
                />
                <span className="c-adm-pcards__hint">
                  For an event, add the date and venue here, each on its own line. Leave blank if you
                  don’t need it.
                </span>
              </div>
              <div className="c-adm-pcards__field c-adm-pcards__full">
                <label className="c-adm-pcards__label" htmlFor="pcard-body">
                  Body
                </label>
                <RichTextBar
                  label="Body"
                  value={draft.bodyMarkdown}
                  textareaRef={bodyRef}
                  disabled={!canEdit}
                  onChange={(next) => setDraft((d) => ({ ...d, bodyMarkdown: next }))}
                />
                <textarea
                  id="pcard-body"
                  ref={bodyRef}
                  rows={5}
                  className="c-adm-pcards__textarea c-adm-rt__area"
                  value={draft.bodyMarkdown}
                  disabled={!canEdit}
                  onPaste={handleBodyPaste}
                  onChange={(e) => setDraft((d) => ({ ...d, bodyMarkdown: e.target.value }))}
                />
                <span className="c-adm-pcards__hint">
                  Select text and use the toolbar for bold, italics, lists and links. Enter starts a new
                  line; an empty line starts a new paragraph. Pasting from Word keeps the formatting.
                </span>
              </div>

              <fieldset className="c-adm-pcards__fieldset c-adm-pcards__full">
                <legend className="c-adm-pcards__legend">Photo</legend>
                <div className="c-adm-pcards__photo-grid">
                  <div className="c-adm-pcards__photo-controls">
                    <label className="c-adm-pcards__field">
                      <span className="c-adm-pcards__label">Choose an existing photo</span>
                      <select
                        className="c-adm-pcards__select"
                        value={draft.imageId ?? ''}
                        disabled={!canEdit}
                        onChange={(e) => {
                          const picked = photos.find((p) => p.id === e.target.value)
                          setDraft((d) => ({
                            ...d,
                            imageId: picked?.id ?? null,
                            imageUrl: picked?.url ?? '',
                            imageAlt: picked?.alt ?? d.imageAlt,
                          }))
                        }}
                      >
                        <option value="">No photo</option>
                        {photos.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="c-adm-pcards__field">
                      <span className="c-adm-pcards__label">Or upload your own</span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="c-adm-pcards__file"
                        disabled={!canEdit || uploading}
                        onChange={(e) => void handlePhotoUpload(e)}
                      />
                      <span className="c-adm-pcards__hint">
                        {uploading
                          ? 'Uploading…'
                          : 'JPEG, PNG or WebP. Stored in the media library.'}
                      </span>
                    </label>
                    <p className="c-adm-pcards__hint">
                      Recommended: 1400 × 1000 px (7:5 landscape). Keep important content near the
                      centre, as the crop can vary by screen size.
                    </p>
                    {draft.imageId ? (
                      <>
                        <label className="c-adm-pcards__field">
                          <span className="c-adm-pcards__label">
                            Alternative text (required for an uploaded photo)
                          </span>
                          <input
                            type="text"
                            className="c-adm-pcards__input"
                            value={draft.imageAlt}
                            aria-invalid={!draft.imageAlt.trim() ? true : undefined}
                            disabled={!canEdit}
                            onChange={(e) => setDraft((d) => ({ ...d, imageAlt: e.target.value }))}
                          />
                        </label>
                        <FocalPointPicker
                          x={draft.cropX}
                          y={draft.cropY}
                          zoom={draft.cropZoom}
                          disabled={!canEdit}
                          onChange={({ x, y, zoom }) =>
                            setDraft((d) => ({ ...d, cropX: x, cropY: y, cropZoom: zoom }))
                          }
                        />
                      </>
                    ) : null}
                  </div>
                  {draft.imageUrl ? (
                    <CropPreview
                      src={draft.imageUrl}
                      alt=""
                      x={draft.cropX}
                      y={draft.cropY}
                      zoom={draft.cropZoom}
                    />
                  ) : null}
                </div>
              </fieldset>

              <label className="c-adm-pcards__field">
                <span className="c-adm-pcards__label">Button label</span>
                <input
                  type="text"
                  className="c-adm-pcards__input"
                  value={draft.buttonLabel}
                  aria-invalid={!draft.buttonLabel.trim() ? true : undefined}
                  disabled={!canEdit}
                  onChange={(e) => setDraft((d) => ({ ...d, buttonLabel: e.target.value }))}
                />
              </label>
              <label className="c-adm-pcards__field">
                <span className="c-adm-pcards__label">Sort order</span>
                <input
                  type="number"
                  className="c-adm-pcards__input"
                  value={draft.sortOrder}
                  disabled={!canEdit}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, sortOrder: Number.parseInt(e.target.value, 10) || 0 }))
                  }
                />
              </label>
            </div>

            <fieldset className="c-adm-pcards__fieldset">
              <legend className="c-adm-pcards__legend">Button goes to</legend>
              <div className="c-adm-pcards__radios">
                <label className="c-adm-pcards__check">
                  <input
                    type="radio"
                    name="link-type"
                    checked={draft.linkType === 'internal'}
                    disabled={!canEdit}
                    onChange={() => setDraft((d) => ({ ...d, linkType: 'internal' }))}
                  />
                  <span>A page on this site</span>
                </label>
                <label className="c-adm-pcards__check">
                  <input
                    type="radio"
                    name="link-type"
                    checked={draft.linkType === 'external'}
                    disabled={!canEdit}
                    onChange={() => setDraft((d) => ({ ...d, linkType: 'external' }))}
                  />
                  <span>Another website</span>
                </label>
              </div>
              {draft.linkType === 'internal' ? (
                <select
                  aria-label="Page the button goes to"
                  className="c-adm-pcards__select"
                  value={draft.internalTarget}
                  disabled={!canEdit}
                  onChange={(e) => setDraft((d) => ({ ...d, internalTarget: e.target.value }))}
                >
                  <option value="">Choose a page</option>
                  {destinations.map((dest) => (
                    <option key={dest.value} value={dest.value}>
                      {dest.label}
                    </option>
                  ))}
                  <option value={NEW_PAGE}>The page I need doesn’t exist yet</option>
                </select>
              ) : (
                <input
                  type="url"
                  aria-label="Web address"
                  className="c-adm-pcards__input"
                  placeholder="https://"
                  value={draft.externalUrl}
                  disabled={!canEdit}
                  onChange={(e) => setDraft((d) => ({ ...d, externalUrl: e.target.value }))}
                />
              )}
              {destNote ? (
                <div className="c-adm-pcards__note">
                  <p>{destNote.text}</p>
                  {destNote.create ? (
                    <Link className="c-adm-btn c-adm-btn--secondary c-adm-btn--sm" href="/admin/collections/site-pages">
                      Create a page
                    </Link>
                  ) : chosenDestination ? (
                    <Link
                      className="c-adm-btn c-adm-btn--secondary c-adm-btn--sm"
                      href={`/admin/collections/${chosenDestination.relationTo}/${chosenDestination.id}`}
                    >
                      Open that page
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </fieldset>

            <fieldset className="c-adm-pcards__fieldset">
              <legend className="c-adm-pcards__legend">Show this card on</legend>
              <label className="c-adm-pcards__check">
                <input
                  type="checkbox"
                  checked={draft.showOnHome}
                  disabled={!canEdit}
                  onChange={(e) => setDraft((d) => ({ ...d, showOnHome: e.target.checked }))}
                />
                <span>The homepage, near the end above the footer</span>
              </label>
              <label className="c-adm-pcards__field">
                <span className="c-adm-pcards__label">A page</span>
                <select
                  className="c-adm-pcards__select"
                  value={draft.showOnPages[0] ?? ''}
                  disabled={!canEdit}
                  onChange={(e) => {
                    const value = e.target.value
                    setDraft((d) => ({
                      ...d,
                      showOnPages: [value, ...d.showOnPages.slice(1)].filter(
                        (v, i, all) => v && all.indexOf(v) === i,
                      ),
                    }))
                  }}
                >
                  <option value="">No page</option>
                  {pageOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <span className="c-adm-pcards__hint">
                  Cards appear near the end of the page, above the footer. A card on a draft page
                  appears when that page is published.
                  {morePages.length > 0 ? ` Also shown on: ${morePages.map(pageLabel).join(', ')}.` : ''}
                </span>
              </label>
            </fieldset>

            {error ? (
              <p className="c-adm-pcards__error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="c-adm-pcards__actions">
              {canDiscard ? (
                <Button variant="quiet" disabled={saving} onClick={() => void discard()}>
                  {discardLabel}
                </Button>
              ) : null}
              <Button
                variant="secondary"
                disabled={!canEdit || saving}
                onClick={() => void persist('draft')}
              >
                Save draft
              </Button>
              <Button
                variant="primary"
                disabled={!canPublish || saving}
                onClick={() => void persist('publish')}
              >
                Publish
              </Button>
              {canArchive ? (
                <Button variant="quiet" disabled={saving} onClick={() => setConfirmArchive(true)}>
                  Archive
                </Button>
              ) : null}
              {canPublish && draft.archived && saved ? (
                <Button variant="secondary" disabled={saving} onClick={() => void persist('restore')}>
                  Restore
                </Button>
              ) : null}
            </div>
            {permNote ? <p className="c-adm-pcards__hint">{permNote}</p> : null}
          </form>

          <div className="c-adm-pcards__preview-head">
            <p className="c-adm-pcards__label">
              Preview ({viewport === 'desktop' ? 'Desktop' : 'Mobile'})
            </p>
            <div className="c-adm-pcards__radios" role="group" aria-label="Preview size">
              <Button
                size="sm"
                variant={viewport === 'desktop' ? 'primary' : 'secondary'}
                aria-pressed={viewport === 'desktop'}
                onClick={() => setViewport('desktop')}
              >
                Desktop
              </Button>
              <Button
                size="sm"
                variant={viewport === 'mobile' ? 'primary' : 'secondary'}
                aria-pressed={viewport === 'mobile'}
                onClick={() => setViewport('mobile')}
              >
                Mobile
              </Button>
            </div>
          </div>
          <PreviewBridgeFrame
            channel="preview-card"
            src={`/_preview/preview-card/${draft.id || 'new'}`}
            title="Preview card live view"
            payload={livePreviewCard}
            viewport={viewport}
          />
        </section>
      </div>

      <ConfirmDialog
        open={confirmArchive}
        title="Archive this preview card?"
        text="Archived cards disappear from the homepage and all pages immediately."
        confirmLabel="Archive preview card"
        tone="danger"
        onConfirm={() => void persist('archive')}
        onCancel={() => setConfirmArchive(false)}
      />
      <ConfirmDialog
        open={confirmDelete}
        title="Discard this card?"
        text="It has never been published, so it is deleted and can’t be restored."
        confirmLabel="Discard card"
        tone="danger"
        onConfirm={() => void deleteDraftCard()}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}
