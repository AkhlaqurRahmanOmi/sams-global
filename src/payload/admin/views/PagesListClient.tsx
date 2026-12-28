'use client'

import { useRouter } from 'next/navigation'
import { type FormEvent, useMemo, useState } from 'react'

import { fromCreatedPageContent } from '@/lib/pages/serialize'
import { normalizePageSlug, type ExistingPageSlugEntry, validatePageSlug } from '@/lib/pages/slug'
import { buildStarterPage, PAGE_STARTERS } from '@/lib/pages/starters'
import type { PageStarterKey } from '@/lib/pages/types'

import { Button } from '../atoms/Button'
import { Pill, type PillTone } from '../atoms/Pill'
import { DataTable, type DataTableColumn, type DataTableRow } from '../molecules/DataTable'
import { EmptyState } from '../molecules/EmptyState'
import { FieldCard } from '../molecules/FieldCard'

export type PageListRow = {
  key: string
  id: string
  kind: 'builtin' | 'created'
  title: string
  typeLabel: string
  route: string
  linkedFrom: string[]
  statusLabel: string
  statusTone: PillTone
  isDraft: boolean
  isArchived: boolean
  isReplacement: boolean
  replacementTargetLabel?: string
  inNav: boolean
  editHref: string
}

export type PagesListClientProps = {
  rows: readonly PageListRow[]
  existingPages: readonly ExistingPageSlugEntry[]
  canEdit: boolean
  initialCreateOpen?: boolean
}

