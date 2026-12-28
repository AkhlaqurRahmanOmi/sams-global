'use client'

import { Link } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { type ChangeEvent, useMemo, useState } from 'react'

import { countStarterPlaceholders } from '@/lib/pages/fill'
import { fromCreatedPageContent } from '@/lib/pages/serialize'
import { type ExistingPageSlugEntry, normalizePageSlug, validatePageSlug } from '@/lib/pages/slug'
import { PAGE_STARTERS } from '@/lib/pages/starters'
import type { CreatedPageContent, PageSection, PageStarterKey } from '@/lib/pages/types'

import { Button } from '../atoms/Button'
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog'
import { CropPreview } from '../molecules/CropPreview'
import { FieldCard } from '../molecules/FieldCard'
import { FocalPointPicker } from '../molecules/FocalPointPicker'
import { StatusBar } from '../molecules/StatusBar'
import { EditorWithPreview } from '../organisms/EditorWithPreview'
import { PreviewBridgeFrame } from '../organisms/PreviewBridge'
import type {
  PageBrochureOption,
  PageMediaOption,
  PageStatOption,
} from './BlockEditor'
import { SectionBuilder } from './SectionBuilder'

export type PageEditorMeta = {
  id: string | null
  status: 'published' | 'draft'
  hasPublishedDoc: boolean
  archived: boolean
  everPublished: boolean
  inNav: boolean
  navLabel: string
  replacementOf: { id: string; title: string; slug: string } | null
  openReplacementId: string | null
  metaTitle: string
  metaDescription: string
}

export type PagesEditClientProps = {
  initialContent: CreatedPageContent
  initialMeta: PageEditorMeta
  mediaOptions: readonly PageMediaOption[]
  brochures: readonly PageBrochureOption[]
  statistics: readonly PageStatOption[]
  existingPages: readonly ExistingPageSlugEntry[]
  canEdit: boolean
  canPublish: boolean
  isAdmin: boolean
  readOnlyViewAs: boolean
}

type ConfirmKind = 'archive' | 'restore' | 'remove' | 'publishReplacement' | null

