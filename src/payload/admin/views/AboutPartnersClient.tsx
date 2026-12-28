'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { Button } from '../atoms/Button'
import { Pill } from '../atoms/Pill'
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog'
import { EmptyState } from '../molecules/EmptyState'
import { FieldCard } from '../molecules/FieldCard'
import { StatusBar } from '../molecules/StatusBar'
import { AdminPageHeader } from '../organisms/AdminPageHeader'

export type AboutPartnerDraftState = {
  partnersEyebrow: string
  partnersHeading: string
  partnersLead: string
  quotesHeading: string
  quotesIntro: string
  devHeading: string
  collabHeading: string
  collabIntro: string
  devIds: string[]
  collabIds: string[]
  aboutStatId: string
}

export type OrganisationItem = {
  id: string
  name: string
  kind: 'university' | 'agency' | 'sector-body'
  logoId: string | null
  logoUrl: string
  logoRightsConfirmed: boolean
  website: string
  description: string
  partnerOrder: number
}

export type StatisticOption = {
  id: string
  value: string
  label: string
  note: string
}

type Props = {
  aboutPageId: string
  aboutSlotId: string
  hasLivePage: boolean
  initialDraft: AboutPartnerDraftState
  initialLive: AboutPartnerDraftState
  initialOrganisations: OrganisationItem[]
  statOptions: StatisticOption[]
  approvedTestimonialsCount: number
  checkTestimonials: string[]
  canEdit: boolean
  canPublish: boolean
}

function moveId(list: readonly string[], index: number, delta: -1 | 1): string[] {
  const target = index + delta
  if (target < 0 || target >= list.length) return [...list]
  const next = [...list]
  const [moved] = next.splice(index, 1)
  next.splice(target, 0, moved)
  return next
}

