'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type ChangeEvent, useRef, useState } from 'react'

import { Button } from '../atoms/Button'
import { Pill, type PillTone } from '../atoms/Pill'
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog'
import { DataTable, type DataTableColumn, type DataTableRow } from '../molecules/DataTable'
import { EmptyState } from '../molecules/EmptyState'
import { FieldCard } from '../molecules/FieldCard'
import { StatusBar } from '../molecules/StatusBar'
import { AdminPageHeader } from '../organisms/AdminPageHeader'

export type BrochureVersionItem = {
  id: string
  version: number
  filename: string
  sizeLabel: string
  pageCount: number | null
  publishedAt: string
}

export type BrochureEditorItem = {
  id: string
  title: string
  slug: string
  group: 'institutions' | 'agencies'
  featured: boolean
  productId: string
  shortDescription: string
  edition: string
  sortOrder: number
  status: 'draft' | 'published'
  hasLive: boolean
  hasPendingChanges: boolean
  slugLocked: boolean
  version: number
  liveVersion: number | null
  liveFilename: string
  pageCount: number | null
  coverId: string | null
  coverUrl: string
  coverAlt: string
  useCoverFromPdf: boolean
  pageOneCoverId: string | null
  pageOneCoverUrl: string
  fileId: string | null
  filename: string
  filesize: number
  sizeLabel: string
  pendingPdfReplace: boolean
  updatedAt: string
  versions: BrochureVersionItem[]
}

export type BrochureRequestItem = {
  id: string
  brochureId: string
  brochureVersion: number
  name: string
  email: string
  organisation: string
  createdAt: string
}

export type ProductOption = {
  id: string
  name: string
  audience: 'institutions' | 'agencies'
}

type Props = {
  initialBrochures: BrochureEditorItem[]
  initialRequests: BrochureRequestItem[]
  products: ProductOption[]
  initialSelectedId: string
  canEdit: boolean
  canPublish: boolean
  canViewRequests: boolean
  canExportRequests: boolean
}

const GROUP_LABELS: Record<'institutions' | 'agencies', string> = {
  institutions: 'For institutions',
  agencies: 'For agencies',
}

const LIST_COLUMNS: DataTableColumn[] = [
  { key: 'title', label: 'Brochure' },
  { key: 'group', label: 'Group' },
  { key: 'pdf', label: 'PDF' },
  { key: 'status', label: 'Status' },
  { key: 'requests', label: 'Requests', align: 'right' },
  { key: 'action', label: 'Edit', align: 'right', srOnly: true },
]

const REQ_COLUMNS: DataTableColumn[] = [
  { key: 'date', label: 'Date' },
  { key: 'person', label: 'Requester' },
  { key: 'org', label: 'Organisation' },
  { key: 'version', label: 'PDF', align: 'right' },
]

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function emptyDraft(existing: BrochureEditorItem[]): BrochureEditorItem {
  let n = 1
  let slug = 'new-brochure'
  while (existing.some((b) => b.slug === slug)) {
    n += 1
    slug = `new-brochure-${n}`
  }
  return {
    id: '',
    title: 'New brochure',
    slug,
    group: 'institutions',
    featured: false,
    productId: '',
    shortDescription: '',
    edition: '',
    sortOrder: existing.length,
    status: 'draft',
    hasLive: false,
    hasPendingChanges: false,
    slugLocked: false,
    version: 1,
    liveVersion: null,
    liveFilename: '',
    pageCount: null,
    coverId: null,
    coverUrl: '',
    coverAlt: '',
    useCoverFromPdf: true,
    pageOneCoverId: null,
    pageOneCoverUrl: '',
    fileId: null,
    filename: '',
    filesize: 0,
    sizeLabel: '',
    pendingPdfReplace: false,
    updatedAt: '',
    versions: [],
  }
}