export function PagesEditClient({
  initialContent,
  initialMeta,
  mediaOptions: initialMedia,
  brochures,
  statistics,
  existingPages,
  canEdit,
  canPublish,
  isAdmin,
  readOnlyViewAs,
}: PagesEditClientProps) {
  const router = useRouter()
  const [content, setContent] = useState<CreatedPageContent>(initialContent)
  const [meta, setMeta] = useState<PageEditorMeta>(initialMeta)
  const [mediaOptions, setMediaOptions] = useState<PageMediaOption[]>([...initialMedia])
  const [slugLocked, setSlugLocked] = useState(
    Boolean(initialMeta.id && initialMeta.everPublished) || Boolean(initialMeta.replacementOf),
  )
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop')
  const [showPreview, setShowPreview] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmKind, setConfirmKind] = useState<ConfirmKind>(null)
  const [replaceOpen, setReplaceOpen] = useState(false)
  const [replaceStarter, setReplaceStarter] = useState<PageStarterKey>('blank')

  const disabled = !canEdit || readOnlyViewAs
  const isReplacement = Boolean(meta.replacementOf)
  const placeholders = useMemo(() => countStarterPlaceholders(content), [content])

  const slugError = useMemo(() => {
    if (isReplacement || slugLocked) return null
    const check = validatePageSlug(content.slug, {
      currentId: meta.id ?? undefined,
      existingPages,
    })
    return check === true ? null : check
  }, [content.slug, existingPages, isReplacement, meta.id, slugLocked])

  const statusTone = meta.archived
    ? 'archived'
    : isReplacement
      ? 'pending'
      : meta.status === 'published'
        ? 'published'
        : 'draft'

  const statusLabel = meta.archived
    ? 'Archived'
    : isReplacement
      ? 'Replacement draft'
      : meta.status === 'published'
        ? 'Published'
        : 'Draft'

  const canArchive = Boolean(
    isAdmin &&
      !readOnlyViewAs &&
      meta.id &&
      !meta.archived &&
      !isReplacement &&
      (meta.everPublished || meta.status === 'published'),
  )
  const canRestore = Boolean(isAdmin && !readOnlyViewAs && meta.id && meta.archived)
  const canReplace = Boolean(
    isAdmin &&
      !readOnlyViewAs &&
      meta.id &&
      !meta.archived &&
      !isReplacement &&
      (meta.everPublished || meta.status === 'published'),
  )
  const canRemoveDraft = Boolean(
    isAdmin && !readOnlyViewAs && meta.id && !meta.everPublished && meta.status !== 'published',
  )

  const handleSave = async (targetStatus: 'draft' | 'published') => {
    if (disabled || saving) return
    if (targetStatus === 'published' && (!canPublish || isReplacement || meta.archived)) return
    if (!content.title.trim()) {
      setError('Enter a page title before saving.')
      return
    }
    if (!isReplacement && slugError) {
      setError(slugError)
      return
    }

    setSaving(true)
    setError(null)
    setFlash(null)
    try {
      const payloadBody: Record<string, unknown> = {
        ...fromCreatedPageContent(content),
        inNav: meta.inNav,
        navLabel: meta.inNav ? meta.navLabel.trim() || content.title.trim() : '',
        meta: {
          title: meta.metaTitle,
          description: meta.metaDescription,
        },
        _status: targetStatus,
      }
      if (isReplacement) {
        delete payloadBody.slug
      }

      const isCreate = !meta.id
      const url = isCreate
        ? '/api/pages?draft=true'
        : targetStatus === 'draft'
          ? `/api/pages/${meta.id}?draft=true`
          : `/api/pages/${meta.id}`

      const res = await fetch(url, {
        method: isCreate ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadBody),
      })
      const body = (await res.json().catch(() => ({}))) as {
        doc?: { id?: string | number; slug?: string; everPublished?: boolean }
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not save page.')
        return
      }

      if (isCreate && body.doc?.id) {
        router.push(`/admin/collections/pages/${String(body.doc.id)}`)
        router.refresh()
        return
      }

      setMeta((m) => ({
        ...m,
        status: targetStatus,
        hasPublishedDoc: targetStatus === 'published' ? true : m.hasPublishedDoc,
        everPublished: targetStatus === 'published' ? true : Boolean(body.doc?.everPublished ?? m.everPublished),
      }))
      if (targetStatus === 'published') setSlugLocked(true)
      setFlash(targetStatus === 'published' ? 'Page published live.' : 'Draft saved.')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const handleLifecycleConfirm = async () => {
    if (!meta.id || !confirmKind) return
    const action = confirmKind
    setConfirmKind(null)
    setError(null)
    setFlash(null)
    setSaving(true)
    try {
      const endpointMap: Record<Exclude<ConfirmKind, null>, string> = {
        archive: `/api/pages/${meta.id}/archive`,
        restore: `/api/pages/${meta.id}/restore`,
        remove: `/api/pages/${meta.id}/remove-draft`,
        publishReplacement: `/api/pages/${meta.id}/publish-replacement`,
      }
      const res = await fetch(endpointMap[action], { method: 'POST' })
      const body = (await res.json().catch(() => ({}))) as {
        id?: string | number
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Action failed.')
        return
      }

      if (action === 'remove') {
        router.push('/admin/collections/pages')
        router.refresh()
        return
      }
      if (action === 'publishReplacement' && body.id) {
        router.push(`/admin/collections/pages/${String(body.id)}`)
        router.refresh()
        return
      }
      setMeta((m) => ({
        ...m,
        archived: action === 'archive',
        status: action === 'archive' ? 'draft' : m.status,
      }))
      setFlash(action === 'archive' ? 'Page archived (public route now returns 410).' : 'Page restored.')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const handleCreateReplacement = async () => {
    if (!meta.id || saving) return
    setSaving(true)
    setError(null)
    try {
      const res = await fetch(`/api/pages/${meta.id}/replace`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ starter: replaceStarter }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        id?: string | number
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok || !body.id) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not create replacement draft.')
        return
      }
      setReplaceOpen(false)
      router.push(`/admin/collections/pages/${String(body.id)}`)
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const handleHeroPhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || disabled) return
    setUploadingPhoto(true)
    setError(null)
    try {
      const alt = content.hero.image?.alt?.trim() || content.hero.headline.trim() || content.title.trim() || 'Hero image'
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
      const added: PageMediaOption = {
        id: String(body.doc.id),
        url: (body.doc.url ?? '').replace(/\/+$/, ''),
        alt: body.doc.alt ?? alt,
        filename: body.doc.filename ?? file.name,
      }
      setMediaOptions((prev) => [added, ...prev])
      setContent((c) => ({
        ...c,
        hero: {
          ...c.hero,
          useOwnPhoto: true,
          image: {
            mediaId: added.id,
            src: added.url,
            alt: added.alt,
            x: c.hero.image?.x ?? 50,
            y: c.hero.image?.y ?? 50,
            zoom: c.hero.image?.zoom ?? 1,
          },
        },
      }))
      setFlash('Hero photo uploaded and selected.')
    } finally {
      setUploadingPhoto(false)
    }
  }

  const updateSections = (sections: PageSection[]) => {
    setContent((c) => ({ ...c, sections }))
  }

  const heroImage = content.hero.image ?? {}
  const heroPhotoSrc = heroImage.src ?? ''

  return (
    <div className="c-adm-pages">
      <StatusBar
        title={content.title || 'New page'}
        statusLabel={statusLabel}
        statusTone={statusTone}
        detail={
          placeholders > 0
            ? `${placeholders} unfilled placeholder block${placeholders === 1 ? '' : 's'} (hidden until filled)`
            : 'All starter blocks filled'
        }
        saving={saving}
        actions={
          <>
            {!disabled ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void handleSave('draft')}
                disabled={saving}
              >
                {saving ? 'Saving…' : 'Save draft'}
              </Button>
            ) : null}
            <Button
              variant="secondary"
              size="sm"
              aria-pressed={showPreview}
              onClick={() => setShowPreview((v) => !v)}
              disabled={saving}
            >
              {showPreview ? 'Hide preview' : 'Show preview'}
            </Button>
            {!isReplacement && !meta.archived ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => void handleSave('published')}
                disabled={saving || disabled || !canPublish}
                title={
                  !canPublish ? 'Only publishers or administrators can publish pages.' : undefined
                }
              >
                Publish
              </Button>
            ) : null}
            {meta.hasPublishedDoc && !meta.archived && !isReplacement && content.slug ? (
              <a
                className="c-adm-btn c-adm-btn--secondary c-adm-btn--sm"
                href={`/${content.slug}/`}
                target="_blank"
                rel="noopener noreferrer"
              >
                View page
              </a>
            ) : null}
            {isReplacement && isAdmin && !readOnlyViewAs ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setConfirmKind('publishReplacement')}
                disabled={saving}
              >
                Publish replacement
              </Button>
            ) : null}
            {canReplace ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setReplaceOpen((v) => !v)}
                disabled={saving}
              >
                Replace at this link
              </Button>
            ) : null}
            {canArchive ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirmKind('archive')}
                disabled={saving}
              >
                Archive
              </Button>
            ) : null}
            {canRestore ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirmKind('restore')}
                disabled={saving}
              >
                Restore
              </Button>
            ) : null}
            {canRemoveDraft ? (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmKind('remove')}
                disabled={saving}
              >
                Remove draft
              </Button>
            ) : null}
          </>
        }
      />

      {flash ? (
        <p className="c-adm-pages__flash" role="status">
          {flash}
        </p>
      ) : null}
      {error ? (
        <p className="c-adm-pages__error" role="alert">
          {error}
        </p>
      ) : null}

      {isReplacement && meta.replacementOf ? (
        <div className="c-adm-pages__banner" role="status">
          You are editing a <strong>replacement draft</strong> for{' '}
          <code>/{meta.replacementOf.slug}/</code> ({meta.replacementOf.title}). The live page stays
          unchanged until an administrator clicks <strong>Publish replacement</strong>.{' '}
          <Link href={`/admin/collections/pages/${meta.replacementOf.id}`}>
            View live page in admin
          </Link>
        </div>
      ) : null}

      {!isReplacement && meta.openReplacementId ? (
        <div className="c-adm-pages__banner" role="status">
          There is an open replacement draft for this address.{' '}
          <Link href={`/admin/collections/pages/${meta.openReplacementId}`}>
            Open replacement draft
          </Link>
        </div>
      ) : null}

      {replaceOpen && canReplace ? (
        <FieldCard
          title="Replace page at this link"
          description={`Creates a fresh draft that will replace /${content.slug}/ once an administrator publishes the replacement.`}
        >
          <div className="c-adm-pages__starters" role="radiogroup" aria-label="Replacement starter">
            {PAGE_STARTERS.map((opt) => (
              <label
                key={opt.key}
                className={`c-adm-pages__starter-card${replaceStarter === opt.key ? ' c-adm-pages__starter-card--active' : ''}`}
              >
                <input
                  type="radio"
                  name="replace-starter"
                  value={opt.key}
                  checked={replaceStarter === opt.key}
                  onChange={() => setReplaceStarter(opt.key)}
                />
                <span className="c-adm-pages__field">
                  <span className="c-adm-pages__label">{opt.label}</span>
                  <span className="c-adm-pages__help">{opt.help}</span>
                </span>
              </label>
            ))}
          </div>
          <div className="c-adm-pages__row-actions">
            <Button variant="primary" onClick={() => void handleCreateReplacement()} disabled={saving}>
              Create replacement draft
            </Button>
            <Button variant="secondary" onClick={() => setReplaceOpen(false)}>
              Cancel
            </Button>
          </div>
        </FieldCard>
      ) : null}

      <EditorWithPreview
        previewHeading="Live page preview"
        previewSubtitle="Unfilled blocks and hidden sections never render on the live site."
        showPreview={showPreview}
        showViewportSwitch
        viewport={viewport}
        onViewportChange={setViewport}
        preview={
          <PreviewBridgeFrame
            channel="page"
            src={meta.id ? `/_preview/page/${meta.id}` : '/_preview/page/new'}
            title="Page live preview"
            payload={content}
            viewport={viewport}
          />
        }
      >
        <div className="c-adm-pages__field">
          <FieldCard title="Page settings" description="Title, web address, and navigation visibility.">
            <div className="c-adm-pages__grid2">
              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label" htmlFor="page-title">
                  Page title
                </label>
                <input
                  id="page-title"
                  className="c-adm-pages__input"
                  disabled={disabled}
                  value={content.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value
                    setContent((c) => ({
                      ...c,
                      title: nextTitle,
                      slug:
                        !meta.id && !slugLocked
                          ? normalizePageSlug(nextTitle)
                          : c.slug,
                    }))
                  }}
                />
              </div>

              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label" htmlFor="page-slug">
                  Web address (slug)
                </label>
                {isReplacement ? (
                  <p className="c-adm-pages__help">
                    Assigned to <code>/{meta.replacementOf?.slug ?? ''}/</code> upon replacement
                    publish.
                  </p>
                ) : (
                  <>
                    <div className="c-adm-pages__slug-row">
                      <code className="c-adm-pages__slug-code">/{content.slug || 'page'}/</code>
                      {!meta.everPublished ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={disabled}
                          onClick={() => setSlugLocked((v) => !v)}
                        >
                          {slugLocked ? 'Edit link' : 'Done'}
                        </Button>
                      ) : (
                        <span className="c-adm-pages__help">Fixed after publish</span>
                      )}
                    </div>
                    {!slugLocked ? (
                      <input
                        id="page-slug"
                        className="c-adm-pages__input"
                        disabled={disabled}
                        value={content.slug}
                        onChange={(e) =>
                          setContent((c) => ({ ...c, slug: normalizePageSlug(e.target.value) }))
                        }
                      />
                    ) : null}
                    {slugError ? (
                      <p className="c-adm-pages__error" role="alert">
                        {slugError}
                      </p>
                    ) : null}
                  </>
                )}
              </div>
            </div>

            <label className="c-adm-pages__check">
              <input
                type="checkbox"
                disabled={disabled}
                checked={meta.inNav}
                onChange={(e) => setMeta((m) => ({ ...m, inNav: e.target.checked }))}
              />
              <span>Show in the main navigation when published</span>
            </label>

            {meta.inNav ? (
              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label" htmlFor="page-nav-label">
                  Navigation label
                </label>
                <input
                  id="page-nav-label"
                  className="c-adm-pages__input"
                  disabled={disabled}
                  value={meta.navLabel}
                  onChange={(e) => setMeta((m) => ({ ...m, navLabel: e.target.value }))}
                  placeholder={content.title || 'Optional shorter label'}
                />
              </div>
            ) : null}
          </FieldCard>

          <FieldCard
            title="Hero"
            description="Opening banner at the top of the page. Buttons without both a label and valid link stay hidden."
          >
            <div className="c-adm-pages__field">
              <label className="c-adm-pages__label" htmlFor="hero-headline">
                Headline
              </label>
              <input
                id="hero-headline"
                className="c-adm-pages__input"
                disabled={disabled}
                value={content.hero.headline}
                onChange={(e) =>
                  setContent((c) => ({ ...c, hero: { ...c.hero, headline: e.target.value } }))
                }
              />
            </div>

            <div className="c-adm-pages__grid2">
              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label" htmlFor="hero-subtitle">
                  Subtitle
                </label>
                <textarea
                  id="hero-subtitle"
                  className="c-adm-pages__textarea"
                  rows={2}
                  disabled={disabled}
                  value={content.hero.subtitle ?? ''}
                  onChange={(e) =>
                    setContent((c) => ({ ...c, hero: { ...c.hero, subtitle: e.target.value } }))
                  }
                />
              </div>
              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label" htmlFor="hero-details">
                  Details (date, venue, audience…)
                </label>
                <textarea
                  id="hero-details"
                  className="c-adm-pages__textarea"
                  rows={2}
                  disabled={disabled}
                  value={content.hero.details ?? ''}
                  onChange={(e) =>
                    setContent((c) => ({ ...c, hero: { ...c.hero, details: e.target.value } }))
                  }
                />
              </div>
            </div>

            <div className="c-adm-pages__grid2">
              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label" htmlFor="hero-pri-label">
                  Primary button label
                </label>
                <input
                  id="hero-pri-label"
                  className="c-adm-pages__input"
                  disabled={disabled}
                  value={content.hero.primaryLabel ?? ''}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      hero: { ...c.hero, primaryLabel: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label" htmlFor="hero-pri-href">
                  Primary button link
                </label>
                <input
                  id="hero-pri-href"
                  className="c-adm-pages__input"
                  disabled={disabled}
                  value={content.hero.primaryHref ?? ''}
                  onChange={(e) =>
                    setContent((c) => ({ ...c, hero: { ...c.hero, primaryHref: e.target.value } }))
                  }
                  placeholder="/book-a-demo/ or #register"
                />
              </div>
              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label" htmlFor="hero-sec-label">
                  Secondary button label
                </label>
                <input
                  id="hero-sec-label"
                  className="c-adm-pages__input"
                  disabled={disabled}
                  value={content.hero.secondaryLabel ?? ''}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      hero: { ...c.hero, secondaryLabel: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label" htmlFor="hero-sec-href">
                  Secondary button link
                </label>
                <input
                  id="hero-sec-href"
                  className="c-adm-pages__input"
                  disabled={disabled}
                  value={content.hero.secondaryHref ?? ''}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      hero: { ...c.hero, secondaryHref: e.target.value },
                    }))
                  }
                  placeholder="/brochures/"
                />
              </div>
            </div>

            <label className="c-adm-pages__check">
              <input
                type="checkbox"
                disabled={disabled}
                checked={Boolean(content.hero.useOwnPhoto)}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    hero: { ...c.hero, useOwnPhoto: e.target.checked },
                  }))
                }
              />
              <span>Use the page&apos;s own photo and crop</span>
            </label>

            {content.hero.useOwnPhoto ? (
              <div className="c-adm-pages__subbox">
                <div className="c-adm-pages__row-head">
                  <span className="c-adm-pages__label">Hero photo</span>
                  <label className="c-adm-btn c-adm-btn--secondary c-adm-btn--sm">
                    {uploadingPhoto ? 'Uploading…' : 'Upload photo'}
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      disabled={disabled || uploadingPhoto}
                      onChange={handleHeroPhotoUpload}
                    />
                  </label>
                </div>

                <div className="c-adm-pages__thumb-strip">
                  <button
                    type="button"
                    disabled={disabled}
                    className={`c-adm-pages__thumb-btn${!heroPhotoSrc ? ' c-adm-pages__thumb-btn--active' : ''}`}
                    onClick={() =>
                      setContent((c) => ({
                        ...c,
                        hero: {
                          ...c.hero,
                          image: { ...c.hero.image, mediaId: null, src: '' },
                        },
                      }))
                    }
                  >
                    <span className="c-adm-pages__help">No photo</span>
                  </button>
                  {mediaOptions.slice(0, 16).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={disabled}
                      className={`c-adm-pages__thumb-btn${heroImage.mediaId === opt.id ? ' c-adm-pages__thumb-btn--active' : ''}`}
                      onClick={() =>
                        setContent((c) => ({
                          ...c,
                          hero: {
                            ...c.hero,
                            image: {
                              mediaId: opt.id,
                              src: opt.url,
                              alt: opt.alt || c.hero.image?.alt || '',
                              x: c.hero.image?.x ?? 50,
                              y: c.hero.image?.y ?? 50,
                              zoom: c.hero.image?.zoom ?? 1,
                            },
                          },
                        }))
                      }
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={opt.url} alt="" className="c-adm-pages__thumb-img" />
                    </button>
                  ))}
                </div>

                {heroPhotoSrc ? (
                  <>
                    <div className="c-adm-pages__field">
                      <label className="c-adm-pages__label" htmlFor="hero-photo-alt">
                        Photo description (alt text)
                      </label>
                      <input
                        id="hero-photo-alt"
                        className="c-adm-pages__input"
                        disabled={disabled}
                        value={heroImage.alt ?? ''}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            hero: {
                              ...c.hero,
                              image: { ...c.hero.image, alt: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    <FocalPointPicker
                      x={heroImage.x ?? 50}
                      y={heroImage.y ?? 50}
                      zoom={heroImage.zoom ?? 1}
                      disabled={disabled}
                      onChange={(crop) =>
                        setContent((c) => ({
                          ...c,
                          hero: {
                            ...c.hero,
                            image: { ...c.hero.image, ...crop },
                          },
                        }))
                      }
                    />
                    <CropPreview
                      src={heroPhotoSrc}
                      alt={heroImage.alt ?? ''}
                      x={heroImage.x ?? 50}
                      y={heroImage.y ?? 50}
                      zoom={heroImage.zoom ?? 1}
                    />
                  </>
                ) : null}
              </div>
            ) : (
              <p className="c-adm-pages__help">
                Turn on &ldquo;Use the page&apos;s own photo and crop&rdquo; to attach a bespoke hero
                image and focal crop for this page.
              </p>
            )}
          </FieldCard>

          <FieldCard
            title="Sections"
            description="Build sections with 1 or 2 columns, choose backgrounds, or hide sections without losing their blocks."
          >
            <SectionBuilder
              sections={content.sections}
              mediaOptions={mediaOptions}
              brochures={brochures}
              statistics={statistics}
              disabled={disabled}
              onChange={updateSections}
            />
          </FieldCard>

          <FieldCard title="Search & sharing (SEO)" description="Optional metadata for search engines and link previews.">
            <div className="c-adm-pages__grid2">
              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label" htmlFor="page-meta-title">
                  SEO title
                </label>
                <input
                  id="page-meta-title"
                  className="c-adm-pages__input"
                  disabled={disabled}
                  value={meta.metaTitle}
                  onChange={(e) => setMeta((m) => ({ ...m, metaTitle: e.target.value }))}
                  placeholder={content.title}
                />
              </div>
              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label" htmlFor="page-meta-desc">
                  SEO description
                </label>
                <input
                  id="page-meta-desc"
                  className="c-adm-pages__input"
                  disabled={disabled}
                  value={meta.metaDescription}
                  onChange={(e) => setMeta((m) => ({ ...m, metaDescription: e.target.value }))}
                />
              </div>
            </div>
          </FieldCard>
        </div>
      </EditorWithPreview>

      <ConfirmDialog
        open={confirmKind === 'archive'}
        title="Archive this page?"
        text={`The public link /${content.slug}/ will stop working and return HTTP 410 Gone. You can restore it later from Show archived pages.`}
        confirmLabel="Archive page"
        tone="danger"
        onConfirm={handleLifecycleConfirm}
        onCancel={() => setConfirmKind(null)}
      />
      <ConfirmDialog
        open={confirmKind === 'restore'}
        title="Restore this page?"
        text={`Restores /${content.slug}/ as a draft or published page depending on prior versions.`}
        confirmLabel="Restore page"
        onConfirm={handleLifecycleConfirm}
        onCancel={() => setConfirmKind(null)}
      />
      <ConfirmDialog
        open={confirmKind === 'remove'}
        title="Remove unpublished draft?"
        text="This draft has never been published and will be permanently deleted."
        confirmLabel="Remove draft"
        tone="danger"
        onConfirm={handleLifecycleConfirm}
        onCancel={() => setConfirmKind(null)}
      />
      <ConfirmDialog
        open={confirmKind === 'publishReplacement'}
        title="Publish replacement at live link?"
        text={`Replaces /${meta.replacementOf?.slug ?? ''}/ immediately with this draft and removes the separate replacement entry.`}
        confirmLabel="Publish replacement"
        onConfirm={handleLifecycleConfirm}
        onCancel={() => setConfirmKind(null)}
      />
    </div>
  )
}