const COLUMNS: readonly DataTableColumn[] = [
  { key: 'page', label: 'Page' },
  { key: 'link', label: 'Link & where linked from' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions', align: 'right', srOnly: true },
]

export function PagesListClient({
  rows,
  existingPages,
  canEdit,
  initialCreateOpen = false,
}: PagesListClientProps) {
  const router = useRouter()
  const [showArchived, setShowArchived] = useState(false)
  const [createOpen, setCreateOpen] = useState(initialCreateOpen)
  const [starter, setStarter] = useState<PageStarterKey>('blank')
  const [title, setTitle] = useState('')
  const [customSlug, setCustomSlug] = useState('')
  const [editingSlug, setEditingSlug] = useState(false)
  const [inNav, setInNav] = useState(false)
  const [navLabel, setNavLabel] = useState('')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const archivedCount = useMemo(() => rows.filter((r) => r.isArchived).length, [rows])
  const visibleRows = useMemo(
    () => (showArchived ? rows : rows.filter((r) => !r.isArchived)),
    [rows, showArchived],
  )

  const effectiveSlug = useMemo(
    () => normalizePageSlug(editingSlug ? customSlug : title),
    [customSlug, editingSlug, title],
  )

  const slugError = useMemo(() => {
    if (!title.trim() && !(editingSlug && customSlug.trim())) return null
    const check = validatePageSlug(effectiveSlug, { existingPages })
    return check === true ? null : check
  }, [customSlug, editingSlug, effectiveSlug, existingPages, title])

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    if (!canEdit || creating) return
    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setError('Enter a page title.')
      return
    }
    const slugCheck = validatePageSlug(effectiveSlug, { existingPages })
    if (slugCheck !== true) {
      setError(slugCheck)
      return
    }

    setCreating(true)
    setError(null)
    try {
      const built = buildStarterPage(starter, cleanTitle, effectiveSlug)
      const data = {
        ...fromCreatedPageContent(built),
        inNav,
        navLabel: inNav ? navLabel.trim() || cleanTitle : '',
        archived: false,
        everPublished: false,
        _status: 'draft',
      }
      const res = await fetch('/api/pages?draft=true', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const body = (await res.json().catch(() => ({}))) as {
        doc?: { id?: string | number }
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok || !body.doc?.id) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not create page draft.')
        return
      }
      router.push(`/admin/collections/pages/${String(body.doc.id)}`)
      router.refresh()
    } finally {
      setCreating(false)
    }
  }

  const tableRows: DataTableRow[] = visibleRows.map((r) => ({
    key: r.key,
    cells: {
      page: (
        <>
          <span className="c-adm-events__item-title">{r.title}</span>
          <span className="c-adm-events__item-slug">
            {r.typeLabel}
            {r.replacementTargetLabel ? ` · Replacing ${r.replacementTargetLabel}` : ''}
          </span>
        </>
      ),
      link: (
        <>
          <code className="c-adm-pages__slug-code">{r.route}</code>
          <p className="c-adm-pages__help">
            {r.linkedFrom.length > 0
              ? `Linked from: ${r.linkedFrom.join(', ')}`
              : r.inNav
                ? 'Shown in main navigation when published'
                : 'Not linked in navigation or preview cards yet'}
          </p>
        </>
      ),
      status: (
        <div className="c-adm-pages__pills">
          <Pill tone={r.statusTone}>{r.statusLabel}</Pill>
          {r.isDraft && !r.isArchived && r.statusLabel !== 'Draft' && !r.isReplacement ? (
            <Pill tone="draft">Draft edits</Pill>
          ) : null}
          {r.isReplacement ? <Pill tone="pending">Replacement draft</Pill> : null}
        </div>
      ),
      actions: (
        <Button variant="secondary" size="sm" href={r.editHref}>
          Edit
        </Button>
      ),
    },
  }))

  return (
    <div className="c-adm-pages">
      <div className="c-adm-pages__toolbar">
        <label className="c-adm-pages__check">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
          />
          <span>
            Show archived pages{archivedCount > 0 ? ` (${archivedCount})` : ''}
          </span>
        </label>

        {canEdit ? (
          <Button
            variant={createOpen ? 'secondary' : 'primary'}
            onClick={() => {
              setCreateOpen((v) => !v)
              setError(null)
            }}
          >
            {createOpen ? 'Close creator' : 'Create a page'}
          </Button>
        ) : null}
      </div>

      {canEdit && createOpen ? (
        <FieldCard
          title="Create a page"
          description="Pick a starter layout, give the page a title, and check its web address before creating your draft."
        >
          <form className="c-adm-pages__field" onSubmit={handleCreate}>
            {error ? (
              <p className="c-adm-pages__error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="c-adm-pages__starters" role="radiogroup" aria-label="Page starter">
              {PAGE_STARTERS.map((opt) => (
                <label
                  key={opt.key}
                  className={`c-adm-pages__starter-card${starter === opt.key ? ' c-adm-pages__starter-card--active' : ''}`}
                >
                  <input
                    type="radio"
                    name="page-starter"
                    value={opt.key}
                    checked={starter === opt.key}
                    onChange={() => setStarter(opt.key)}
                  />
                  <span className="c-adm-pages__field">
                    <span className="c-adm-pages__label">{opt.label}</span>
                    <span className="c-adm-pages__help">{opt.help}</span>
                  </span>
                </label>
              ))}
            </div>

            <div className="c-adm-pages__grid2">
              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label" htmlFor="new-page-title">
                  Page title
                </label>
                <input
                  id="new-page-title"
                  className="c-adm-pages__input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Autumn Partner Summit"
                />
              </div>

              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label" htmlFor="new-page-slug">
                  Page link
                </label>
                <div className="c-adm-pages__slug-row">
                  <code className="c-adm-pages__slug-code">
                    /{effectiveSlug || 'your-page'}/
                  </code>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      if (!editingSlug) setCustomSlug(effectiveSlug)
                      setEditingSlug((v) => !v)
                    }}
                  >
                    {editingSlug ? 'Auto link' : 'Edit link'}
                  </Button>
                </div>
                {editingSlug ? (
                  <input
                    id="new-page-slug"
                    className="c-adm-pages__input"
                    value={customSlug}
                    onChange={(e) => setCustomSlug(e.target.value)}
                    placeholder="your-page-slug"
                  />
                ) : null}
                {slugError ? (
                  <p className="c-adm-pages__error" role="alert">
                    {slugError}
                  </p>
                ) : null}
              </div>
            </div>

            <label className="c-adm-pages__check">
              <input
                type="checkbox"
                checked={inNav}
                onChange={(e) => setInNav(e.target.checked)}
              />
              <span>Show in the main navigation when published</span>
            </label>

            {inNav ? (
              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label" htmlFor="new-page-nav-label">
                  Navigation label
                </label>
                <input
                  id="new-page-nav-label"
                  className="c-adm-pages__input"
                  value={navLabel}
                  onChange={(e) => setNavLabel(e.target.value)}
                  placeholder={title || 'Optional shorter navigation label'}
                />
              </div>
            ) : null}

            <div className="c-adm-pages__row-actions">
              <Button variant="primary" type="submit" disabled={creating || Boolean(slugError)}>
                {creating ? 'Creating draft…' : 'Create page draft'}
              </Button>
            </div>
          </form>
        </FieldCard>
      ) : null}

      <DataTable
        caption="Built-in and created pages"
        columns={COLUMNS}
        rows={tableRows}
        empty={
          <EmptyState
            title="No pages found"
            text="Create a new landing page or toggle archived pages above."
            action={
              canEdit ? (
                <Button variant="primary" onClick={() => setCreateOpen(true)}>
                  Create a page
                </Button>
              ) : undefined
            }
          />
        }
      />
    </div>
  )
}