/** Custom About › Our partners editor screen (spec 19 AD-6, Task B9). */
export function AboutPartnersClient({
  aboutPageId,
  aboutSlotId,
  hasLivePage,
  initialDraft,
  initialLive,
  initialOrganisations,
  statOptions,
  approvedTestimonialsCount,
  checkTestimonials,
  canEdit,
  canPublish,
}: Props) {
  const router = useRouter()

  const [state, setState] = useState<AboutPartnerDraftState>(initialDraft)
  const [savedDraft, setSavedDraft] = useState<AboutPartnerDraftState>(initialDraft)
  const [liveState, setLiveState] = useState<AboutPartnerDraftState>(initialLive)
  const [orgs, setOrgs] = useState<OrganisationItem[]>(initialOrganisations)

  const [addDevId, setAddDevId] = useState('')
  const [addCollabId, setAddCollabId] = useState('')
  const [newOrgName, setNewOrgName] = useState('')
  const [newOrgTarget, setNewOrgTarget] = useState<'dev' | 'collab' | null>(null)

  const [saving, setSaving] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmDiscard, setConfirmDiscard] = useState(false)

  const hasUnsaved = JSON.stringify(state) !== JSON.stringify(savedDraft)
  const hasDraftDiff = JSON.stringify(savedDraft) !== JSON.stringify(liveState)
  const statusLabel = hasUnsaved
    ? 'Unsaved changes'
    : hasDraftDiff
      ? 'Draft not yet published'
      : 'Published'
  const statusTone = hasUnsaved ? 'review' : hasDraftDiff ? 'draft' : 'published'

  const orgById = new Map(orgs.map((o) => [o.id, o]))
  const devPartners = state.devIds.map((id) => orgById.get(id)).filter((o): o is OrganisationItem => Boolean(o))
  const collaborations = state.collabIds
    .map((id) => orgById.get(id))
    .filter((o): o is OrganisationItem => Boolean(o))

  const missingLogos = devPartners.filter((p) => !p.logoUrl).map((p) => p.name)
  const warnings = [
    checkTestimonials.length
      ? `${checkTestimonials.length} testimonial${checkTestimonials.length === 1 ? ' needs' : 's need'} checking (${checkTestimonials.join(', ')})`
      : '',
    missingLogos.length
      ? `${missingLogos.length} development partner${missingLogos.length === 1 ? ' needs a logo' : 's need logos'} (${missingLogos.join(', ')})`
      : '',
  ].filter(Boolean)

  const availableForDev = orgs.filter((o) => !state.devIds.includes(o.id))
  const availableForCollab = orgs.filter((o) => !state.collabIds.includes(o.id))
  const selectedStat = statOptions.find((s) => s.id === state.aboutStatId) ?? null

  const createOrganisation = async () => {
    const trimmed = newOrgName.trim()
    if (!trimmed || !canEdit || !newOrgTarget) return
    setError(null)
    setSaving(true)
    try {
      const res = await fetch('/api/organisations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmed,
          kind: newOrgTarget === 'collab' ? 'sector-body' : 'university',
          partnerOrder: orgs.length,
          _status: 'draft',
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        doc?: { id?: string }
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok || !body.doc?.id) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not create organisation.')
        return
      }
      const created: OrganisationItem = {
        id: String(body.doc.id),
        name: trimmed,
        kind: newOrgTarget === 'collab' ? 'sector-body' : 'university',
        logoId: null,
        logoUrl: '',
        logoRightsConfirmed: false,
        website: '',
        description: '',
        partnerOrder: orgs.length,
      }
      setOrgs((prev) => [...prev, created])
      setState((prev) => ({
        ...prev,
        devIds: newOrgTarget === 'dev' ? [...prev.devIds, created.id] : prev.devIds,
        collabIds: newOrgTarget === 'collab' ? [...prev.collabIds, created.id] : prev.collabIds,
      }))
      setNewOrgName('')
      setNewOrgTarget(null)
      setFlash(`Created "${trimmed}" and added it to your draft order.`)
    } finally {
      setSaving(false)
    }
  }

  const persist = async (mode: 'draft' | 'publish') => {
    if (!aboutPageId) {
      setError('The About page document could not be found in Site Pages.')
      return
    }
    setError(null)
    setFlash(null)
    setSaving(true)
    try {
      const targetStatus = mode === 'publish' ? 'published' : 'draft'
      const pageUrl =
        mode === 'draft' ? `/api/site-pages/${aboutPageId}?draft=true` : `/api/site-pages/${aboutPageId}`

      const existingRes = await fetch(`/api/site-pages/${aboutPageId}?draft=true&depth=0`).catch(
        () => null,
      )
      const existingDoc = (await existingRes?.json().catch(() => null)) as {
        about?: Record<string, unknown>
      } | null
      const existingAbout = existingDoc?.about ?? {}
      const existingDev =
        existingAbout.devPartners && typeof existingAbout.devPartners === 'object'
          ? (existingAbout.devPartners as Record<string, unknown>)
          : {}
      const existingCollab =
        existingAbout.collaborations && typeof existingAbout.collaborations === 'object'
          ? (existingAbout.collaborations as Record<string, unknown>)
          : {}

      const pageRes = await fetch(pageUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          about: {
            ...existingAbout,
            partners: {
              eyebrow: state.partnersEyebrow,
              heading: state.partnersHeading,
              lead: state.partnersLead,
            },
            quotes: {
              heading: state.quotesHeading,
              intro: state.quotesIntro,
            },
            devPartners: {
              ...existingDev,
              heading: state.devHeading,
              organisations: state.devIds,
            },
            collaborations: {
              ...existingCollab,
              heading: state.collabHeading,
              intro: state.collabIntro,
              organisations: state.collabIds,
            },
          },
          _status: targetStatus,
        }),
      })
      const pageBody = (await pageRes.json().catch(() => ({}))) as {
        errors?: { message?: string }[]
        message?: string
      }
      if (!pageRes.ok) {
        setError(pageBody.errors?.[0]?.message ?? pageBody.message ?? 'Could not save About partners.')
        return
      }

      // Persist explicit `partnerOrder` values onto each listed organisation.
      const combinedOrder = [...state.devIds, ...state.collabIds.filter((id) => !state.devIds.includes(id))]
      await Promise.all(
        combinedOrder.map((orgId, index) => {
          const url = mode === 'draft' ? `/api/organisations/${orgId}?draft=true` : `/api/organisations/${orgId}`
          return fetch(url, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ partnerOrder: index + 1 }),
          }).catch(() => null)
        }),
      )

      if (aboutSlotId) {
        const slotUrl =
          mode === 'draft'
            ? `/api/placement-slots/${aboutSlotId}?draft=true`
            : `/api/placement-slots/${aboutSlotId}`
        await fetch(slotUrl, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            statistics: state.aboutStatId ? [state.aboutStatId] : [],
            _status: targetStatus,
          }),
        }).catch(() => null)
      }

      setSavedDraft(state)
      if (mode === 'publish') {
        setLiveState(state)
        setFlash('Published About › Our partners to the live site.')
      } else {
        setFlash('Draft saved for About › Our partners.')
      }
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const discardChanges = async () => {
    setState(liveState)
    setSavedDraft(liveState)
    setConfirmDiscard(false)
    setFlash('Unsaved changes discarded.')
  }

  return (
    <div className="c-adm-partners">
      <AdminPageHeader
        breadcrumbs={[{ label: 'Content', href: '/admin' }, { label: 'About › Our partners' }]}
        title="About › Our partners"
        intro="Order partner universities, strategic collaborations, and the About page SAMS Pay figure without navigating collection tables."
        helpGuide="partners"
      />

      {flash ? (
        <p className="c-adm-partners__flash" role="status">
          {flash}
        </p>
      ) : null}
      {error ? (
        <p className="c-adm-partners__error" role="alert">
          {error}
        </p>
      ) : null}
      {warnings.length > 0 ? (
        <p className="c-adm-partners__warning" role="status">
          <strong>Needs attention:</strong> {warnings.join('. ')}.
        </p>
      ) : null}

      <StatusBar
        title="About › Our partners"
        statusLabel={statusLabel}
        statusTone={statusTone}
        detail={
          hasLivePage
            ? 'Controls the Our partners section on /about.'
            : 'About page draft only.'
        }
        saving={saving}
        canDiscard={canEdit && (hasUnsaved || hasDraftDiff)}
        canSaveDraft={canEdit}
        canPublish={canPublish}
        publishDisabledReason={
          !canPublish ? 'Publishing needs Pages publishing rights in Users & access.' : undefined
        }
        onDiscard={() => setConfirmDiscard(true)}
        onSaveDraft={() => void persist('draft')}
        onPublish={() => void persist('publish')}
        actions={
          <Link
            href="/about?preview=1#our-partners"
            target="_blank"
            rel="noopener noreferrer"
            className="c-adm-btn c-adm-btn--secondary c-adm-btn--sm"
          >
            Preview
          </Link>
        }
      />

      <div className="c-adm-partners__grid">
        <FieldCard title="Section heading & SAMS Pay figure" headingId="partners-head-heading">
          <div className="c-adm-partners__fields2">
            <label className="c-adm-partners__field">
              <span className="c-adm-partners__label">Eyebrow</span>
              <input
                type="text"
                className="c-adm-partners__input"
                value={state.partnersEyebrow}
                disabled={!canEdit}
                onChange={(e) => setState((s) => ({ ...s, partnersEyebrow: e.target.value }))}
              />
            </label>
            <label className="c-adm-partners__field">
              <span className="c-adm-partners__label">Heading</span>
              <input
                type="text"
                className="c-adm-partners__input"
                value={state.partnersHeading}
                disabled={!canEdit}
                onChange={(e) => setState((s) => ({ ...s, partnersHeading: e.target.value }))}
              />
            </label>
            <label className="c-adm-partners__field c-adm-partners__full">
              <span className="c-adm-partners__label">Intro</span>
              <textarea
                rows={2}
                className="c-adm-partners__textarea"
                value={state.partnersLead}
                disabled={!canEdit}
                onChange={(e) => setState((s) => ({ ...s, partnersLead: e.target.value }))}
              />
            </label>

            <div className="c-adm-partners__stat-box c-adm-partners__full">
              <label className="c-adm-partners__field">
                <span className="c-adm-partners__label">SAMS Pay figure</span>
                <select
                  className="c-adm-partners__select"
                  value={state.aboutStatId}
                  disabled={!canEdit || !aboutSlotId}
                  onChange={(e) => setState((s) => ({ ...s, aboutStatId: e.target.value }))}
                >
                  <option value="">None placed</option>
                  {statOptions.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.value} — {st.label}
                    </option>
                  ))}
                </select>
              </label>
              {selectedStat ? (
                <p className="c-adm-partners__hint">
                  Live stat: <strong>{selectedStat.value}</strong> · {selectedStat.label}
                  {selectedStat.note ? ` (${selectedStat.note})` : ''}
                </p>
              ) : null}
            </div>
          </div>
        </FieldCard>

        <FieldCard
          title="What our customers say"
          headingId="partners-quotes-heading"
          headerRight={
            <Link
              href="/admin/collections/testimonials"
              className="c-adm-btn c-adm-btn--secondary c-adm-btn--sm"
            >
              Manage testimonials →
            </Link>
          }
        >
          <p className="c-adm-partners__hint">
            {approvedTestimonialsCount} approved testimonial{approvedTestimonialsCount === 1 ? '' : 's'} shown on About and What our Partners Say.
            {checkTestimonials.length
              ? ` ${checkTestimonials.length} still marked Check.`
              : ''}
          </p>
          <div className="c-adm-partners__fields2">
            <label className="c-adm-partners__field">
              <span className="c-adm-partners__label">Quotes section heading</span>
              <input
                type="text"
                className="c-adm-partners__input"
                value={state.quotesHeading}
                disabled={!canEdit}
                onChange={(e) => setState((s) => ({ ...s, quotesHeading: e.target.value }))}
              />
            </label>
            <label className="c-adm-partners__field">
              <span className="c-adm-partners__label">Quotes section intro</span>
              <input
                type="text"
                className="c-adm-partners__input"
                value={state.quotesIntro}
                disabled={!canEdit}
                onChange={(e) => setState((s) => ({ ...s, quotesIntro: e.target.value }))}
              />
            </label>
          </div>
        </FieldCard>

        <FieldCard
          title="Development partners"
          headingId="partners-dev-heading"
          headerRight={<Pill tone="info">{devPartners.length}</Pill>}
        >
          <label className="c-adm-partners__field">
            <span className="c-adm-partners__label">Development partners heading</span>
            <input
              type="text"
              className="c-adm-partners__input"
              value={state.devHeading}
              disabled={!canEdit}
              onChange={(e) => setState((s) => ({ ...s, devHeading: e.target.value }))}
            />
          </label>

          {devPartners.length === 0 ? (
            <EmptyState
              title="No development partners placed"
              text="Add partner institutions below to show their logos and ordering on About."
            />
          ) : (
            <div className="c-adm-partners__cards">
              {devPartners.map((partner, idx) => (
                <article key={partner.id} className="c-adm-partners__card">
                  <div className="c-adm-partners__logo-box">
                    {partner.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={partner.logoUrl} alt={partner.name} />
                    ) : (
                      <span className="c-adm-partners__hint">No logo</span>
                    )}
                  </div>
                  <div className="c-adm-partners__card-body">
                    <strong>{partner.name}</strong>
                    <span className="c-adm-partners__hint">
                      Order #{idx + 1} · {partner.logoRightsConfirmed ? 'Logo rights confirmed' : 'Rights unconfirmed'}
                    </span>
                  </div>
                  <div className="c-adm-partners__card-actions">
                    <Button
                      variant="quiet"
                      size="sm"
                      disabled={!canEdit || idx === 0}
                      onClick={() =>
                        setState((s) => ({ ...s, devIds: moveId(s.devIds, idx, -1) }))
                      }
                    >
                      Up
                    </Button>
                    <Button
                      variant="quiet"
                      size="sm"
                      disabled={!canEdit || idx === devPartners.length - 1}
                      onClick={() =>
                        setState((s) => ({ ...s, devIds: moveId(s.devIds, idx, 1) }))
                      }
                    >
                      Down
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={!canEdit}
                      onClick={() =>
                        setState((s) => ({
                          ...s,
                          devIds: s.devIds.filter((id) => id !== partner.id),
                        }))
                      }
                    >
                      Remove
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {canEdit ? (
            <div className="c-adm-partners__add-bar">
              <select
                className="c-adm-partners__select"
                value={addDevId}
                onChange={(e) => setAddDevId(e.target.value)}
              >
                <option value="">Choose an organisation to add…</option>
                {availableForDev.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
              <Button
                variant="secondary"
                size="sm"
                disabled={!addDevId}
                onClick={() => {
                  if (!addDevId) return
                  setState((s) => ({ ...s, devIds: [...s.devIds, addDevId] }))
                  setAddDevId('')
                }}
              >
                Add partner
              </Button>
              <Button
                variant="quiet"
                size="sm"
                onClick={() => setNewOrgTarget(newOrgTarget === 'dev' ? null : 'dev')}
              >
                + New organisation
              </Button>
            </div>
          ) : null}

          {newOrgTarget === 'dev' ? (
            <div className="c-adm-partners__new-org">
              <input
                type="text"
                className="c-adm-partners__input"
                placeholder="Organisation name"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
              />
              <Button variant="primary" size="sm" disabled={saving || !newOrgName.trim()} onClick={() => void createOrganisation()}>
                Create & add
              </Button>
            </div>
          ) : null}
        </FieldCard>

        <FieldCard
          title="Strategic collaborations"
          headingId="partners-collab-heading"
          headerRight={<Pill tone="info">{collaborations.length}</Pill>}
        >
          <div className="c-adm-partners__fields2">
            <label className="c-adm-partners__field">
              <span className="c-adm-partners__label">Heading</span>
              <input
                type="text"
                className="c-adm-partners__input"
                value={state.collabHeading}
                disabled={!canEdit}
                onChange={(e) => setState((s) => ({ ...s, collabHeading: e.target.value }))}
              />
            </label>
            <label className="c-adm-partners__field">
              <span className="c-adm-partners__label">Intro</span>
              <input
                type="text"
                className="c-adm-partners__input"
                value={state.collabIntro}
                disabled={!canEdit}
                onChange={(e) => setState((s) => ({ ...s, collabIntro: e.target.value }))}
              />
            </label>
          </div>

          {collaborations.length === 0 ? (
            <EmptyState
              title="No strategic collaborations placed"
              text="Add sector bodies or partner networks below."
            />
          ) : (
            <div className="c-adm-partners__cards">
              {collaborations.map((org, idx) => (
                <article key={org.id} className="c-adm-partners__card">
                  <div className="c-adm-partners__card-body">
                    <strong>{org.name}</strong>
                    {org.description ? (
                      <p className="c-adm-partners__hint">{org.description}</p>
                    ) : null}
                    {org.website ? (
                      <span className="c-adm-partners__hint">{org.website}</span>
                    ) : null}
                  </div>
                  <div className="c-adm-partners__card-actions">
                    <Button
                      variant="quiet"
                      size="sm"
                      disabled={!canEdit || idx === 0}
                      onClick={() =>
                        setState((s) => ({ ...s, collabIds: moveId(s.collabIds, idx, -1) }))
                      }
                    >
                      Move up
                    </Button>
                    <Button
                      variant="quiet"
                      size="sm"
                      disabled={!canEdit || idx === collaborations.length - 1}
                      onClick={() =>
                        setState((s) => ({ ...s, collabIds: moveId(s.collabIds, idx, 1) }))
                      }
                    >
                      Move down
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={!canEdit}
                      onClick={() =>
                        setState((s) => ({
                          ...s,
                          collabIds: s.collabIds.filter((id) => id !== org.id),
                        }))
                      }
                    >
                      Remove
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {canEdit ? (
            <div className="c-adm-partners__add-bar">
              <select
                className="c-adm-partners__select"
                value={addCollabId}
                onChange={(e) => setAddCollabId(e.target.value)}
              >
                <option value="">Choose an organisation to add…</option>
                {availableForCollab.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
              <Button
                variant="secondary"
                size="sm"
                disabled={!addCollabId}
                onClick={() => {
                  if (!addCollabId) return
                  setState((s) => ({ ...s, collabIds: [...s.collabIds, addCollabId] }))
                  setAddCollabId('')
                }}
              >
                Add collaboration
              </Button>
              <Button
                variant="quiet"
                size="sm"
                onClick={() => setNewOrgTarget(newOrgTarget === 'collab' ? null : 'collab')}
              >
                + New organisation
              </Button>
            </div>
          ) : null}

          {newOrgTarget === 'collab' ? (
            <div className="c-adm-partners__new-org">
              <input
                type="text"
                className="c-adm-partners__input"
                placeholder="Organisation name"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
              />
              <Button
                variant="primary"
                size="sm"
                disabled={saving || !newOrgName.trim()}
                onClick={() => void createOrganisation()}
              >
                Create & add
              </Button>
            </div>
          ) : null}
        </FieldCard>
      </div>

      <ConfirmDialog
        open={confirmDiscard}
        title="Discard changes to About › Our partners?"
        text="All unsaved edits and reordering on this screen will revert to the published version."
        confirmLabel="Discard changes"
        tone="danger"
        onConfirm={() => void discardChanges()}
        onCancel={() => setConfirmDiscard(false)}
      />
    </div>
  )
}