function formatDate(iso: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatSizeShort(bytes: number): string {
  if (!bytes) return ''
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function brochureStatusInfo(b: BrochureEditorItem): {
  short: string
  tone: PillTone
  detail: string
} {
  if (!b.hasLive && b.status !== 'published') {
    return {
      short: 'Draft',
      tone: 'pending',
      detail: b.id ? 'Not live yet · save draft to keep editing before publishing.' : 'New draft brochure.',
    }
  }
  if (b.pendingPdfReplace || b.hasPendingChanges) {
    return {
      short: 'Changes pending',
      tone: 'review',
      detail: `Published · changes not live · live PDF v${b.liveVersion ?? b.version}`,
    }
  }
  return {
    short: 'Published',
    tone: 'published',
    detail: `Published · live file v${b.liveVersion ?? b.version}`,
  }
}

/** Unified Brochures management screen (spec 19 AD-9, Tasks B4, B6 & B7). */
export function BrochuresClient({
  initialBrochures,
  initialRequests,
  products,
  initialSelectedId,
  canEdit,
  canPublish,
  canViewRequests,
  canExportRequests,
}: Props) {
  const router = useRouter()
  const pdfInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)

  const [brochures, setBrochures] = useState<BrochureEditorItem[]>(initialBrochures)
  const [selectedId, setSelectedId] = useState<string>(initialSelectedId)
  const [draft, setDraft] = useState<BrochureEditorItem>(() => {
    if (initialSelectedId === '__new__') {
      return emptyDraft(initialBrochures)
    }
    return (
      initialBrochures.find((b) => b.id === initialSelectedId) ??
      initialBrochures[0] ??
      emptyDraft(initialBrochures)
    )
  })
  const [saving, setSaving] = useState(false)
  const [uploadingPdf, setUploadingPdf] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pdfNotice, setPdfNotice] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [confirmMode, setConfirmMode] = useState<'publish' | 'unpublish' | 'discard' | null>(null)

  const selectBrochure = (item: BrochureEditorItem) => {
    setSelectedId(item.id)
    setDraft(item)
    setError(null)
    setPdfNotice(null)
    setFlash(null)
  }

  const startCreate = () => {
    if (!canEdit) return
    const fresh = emptyDraft(brochures)
    setSelectedId('__new__')
    setDraft(fresh)
    setError(null)
    setPdfNotice(null)
    setFlash(null)
  }

  const updateDraft = (patch: Partial<BrochureEditorItem>) => {
    setDraft((prev) => ({ ...prev, ...patch, hasPendingChanges: prev.hasLive || prev.hasPendingChanges }))
  }

  const handleProductChange = (productId: string) => {
    const matched = products.find((p) => p.id === productId)
    updateDraft({
      productId,
      ...(matched ? { group: matched.audience } : {}),
    })
  }

  const handlePdfUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !canEdit) return

    setError(null)
    setFlash(null)
    setPdfNotice(`Reading and storing ${file.name}…`)
    setUploadingPdf(true)
    try {
      const form = new FormData()
      form.append('_payload', JSON.stringify({ title: draft.title || file.name.replace(/\.pdf$/i, '') }))
      form.append('file', file)

      const res = await fetch('/api/brochure-files?depth=1', {
        method: 'POST',
        body: form,
      })
      const body = (await res.json().catch(() => ({}))) as {
        doc?: {
          id?: string
          filename?: string
          filesize?: number
          pageCount?: number
          pageOneCover?: { id?: string; url?: string; alt?: string } | string | null
        }
        errors?: { message?: string }[]
        message?: string
      }

      if (!res.ok || !body.doc?.id) {
        setPdfNotice(null)
        setError(
          body.errors?.[0]?.message ??
            body.message ??
            "We couldn't upload that PDF. Nothing changed for visitors.",
        )
        return
      }

      const pocObj =
        body.doc.pageOneCover && typeof body.doc.pageOneCover === 'object'
          ? body.doc.pageOneCover
          : null
      const pageOneId = pocObj?.id ? String(pocObj.id) : null
      const pageOneUrl = pocObj?.url ?? ''
      const pageCount = typeof body.doc.pageCount === 'number' ? body.doc.pageCount : null
      const sizeBytes = typeof body.doc.filesize === 'number' ? body.doc.filesize : file.size
      const sizeLabel = formatSizeShort(sizeBytes)
      const useAuto = draft.useCoverFromPdf || !draft.coverId

      setDraft((prev) => ({
        ...prev,
        fileId: String(body.doc!.id),
        filename: body.doc!.filename ?? file.name,
        filesize: sizeBytes,
        sizeLabel,
        pageCount: pageCount ?? prev.pageCount,
        pageOneCoverId: pageOneId ?? prev.pageOneCoverId,
        pageOneCoverUrl: pageOneUrl || prev.pageOneCoverUrl,
        coverId: useAuto && pageOneId ? pageOneId : prev.coverId,
        coverUrl: useAuto && pageOneUrl ? pageOneUrl : prev.coverUrl,
        coverAlt:
          prev.coverAlt || (useAuto ? `Cover of ${prev.title || file.name.replace(/\.pdf$/i, '')}` : ''),
        pendingPdfReplace: prev.hasLive,
        hasPendingChanges: prev.hasLive,
      }))

      setPdfNotice(
        `${body.doc.filename ?? file.name} is ready${pageCount ? ` (${pageCount} pages` : ''}${pageCount && sizeLabel ? `, ${sizeLabel})` : sizeLabel ? ` (${sizeLabel})` : ''}. Save draft or publish to apply it.`,
      )
    } finally {
      setUploadingPdf(false)
    }
  }

  const handleCoverUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !canEdit) return

    setError(null)
    setFlash(null)
    setUploadingCover(true)
    try {
      const form = new FormData()
      const alt = draft.coverAlt.trim() || `Cover of ${draft.title || 'brochure'}`
      form.append('_payload', JSON.stringify({ alt }))
      form.append('file', file)

      const res = await fetch('/api/media', {
        method: 'POST',
        body: form,
      })
      const body = (await res.json().catch(() => ({}))) as {
        doc?: { id?: string; url?: string; alt?: string }
        errors?: { message?: string }[]
        message?: string
      }

      if (!res.ok || !body.doc?.id) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not upload cover image.')
        return
      }

      setDraft((prev) => ({
        ...prev,
        coverId: String(body.doc!.id),
        coverUrl: body.doc!.url ?? '',
        coverAlt: body.doc!.alt ?? alt,
        useCoverFromPdf: false,
        hasPendingChanges: prev.hasLive,
      }))
      setFlash('Cover image uploaded. It will stay even when you replace the PDF.')
    } finally {
      setUploadingCover(false)
    }
  }

  const usePageOneCover = () => {
    if (!canEdit || !draft.pageOneCoverId) return
    updateDraft({
      useCoverFromPdf: true,
      coverId: draft.pageOneCoverId,
      coverUrl: draft.pageOneCoverUrl,
      coverAlt: draft.coverAlt.trim() || `Cover of ${draft.title || 'brochure'}`,
    })
    setFlash('Using page one of the PDF as the cover image.')
  }

  const persist = async (mode: 'draft' | 'publish' | 'unpublish') => {
    setError(null)
    setFlash(null)
    setSaving(true)
    try {
      if (draft.coverId && draft.coverAlt.trim()) {
        await fetch(`/api/media/${draft.coverId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ alt: draft.coverAlt.trim() }),
        }).catch(() => null)
      }

      const isNew = !draft.id
      const baseUrl = isNew ? '/api/brochures' : `/api/brochures/${draft.id}`
      const url = mode === 'draft' && !isNew ? `${baseUrl}?draft=true` : baseUrl
      const targetStatus = mode === 'publish' ? 'published' : 'draft'

      const payloadBody: Record<string, unknown> = {
        title: draft.title.trim(),
        slug: draft.slug.trim().toLowerCase(),
        group: draft.group,
        featured: draft.featured,
        product: draft.productId || null,
        shortDescription: draft.shortDescription.trim(),
        edition: draft.edition.trim() || null,
        sortOrder: Number.isFinite(draft.sortOrder) ? draft.sortOrder : 0,
        useCoverFromPdf: draft.useCoverFromPdf,
        pageOneCover: draft.pageOneCoverId || null,
        cover: draft.coverId || null,
        file: draft.fileId || null,
        pageCount: draft.pageCount ?? null,
        _status: targetStatus,
      }

      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadBody),
      })

      const body = (await res.json().catch(() => ({}))) as {
        doc?: {
          id?: string
          version?: number
          pageCount?: number
          _status?: 'draft' | 'published'
          updatedAt?: string
        }
        errors?: { message?: string }[]
        message?: string
      }

      if (!res.ok || !body.doc?.id) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not save brochure.')
        return
      }

      const savedId = String(body.doc.id)
      const savedVersion = typeof body.doc.version === 'number' ? body.doc.version : draft.version
      const updatedItem: BrochureEditorItem = {
        ...draft,
        id: savedId,
        version: savedVersion,
        pageCount: typeof body.doc.pageCount === 'number' ? body.doc.pageCount : draft.pageCount,
        status: targetStatus,
        hasLive: mode === 'publish' ? true : mode === 'unpublish' ? false : draft.hasLive,
        hasPendingChanges: mode === 'draft' && draft.hasLive,
        pendingPdfReplace: mode === 'publish' ? false : draft.pendingPdfReplace,
        liveVersion:
          mode === 'publish' ? savedVersion : mode === 'unpublish' ? null : draft.liveVersion,
        liveFilename:
          mode === 'publish' ? draft.filename : mode === 'unpublish' ? '' : draft.liveFilename,
        slugLocked: mode === 'publish' ? true : draft.slugLocked,
        updatedAt: body.doc.updatedAt ?? new Date().toISOString(),
      }

      setDraft(updatedItem)
      setSelectedId(savedId)
      setBrochures((prev) => {
        const exists = prev.some((b) => b.id === savedId)
        if (!exists) return [...prev, updatedItem]
        return prev.map((b) => (b.id === savedId ? updatedItem : b))
      })

      setPdfNotice(null)
      if (mode === 'publish') {
        setFlash(
          `Published "${updatedItem.title}" (PDF v${savedVersion}${updatedItem.pageCount ? `, ${updatedItem.pageCount} pages` : ''}).`,
        )
      } else if (mode === 'unpublish') {
        setFlash(`"${updatedItem.title}" unpublished and moved back to draft.`)
      } else {
        setFlash('Draft saved.')
      }

      router.refresh()
    } finally {
      setSaving(false)
      setConfirmMode(null)
    }
  }

  const discardDraftChanges = async () => {
    if (!draft.id || !draft.hasLive || !canEdit) return
    setError(null)
    setFlash(null)
    setSaving(true)
    try {
      const liveRes = await fetch(`/api/brochures/${draft.id}?draft=false&depth=2`)
      const live = (await liveRes.json().catch(() => null)) as Record<string, unknown> | null
      if (!liveRes.ok || !live) {
        setError('Could not load the published version to restore.')
        return
      }
      const coverObj =
        live.cover && typeof live.cover === 'object'
          ? (live.cover as { id?: string; url?: string; alt?: string })
          : null
      const fileObj =
        live.file && typeof live.file === 'object'
          ? (live.file as { id?: string; filename?: string; filesize?: number; pageCount?: number })
          : null
      const productId =
        live.product && typeof live.product === 'object'
          ? String((live.product as { id?: string }).id ?? '')
          : typeof live.product === 'string'
            ? live.product
            : ''
      const coverId = coverObj?.id ? String(coverObj.id) : typeof live.cover === 'string' ? live.cover : null
      const fileId = fileObj?.id ? String(fileObj.id) : typeof live.file === 'string' ? live.file : null

      await fetch(`/api/brochures/${draft.id}?draft=true`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: live.title,
          slug: live.slug,
          group: live.group,
          featured: Boolean(live.featured),
          product: productId || null,
          shortDescription: live.shortDescription,
          edition: live.edition ?? null,
          sortOrder: typeof live.sortOrder === 'number' ? live.sortOrder : 0,
          useCoverFromPdf: live.useCoverFromPdf !== false,
          cover: coverId,
          file: fileId,
          pageCount: live.pageCount ?? null,
          _status: 'published',
        }),
      })

      const restored: BrochureEditorItem = {
        ...draft,
        title: String(live.title ?? draft.title),
        slug: String(live.slug ?? draft.slug),
        group: live.group === 'agencies' ? 'agencies' : 'institutions',
        featured: Boolean(live.featured),
        productId,
        shortDescription: String(live.shortDescription ?? ''),
        edition: typeof live.edition === 'string' ? live.edition : '',
        sortOrder: typeof live.sortOrder === 'number' ? live.sortOrder : draft.sortOrder,
        useCoverFromPdf: live.useCoverFromPdf !== false,
        coverId,
        coverUrl: coverObj?.url ?? '',
        coverAlt: coverObj?.alt ?? '',
        fileId,
        filename: fileObj?.filename ?? '',
        filesize: typeof fileObj?.filesize === 'number' ? fileObj.filesize : 0,
        sizeLabel:
          typeof fileObj?.filesize === 'number' ? formatSizeShort(fileObj.filesize) : '',
        pageCount: typeof live.pageCount === 'number' ? live.pageCount : null,
        hasPendingChanges: false,
        pendingPdfReplace: false,
      }
      setDraft(restored)
      setBrochures((prev) => prev.map((b) => (b.id === restored.id ? restored : b)))
      setPdfNotice(null)
      setFlash('Draft changes discarded; restored to the published version.')
      router.refresh()
    } finally {
      setSaving(false)
      setConfirmMode(null)
    }
  }

  const reqsForSelected = initialRequests.filter((r) => r.brochureId === draft.id)
  const statusInfo = brochureStatusInfo(draft)

  const publishProblems = [
    !draft.title.trim() ? 'Add a title.' : '',
    !draft.slug.trim() ? 'Add a permanent URL slug.' : '',
    !draft.fileId ? 'Upload a PDF before publishing.' : '',
    !draft.coverId ? 'Add a cover image.' : '',
    draft.coverId && !draft.coverAlt.trim() ? 'Add alt text for the cover.' : '',
    !draft.shortDescription.trim() ? 'Add a short description.' : '',
  ].filter(Boolean)

  const listRows: DataTableRow[] = brochures.map((b) => {
    const st = brochureStatusInfo(b)
    const count = initialRequests.filter((r) => r.brochureId === b.id).length
    const isSel = selectedId === b.id
    return {
      key: b.id,
      selected: isSel,
      cells: {
        title: (
          <div className="c-adm-brochures__cell-main">
            <strong>{b.title || 'Untitled brochure'}</strong>
            <span className="c-adm-brochures__slug">/brochures/{b.slug}</span>
          </div>
        ),
        group: GROUP_LABELS[b.group],
        pdf: b.filename ? (
          <span>
            v{b.liveVersion ?? b.version}
            {b.sizeLabel ? ` · ${b.sizeLabel}` : ''}
          </span>
        ) : (
          <span className="c-adm-brochures__muted">None yet</span>
        ),
        status: <Pill tone={st.tone}>{st.short}</Pill>,
        requests: count,
        action: (
          <Button
            variant={isSel ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => selectBrochure(b)}
          >
            {isSel ? 'Editing' : 'Edit'}
          </Button>
        ),
      },
    }
  })

  const reqRows: DataTableRow[] = reqsForSelected.map((r) => ({
    key: r.id,
    cells: {
      date: formatDate(r.createdAt),
      person: (
        <div className="c-adm-brochures__cell-main">
          <strong>{r.name || '—'}</strong>
          <span className="c-adm-brochures__slug">{r.email}</span>
        </div>
      ),
      org: r.organisation || '—',
      version: <Pill tone="info">PDF v{r.brochureVersion}</Pill>,
    },
  }))

  return (
    <div className="c-adm-brochures">
      <AdminPageHeader
        breadcrumbs={[{ label: 'Content', href: '/admin' }, { label: 'Brochures' }]}
        title="Brochures"
        intro="Upload product brochures, manage cover art, and download request logs without changing the public URL."
        helpGuide="brochures-replace"
        actions={
          canEdit ? (
            <Button variant="primary" onClick={startCreate}>
              + Create a brochure
            </Button>
          ) : null
        }
      />

      {flash ? (
        <p className="c-adm-brochures__flash" role="status">
          {flash}
        </p>
      ) : null}
      {error ? (
        <p className="c-adm-brochures__error" role="alert">
          {error}
        </p>
      ) : null}

      <FieldCard
        title="All brochures"
        headingId="brochures-table-heading"
        flush
        headerRight={
          <span className="c-adm-brochures__muted">{brochures.length} total</span>
        }
      >
        <DataTable
          caption="Brochures"
          columns={LIST_COLUMNS}
          rows={listRows}
          empty={
            <EmptyState
              title="No brochures yet"
              text="Create your first brochure to generate a cover from page one and start collecting requests."
            />
          }
        />
      </FieldCard>

      <StatusBar
        title={draft.title || 'Untitled brochure'}
        statusLabel={statusInfo.short}
        statusTone={statusInfo.tone}
        detail={statusInfo.detail}
        saving={saving}
        canDiscard={canEdit && draft.hasLive && (draft.hasPendingChanges || draft.pendingPdfReplace)}
        canSaveDraft={canEdit}
        canPublish={canPublish && publishProblems.length === 0}
        publishDisabledReason={
          !canPublish
            ? 'You can save drafts and preview. Publishing requires brochure publish access.'
            : publishProblems.join(' ')
        }
        onDiscard={() => setConfirmMode('discard')}
        onSaveDraft={() => void persist('draft')}
        onPublish={() => setConfirmMode('publish')}
        actions={
          <>
            {draft.slug ? (
              <Link
                href={`/brochures/${draft.slug}?preview=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="c-adm-btn c-adm-btn--secondary c-adm-btn--sm"
              >
                Preview
              </Link>
            ) : null}
            {canPublish && draft.hasLive ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirmMode('unpublish')}
                disabled={saving}
              >
                Unpublish
              </Button>
            ) : null}
          </>
        }
      />

      {publishProblems.length > 0 ? (
        <p className="c-adm-brochures__notice" role="status">
          <strong>Before publishing:</strong> {publishProblems.join(' ')}
        </p>
      ) : null}

      <div className="c-adm-brochures__split">
        <div className="c-adm-brochures__editor">
          <FieldCard title="Brochure details" headingId="brochure-details-heading">
            <div className="c-adm-brochures__grid2">
              <label className="c-adm-brochures__field c-adm-brochures__full">
                <span className="c-adm-brochures__label">Title</span>
                <input
                  type="text"
                  className="c-adm-brochures__input"
                  value={draft.title}
                  disabled={!canEdit}
                  onChange={(e) => {
                    const nextTitle = e.target.value
                    updateDraft({
                      title: nextTitle,
                      ...(draft.slugLocked ? {} : { slug: slugify(nextTitle) || draft.slug }),
                    })
                  }}
                />
              </label>

              <label className="c-adm-brochures__field c-adm-brochures__full">
                <span className="c-adm-brochures__label">Permanent URL slug</span>
                <input
                  type="text"
                  className="c-adm-brochures__input"
                  value={draft.slug}
                  readOnly={draft.slugLocked || !canEdit}
                  aria-readonly={draft.slugLocked ? 'true' : undefined}
                  onChange={(e) => {
                    if (!draft.slugLocked) {
                      updateDraft({ slug: slugify(e.target.value) })
                    }
                  }}
                />
                <span className="c-adm-brochures__hint">
                  {draft.slugLocked
                    ? 'Locked: this brochure has been published, so its URL and request history stay fixed. Replace the PDF instead of creating a new entry.'
                    : `Becomes /brochures/${draft.slug || '…'}. It cannot change once published.`}
                </span>
              </label>

              <label className="c-adm-brochures__field">
                <span className="c-adm-brochures__label">Product</span>
                <select
                  className="c-adm-brochures__select"
                  value={draft.productId}
                  disabled={!canEdit}
                  onChange={(e) => handleProductChange(e.target.value)}
                >
                  <option value="">General / no product</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="c-adm-brochures__field">
                <span className="c-adm-brochures__label">Group</span>
                <select
                  className="c-adm-brochures__select"
                  value={draft.group}
                  disabled={!canEdit}
                  onChange={(e) =>
                    updateDraft({
                      group: e.target.value === 'agencies' ? 'agencies' : 'institutions',
                    })
                  }
                >
                  <option value="institutions">For institutions</option>
                  <option value="agencies">For agencies</option>
                </select>
              </label>

              <label className="c-adm-brochures__field">
                <span className="c-adm-brochures__label">Edition label</span>
                <input
                  type="text"
                  className="c-adm-brochures__input"
                  value={draft.edition}
                  placeholder='e.g. "2026 edition"'
                  disabled={!canEdit}
                  onChange={(e) => updateDraft({ edition: e.target.value })}
                />
              </label>

              <label className="c-adm-brochures__field">
                <span className="c-adm-brochures__label">Sort order</span>
                <input
                  type="number"
                  className="c-adm-brochures__input"
                  value={draft.sortOrder}
                  disabled={!canEdit}
                  onChange={(e) =>
                    updateDraft({ sortOrder: Number.parseInt(e.target.value, 10) || 0 })
                  }
                />
              </label>

              <label className="c-adm-brochures__check c-adm-brochures__full">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  disabled={!canEdit}
                  onChange={(e) => updateDraft({ featured: e.target.checked })}
                />
                <span>Feature this brochure at the top of /brochures (replaces any current feature)</span>
              </label>

              <label className="c-adm-brochures__field c-adm-brochures__full">
                <span className="c-adm-brochures__label">
                  Short description ({draft.shortDescription.length} characters)
                </span>
                <textarea
                  className="c-adm-brochures__textarea"
                  rows={3}
                  value={draft.shortDescription}
                  disabled={!canEdit}
                  onChange={(e) => updateDraft({ shortDescription: e.target.value })}
                />
              </label>
            </div>
          </FieldCard>

          <FieldCard
            title="PDF file"
            headingId="brochure-pdf-heading"
            headerRight={
              canEdit ? (
                <>
                  <input
                    ref={pdfInputRef}
                    type="file"
                    accept="application/pdf"
                    className="sr-only"
                    onChange={(e) => void handlePdfUpload(e)}
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={uploadingPdf}
                    onClick={() => pdfInputRef.current?.click()}
                  >
                    {uploadingPdf ? 'Processing PDF…' : draft.fileId ? 'Replace PDF' : 'Upload PDF'}
                  </Button>
                </>
              ) : null
            }
          >
            <div className="c-adm-brochures__pdf-card">
              <div className="c-adm-brochures__pdf-meta">
                <strong>{draft.filename || 'No PDF uploaded yet'}</strong>
                <span className="c-adm-brochures__hint">
                  {draft.fileId
                    ? [
                        `v${draft.pendingPdfReplace ? (draft.liveVersion ?? draft.version) + 1 : draft.version}`,
                        draft.pageCount ? `${draft.pageCount} pages` : '',
                        draft.sizeLabel,
                      ]
                        .filter(Boolean)
                        .join(' · ')
                    : 'PDF only, up to 30 MB. Kept private until you publish.'}
                </span>
              </div>
              {draft.pendingPdfReplace ? (
                <p className="c-adm-brochures__pending-note" role="status">
                  Visitors still get v{draft.liveVersion ?? draft.version} ({draft.liveFilename || 'current PDF'}) until you publish. Publishing makes this v{(draft.liveVersion ?? draft.version) + 1} at the same URL.
                </p>
              ) : null}
              {pdfNotice ? <p className="c-adm-brochures__flash">{pdfNotice}</p> : null}

              {draft.versions.length > 0 ? (
                <div className="c-adm-brochures__versions">
                  <p className="c-adm-brochures__label">Version history</p>
                  <ul className="c-adm-brochures__version-list">
                    {draft.versions.map((v) => (
                      <li key={v.id} className="c-adm-brochures__version-row">
                        <span>
                          <strong>v{v.version}</strong> · {v.filename || 'PDF file'}
                        </span>
                        <span className="c-adm-brochures__muted">
                          {[v.pageCount ? `${v.pageCount} pages` : '', v.sizeLabel, formatDate(v.publishedAt)]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </FieldCard>

          <FieldCard
            title="Cover image"
            headingId="brochure-cover-heading"
            headerRight={
              canEdit ? (
                <div className="c-adm-brochures__cover-actions">
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => void handleCoverUpload(e)}
                  />
                  {draft.pageOneCoverId && !draft.useCoverFromPdf ? (
                    <Button variant="quiet" size="sm" onClick={usePageOneCover}>
                      Use page one of the PDF
                    </Button>
                  ) : null}
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={uploadingCover}
                    onClick={() => coverInputRef.current?.click()}
                  >
                    {uploadingCover ? 'Uploading…' : draft.coverUrl ? 'Replace image' : 'Upload image'}
                  </Button>
                </div>
              ) : null
            }
          >
            <div className="c-adm-brochures__cover-row">
              <div className="c-adm-brochures__cover-thumb">
                {draft.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={draft.coverUrl}
                    alt={draft.coverAlt || `Cover of ${draft.title || 'brochure'}`}
                  />
                ) : (
                  <span className="c-adm-brochures__muted">No cover</span>
                )}
              </div>
              <div className="c-adm-brochures__cover-fields">
                <label className="c-adm-brochures__field">
                  <span className="c-adm-brochures__label">Cover alt text</span>
                  <input
                    type="text"
                    className="c-adm-brochures__input"
                    value={draft.coverAlt}
                    disabled={!canEdit}
                    onChange={(e) => updateDraft({ coverAlt: e.target.value })}
                  />
                </label>
                <label className="c-adm-brochures__check">
                  <input
                    type="checkbox"
                    checked={draft.useCoverFromPdf}
                    disabled={!canEdit}
                    onChange={(e) => {
                      const checked = e.target.checked
                      if (checked && draft.pageOneCoverId) {
                        updateDraft({
                          useCoverFromPdf: true,
                          coverId: draft.pageOneCoverId,
                          coverUrl: draft.pageOneCoverUrl,
                        })
                      } else {
                        updateDraft({ useCoverFromPdf: checked })
                      }
                    }}
                  />
                  <span>Use page one of the PDF automatically</span>
                </label>
                <p className="c-adm-brochures__hint">
                  {draft.useCoverFromPdf
                    ? 'Made from page one of the PDF. Upload an image above to use a custom cover instead.'
                    : 'Using your custom cover image. It stays when you replace the PDF.'}
                </p>
              </div>
            </div>
          </FieldCard>
        </div>

        <aside className="c-adm-brochures__requests" aria-label="Brochure requests">
          <FieldCard
            title={`Requests: ${draft.title || 'Brochure'}`}
            headingId="brochure-requests-heading"
            headerRight={
              canViewRequests && canExportRequests ? (
                <div className="c-adm-brochures__export-links">
                  {draft.id ? (
                    <a
                      href={`/api/brochure-requests/export?brochure=${encodeURIComponent(draft.id)}`}
                      download={`brochure-requests-${draft.slug || draft.id}.csv`}
                      className="c-adm-btn c-adm-btn--secondary c-adm-btn--sm"
                    >
                      Export CSV
                    </a>
                  ) : null}
                  <a
                    href="/api/brochure-requests/export"
                    download="brochure-requests-all.csv"
                    className="c-adm-btn c-adm-btn--quiet c-adm-btn--sm"
                  >
                    Export all
                  </a>
                </div>
              ) : null
            }
          >
            {!canViewRequests ? (
              <EmptyState
                title="Request log restricted"
                text="Viewing brochure request details requires brochure request access in Users & access."
              />
            ) : (
              <>
                <p className="c-adm-brochures__hint">
                  {reqsForSelected.length} request{reqsForSelected.length === 1 ? '' : 's'} for this brochure · {initialRequests.length} across all brochures.
                </p>
                <DataTable
                  caption={`Requests for ${draft.title || 'brochure'}`}
                  columns={REQ_COLUMNS}
                  rows={reqRows}
                  empty={
                    <EmptyState
                      title="No requests yet"
                      text="Submissions from this brochure's request form will appear here with the PDF version sent."
                    />
                  }
                />
              </>
            )}
          </FieldCard>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmMode === 'publish'}
        title={draft.hasLive ? 'Publish brochure changes?' : 'Publish this brochure?'}
        text={
          draft.pendingPdfReplace
            ? `Visitors at /brochures/${draft.slug} will now receive v${(draft.liveVersion ?? draft.version) + 1} (${draft.filename}). Older requests keep pointing to their original version.`
            : `Make "${draft.title}" live at /brochures/${draft.slug}.`
        }
        confirmLabel={draft.hasLive ? 'Publish changes' : 'Publish brochure'}
        busyLabel="Publishing…"
        onConfirm={() => void persist('publish')}
        onCancel={() => setConfirmMode(null)}
      />

      <ConfirmDialog
        open={confirmMode === 'unpublish'}
        title="Unpublish this brochure?"
        text="It will be hidden from /brochures immediately, while existing request logs remain intact."
        confirmLabel="Unpublish"
        tone="danger"
        onConfirm={() => void persist('unpublish')}
        onCancel={() => setConfirmMode(null)}
      />

      <ConfirmDialog
        open={confirmMode === 'discard'}
        title="Discard unpublished changes?"
        text="This reverts your draft fields, cover, and pending PDF back to the currently published version."
        confirmLabel="Discard changes"
        tone="danger"
        onConfirm={() => void discardDraftChanges()}
        onCancel={() => setConfirmMode(null)}
      />
    </div>
  )
}
