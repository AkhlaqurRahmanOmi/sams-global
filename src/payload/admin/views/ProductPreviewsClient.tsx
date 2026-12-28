'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'

import type { ProductPreviewFramePayload } from '@/lib/previews/frame'
import type { ShellProduct } from '@/lib/site-shell'
import { payFigures } from '@/lib/previews/figures'
import { statusTone } from '@/lib/previews/tone'
import {
  PREVIEW_MAX_FIGURES,
  PREVIEW_MAX_ROWS,
  PREVIEW_NAMES,
  type PreviewKey,
  type ProductPreviewsData,
} from '@/lib/previews/types'

import { Button } from '../atoms/Button'
import { Pill } from '../atoms/Pill'
import { StatusDot, type StatusDotTone } from '../atoms/StatusDot'
import { FieldCard } from '../molecules/FieldCard'
import { StatusBar } from '../molecules/StatusBar'
import { Tabs, type TabItem } from '../molecules/Tabs'
import { AdminPageHeader } from '../organisms/AdminPageHeader'
import { EditorWithPreview } from '../organisms/EditorWithPreview'
import { PreviewBridgeFrame } from '../organisms/PreviewBridge'

export type ProductMetaMap = Record<PreviewKey, ShellProduct | null>

type Props = {
  initialDraft: ProductPreviewsData
  initialLive: ProductPreviewsData
  hasLive: boolean
  productMeta: ProductMetaMap
  inActionHeading: string
  canEdit: boolean
  canPublish: boolean
}

const DISPLAY_ORDER: readonly PreviewKey[] = ['pay', 'crm', 'planner', 'manage']

function dotToneFor(status: string): StatusDotTone {
  return statusTone(status)
}

function sameJson(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

/**
 * Product previews editor matching `Admin-ProductPreviews.dc.html` (spec 19 AD-2, Task C2).
 */
export function ProductPreviewsClient({
  initialDraft,
  initialLive,
  hasLive,
  productMeta,
  inActionHeading,
  canEdit,
  canPublish,
}: Props) {
  const router = useRouter()

  const [activeKey, setActiveKey] = useState<PreviewKey>('pay')
  const [draft, setDraft] = useState<ProductPreviewsData>(initialDraft)
  const [savedDraft, setSavedDraft] = useState<ProductPreviewsData>(initialDraft)
  const [live, setLive] = useState<ProductPreviewsData>(initialLive)
  const [previewOpen, setPreviewOpen] = useState(true)
  const [saving, setSaving] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const currentTabStatus = (key: PreviewKey) => {
    if (!sameJson(draft[key], savedDraft[key])) return { label: 'Unsaved', tone: 'review' as const }
    if (!hasLive || !sameJson(savedDraft[key], live[key])) {
      return { label: 'Draft', tone: 'draft' as const }
    }
    return { label: 'Published', tone: 'published' as const }
  }

  const tabs: TabItem[] = DISPLAY_ORDER.map((key) => {
    const st = currentTabStatus(key)
    return {
      key,
      label: PREVIEW_NAMES[key],
      statusLabel: st.label,
      statusTone: st.tone,
    }
  })

  const tabStatus = currentTabStatus(activeKey)
  const hasUnsaved = !sameJson(draft, savedDraft)
  const hasDraftDiff = !sameJson(savedDraft, live)

  const payProblems = useMemo(() => {
    const probs: string[] = []
    const claims = draft.pay.claims
    if (!claims.length) probs.push('Add at least one claim for SAMS Pay.')
    if (claims.length > PREVIEW_MAX_ROWS) {
      probs.push(`SAMS Pay supports at most ${PREVIEW_MAX_ROWS} claims.`)
    }
    claims.forEach((c, idx) => {
      if (!c.status.trim()) probs.push(`SAMS Pay row ${idx + 1} needs a status.`)
      if (/^claims checked$/i.test(c.status.trim())) {
        probs.push('“Claims checked” is the summary total, so it cannot be a row status.')
      }
    })
    return probs
  }, [draft.pay.claims])

  const liveFramePayload: ProductPreviewFramePayload = useMemo(
    () => ({ key: activeKey, heading: inActionHeading, product: productMeta[activeKey], previews: draft }),
    [activeKey, draft, inActionHeading, productMeta],
  )

  const updateIntro = (field: 'heading' | 'introduction' | 'example', value: string) => {
    setDraft((prev) => ({
      ...prev,
      [activeKey]: {
        ...prev[activeKey],
        homepageIntro: {
          heading: prev[activeKey].homepageIntro?.heading ?? '',
          introduction: prev[activeKey].homepageIntro?.introduction ?? '',
          example: prev[activeKey].homepageIntro?.example ?? '',
          [field]: value,
        },
      },
    }))
  }

  const updateCommon = (field: 'title' | 'text' | 'linkLabel', value: string) => {
    setDraft((prev) => ({
      ...prev,
      [activeKey]: {
        ...prev[activeKey],
        [field]: value,
      },
    }))
  }

  const persist = async (mode: 'draft' | 'publish') => {
    setError(null)
    setFlash(null)
    if (mode === 'publish' && payProblems.length > 0) {
      setError(payProblems.join(' '))
      return
    }

    setSaving(true)
    try {
      const targetStatus = mode === 'publish' ? 'published' : 'draft'
      const url =
        mode === 'draft'
          ? '/api/globals/product-previews?draft=true'
          : '/api/globals/product-previews'

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pay: draft.pay,
          manage: draft.manage,
          planner: draft.planner,
          crm: draft.crm,
          _status: targetStatus,
        }),
      })

      const body = (await res.json().catch(() => ({}))) as {
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not save product previews.')
        return
      }

      setSavedDraft(draft)
      if (mode === 'publish') {
        setLive(draft)
        setFlash('Published product previews to the homepage.')
      } else {
        setFlash('Draft saved.')
      }
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const discardChanges = () => {
    setDraft(live)
    setSavedDraft(live)
    setError(null)
    setFlash('Reverted product previews to the published version.')
  }

  const computedPaySummary = useMemo(() => payFigures(draft.pay.claims), [draft.pay.claims])
  const curSection = draft[activeKey]
  const curIntro = curSection.homepageIntro ?? { heading: '', introduction: '', example: '' }

  return (
    <div className="c-adm-pview">
      <AdminPageHeader
        breadcrumbs={[{ label: 'Homepage', href: '/admin' }, { label: 'Product previews' }]}
        title="Product previews"
        intro={
          <>
            The See SAMS in action section on the homepage: the introduction and In practice example
            on the left, and the rotating panel on the right, shown in this order: Pay, CRM, Planner,
            Manage. Every preview is labelled Sample data: its figures describe the example in the box
            and are kept separate from the published customer and usage figures in{' '}
            <Link href="/admin/collections/statistics">Counters</Link>.
          </>
        }
        helpGuide="previews"
        actions={
          <Link
            href="/admin/collections/preview-cards?new=1"
            className="c-adm-btn c-adm-btn--secondary"
          >
            Create a preview card
          </Link>
        }
      />

      {flash ? (
        <p className="c-adm-pview__flash" role="status">
          {flash}
        </p>
      ) : null}
      {error ? (
        <p className="c-adm-pview__error" role="alert">
          {error}
        </p>
      ) : null}

      <Tabs
        items={tabs}
        activeKey={activeKey}
        label="Product preview editors"
        onChange={(k) => setActiveKey(k as PreviewKey)}
      />

      <StatusBar
        title={`${PREVIEW_NAMES[activeKey]} preview`}
        statusLabel={tabStatus.label}
        statusTone={tabStatus.tone}
        detail={
          hasUnsaved || hasDraftDiff
            ? 'Unpublished draft changes. Visitors still see the live preview until published.'
            : 'All four product panels match the live homepage.'
        }
        saving={saving}
        canDiscard={canEdit && (hasUnsaved || hasDraftDiff)}
        canSaveDraft={canEdit}
        canPublish={canPublish && payProblems.length === 0}
        publishDisabledReason={
          !canPublish
            ? 'Publishing requires Homepage publishing rights in Users & access.'
            : payProblems.join(' ')
        }
        previewActive={previewOpen}
        previewLabel={previewOpen ? 'Hide preview' : 'Show preview'}
        onDiscard={discardChanges}
        onSaveDraft={() => void persist('draft')}
        onTogglePreview={() => setPreviewOpen((p) => !p)}
        onPublish={() => void persist('publish')}
      />

      <EditorWithPreview
        previewHeading="Draft preview"
        previewSubtitle="As it appears in the hero"
        showPreview={previewOpen}
        tone="brand"
        preview={
          <PreviewBridgeFrame
            channel="product-preview"
            src={`/_preview/product-preview/${activeKey}`}
            title={`${PREVIEW_NAMES[activeKey]} live preview`}
            payload={liveFramePayload}
          />
        }
      >
        <FieldCard title="Homepage introduction" headingId="pv-intro-heading">
          <div className="c-adm-pview__grid">
            <label className="c-adm-pview__field c-adm-pview__full">
              <span className="c-adm-pview__label">Heading</span>
              <input
                type="text"
                className="c-adm-pview__input"
                value={curIntro.heading}
                disabled={!canEdit}
                onChange={(e) => updateIntro('heading', e.target.value)}
              />
            </label>
            <label className="c-adm-pview__field c-adm-pview__full">
              <span className="c-adm-pview__label">Introduction</span>
              <textarea
                rows={2}
                className="c-adm-pview__textarea"
                value={curIntro.introduction}
                disabled={!canEdit}
                onChange={(e) => updateIntro('introduction', e.target.value)}
              />
            </label>
            <label className="c-adm-pview__field c-adm-pview__full">
              <span className="c-adm-pview__label">In practice example</span>
              <textarea
                rows={2}
                className="c-adm-pview__textarea"
                value={curIntro.example}
                disabled={!canEdit}
                onChange={(e) => updateIntro('example', e.target.value)}
              />
            </label>
          </div>
        </FieldCard>

        <FieldCard title="Panel text" headingId="pv-panel-heading">
          <div className="c-adm-pview__grid">
            <label className="c-adm-pview__field">
              <span className="c-adm-pview__label">Panel title</span>
              <input
                type="text"
                className="c-adm-pview__input"
                value={curSection.title}
                disabled={!canEdit}
                onChange={(e) => updateCommon('title', e.target.value)}
              />
            </label>
            <label className="c-adm-pview__field">
              <span className="c-adm-pview__label">Link label</span>
              <input
                type="text"
                className="c-adm-pview__input"
                value={curSection.linkLabel}
                disabled={!canEdit}
                onChange={(e) => updateCommon('linkLabel', e.target.value)}
              />
            </label>
            <label className="c-adm-pview__field c-adm-pview__full">
              <span className="c-adm-pview__label">Panel description</span>
              <textarea
                rows={2}
                className="c-adm-pview__textarea"
                value={curSection.text}
                disabled={!canEdit}
                onChange={(e) => updateCommon('text', e.target.value)}
              />
            </label>
          </div>
        </FieldCard>

        {activeKey === 'pay' ? (
          <>
            <FieldCard
              title="Summary (computed)"
              headingId="pv-pay-summary-heading"
              headerRight={<Pill tone="info">Read only</Pill>}
            >
              <p className="c-adm-pview__hint">
                Automatically counted from the claims rows below.
              </p>
              <div className="c-adm-pview__summary">
                {computedPaySummary.map((fig) => (
                  <div key={fig.label} className="c-adm-pview__summary-chip">
                    <span className="c-adm-pview__summary-val">{fig.value}</span>
                    <span className="c-adm-pview__summary-label">{fig.label}</span>
                  </div>
                ))}
              </div>
            </FieldCard>

            <FieldCard
              title="Example claims"
              headingId="pv-pay-claims-heading"
              headerRight={
                canEdit && draft.pay.claims.length < PREVIEW_MAX_ROWS ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        pay: {
                          ...prev.pay,
                          claims: [
                            ...prev.pay.claims,
                            { claimId: 'SP-', studentRef: 'STU-', amount: '£0', status: 'Matched' },
                          ],
                        },
                      }))
                    }
                  >
                    + Add claim
                  </Button>
                ) : null
              }
            >
              <p className="c-adm-pview__hint">
                Up to {PREVIEW_MAX_ROWS} claims. Positive statuses such as Matched highlight green.
              </p>
              <div className="c-adm-pview__rows">
                {draft.pay.claims.map((claim, idx) => (
                  <div key={`claim-${idx}`} className="c-adm-pview__row4">
                    <input
                      type="text"
                      aria-label={`Claim ${idx + 1} ID`}
                      className="c-adm-pview__input"
                      value={claim.claimId}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          pay: {
                            ...prev.pay,
                            claims: prev.pay.claims.map((c, i) =>
                              i === idx ? { ...c, claimId: e.target.value } : c,
                            ),
                          },
                        }))
                      }
                    />
                    <input
                      type="text"
                      aria-label={`Claim ${idx + 1} student reference`}
                      className="c-adm-pview__input"
                      value={claim.studentRef}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          pay: {
                            ...prev.pay,
                            claims: prev.pay.claims.map((c, i) =>
                              i === idx ? { ...c, studentRef: e.target.value } : c,
                            ),
                          },
                        }))
                      }
                    />
                    <input
                      type="text"
                      aria-label={`Claim ${idx + 1} amount`}
                      className="c-adm-pview__input"
                      value={claim.amount}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          pay: {
                            ...prev.pay,
                            claims: prev.pay.claims.map((c, i) =>
                              i === idx ? { ...c, amount: e.target.value } : c,
                            ),
                          },
                        }))
                      }
                    />
                    <div className="c-adm-pview__status-cell">
                      <StatusDot tone={dotToneFor(claim.status)} />
                      <input
                        type="text"
                        aria-label={`Claim ${idx + 1} status`}
                        className="c-adm-pview__input"
                        value={claim.status}
                        disabled={!canEdit}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            pay: {
                              ...prev.pay,
                              claims: prev.pay.claims.map((c, i) =>
                                i === idx ? { ...c, status: e.target.value } : c,
                              ),
                            },
                          }))
                        }
                      />
                      {canEdit ? (
                        <Button
                          size="sm"
                          variant="quiet"
                          aria-label={`Remove claim ${idx + 1}`}
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              pay: {
                                ...prev.pay,
                                claims: prev.pay.claims.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                        >
                          ×
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </FieldCard>
          </>
        ) : null}

        {activeKey !== 'pay' ? (
          <FieldCard
            title="Panel figures"
            headingId="pv-figs-heading"
            headerRight={
              canEdit && draft[activeKey].figures.length < PREVIEW_MAX_FIGURES ? (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setDraft((prev) => {
                      const sec = prev[activeKey]
                      if (!('figures' in sec)) return prev
                      return {
                        ...prev,
                        [activeKey]: {
                          ...sec,
                          figures: [...sec.figures, { value: '', label: '' }],
                        },
                      }
                    })
                  }
                >
                  + Add figure
                </Button>
              ) : null
            }
          >
            <div className="c-adm-pview__rows">
              {draft[activeKey].figures.map((fig, idx) => (
                <div key={`fig-${idx}`} className="c-adm-pview__row2">
                  <input
                    type="text"
                    placeholder="Value"
                    aria-label={`Figure ${idx + 1} value`}
                    className="c-adm-pview__input"
                    value={fig.value}
                    disabled={!canEdit}
                    onChange={(e) =>
                      setDraft((prev) => {
                        const sec = prev[activeKey]
                        if (!('figures' in sec)) return prev
                        return {
                          ...prev,
                          [activeKey]: {
                            ...sec,
                            figures: sec.figures.map((f, i) =>
                              i === idx ? { ...f, value: e.target.value } : f,
                            ),
                          },
                        }
                      })
                    }
                  />
                  <div className="c-adm-pview__status-cell">
                    <input
                      type="text"
                      placeholder="Label"
                      aria-label={`Figure ${idx + 1} label`}
                      className="c-adm-pview__input"
                      value={fig.label}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setDraft((prev) => {
                          const sec = prev[activeKey]
                          if (!('figures' in sec)) return prev
                          return {
                            ...prev,
                            [activeKey]: {
                              ...sec,
                              figures: sec.figures.map((f, i) =>
                                i === idx ? { ...f, label: e.target.value } : f,
                              ),
                            },
                          }
                        })
                      }
                    />
                    {canEdit ? (
                      <Button
                        size="sm"
                        variant="quiet"
                        aria-label={`Remove figure ${idx + 1}`}
                        onClick={() =>
                          setDraft((prev) => {
                            const sec = prev[activeKey]
                            if (!('figures' in sec)) return prev
                            return {
                              ...prev,
                              [activeKey]: {
                                ...sec,
                                figures: sec.figures.filter((_, i) => i !== idx),
                              },
                            }
                          })
                        }
                      >
                        ×
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </FieldCard>
        ) : null}

        {activeKey === 'crm' ? (
          <FieldCard
            title="Example student records"
            headingId="pv-crm-rows"
            headerRight={
              canEdit && draft.crm.students.length < PREVIEW_MAX_ROWS ? (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      crm: {
                        ...prev.crm,
                        students: [
                          ...prev.crm.students,
                          { name: '', course: '', stage: 'New enquiry' },
                        ],
                      },
                    }))
                  }
                >
                  + Add student
                </Button>
              ) : null
            }
          >
            <div className="c-adm-pview__rows">
              {draft.crm.students.map((st, idx) => (
                <div key={`st-${idx}`} className="c-adm-pview__row3">
                  <input
                    type="text"
                    placeholder="Student"
                    className="c-adm-pview__input"
                    value={st.name}
                    disabled={!canEdit}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        crm: {
                          ...prev.crm,
                          students: prev.crm.students.map((r, i) =>
                            i === idx ? { ...r, name: e.target.value } : r,
                          ),
                        },
                      }))
                    }
                  />
                  <input
                    type="text"
                    placeholder="Course and university"
                    className="c-adm-pview__input"
                    value={st.course}
                    disabled={!canEdit}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        crm: {
                          ...prev.crm,
                          students: prev.crm.students.map((r, i) =>
                            i === idx ? { ...r, course: e.target.value } : r,
                          ),
                        },
                      }))
                    }
                  />
                  <div className="c-adm-pview__status-cell">
                    <StatusDot tone={dotToneFor(st.stage)} />
                    <input
                      type="text"
                      placeholder="Stage"
                      className="c-adm-pview__input"
                      value={st.stage}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          crm: {
                            ...prev.crm,
                            students: prev.crm.students.map((r, i) =>
                              i === idx ? { ...r, stage: e.target.value } : r,
                            ),
                          },
                        }))
                      }
                    />
                    {canEdit ? (
                      <Button
                        size="sm"
                        variant="quiet"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            crm: {
                              ...prev.crm,
                              students: prev.crm.students.filter((_, i) => i !== idx),
                            },
                          }))
                        }
                      >
                        ×
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </FieldCard>
        ) : null}

        {activeKey === 'planner' ? (
          <>
            <FieldCard title="Trip summary" headingId="pv-trip-heading">
              <div className="c-adm-pview__grid">
                <label className="c-adm-pview__field">
                  <span className="c-adm-pview__label">Trip name</span>
                  <input
                    type="text"
                    className="c-adm-pview__input"
                    value={draft.planner.trip.name}
                    disabled={!canEdit}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        planner: {
                          ...prev.planner,
                          trip: { ...prev.planner.trip, name: e.target.value },
                        },
                      }))
                    }
                  />
                </label>
                <label className="c-adm-pview__field">
                  <span className="c-adm-pview__label">Dates</span>
                  <input
                    type="text"
                    className="c-adm-pview__input"
                    value={draft.planner.trip.dates}
                    disabled={!canEdit}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        planner: {
                          ...prev.planner,
                          trip: { ...prev.planner.trip, dates: e.target.value },
                        },
                      }))
                    }
                  />
                </label>
                <label className="c-adm-pview__field c-adm-pview__full">
                  <span className="c-adm-pview__label">Approval status</span>
                  <input
                    type="text"
                    className="c-adm-pview__input"
                    value={draft.planner.trip.approval}
                    disabled={!canEdit}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        planner: {
                          ...prev.planner,
                          trip: { ...prev.planner.trip, approval: e.target.value },
                        },
                      }))
                    }
                  />
                </label>
              </div>
            </FieldCard>

            <FieldCard
              title="Planned activity"
              headingId="pv-planner-rows"
              headerRight={
                canEdit && draft.planner.activities.length < PREVIEW_MAX_ROWS ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        planner: {
                          ...prev.planner,
                          activities: [
                            ...prev.planner.activities,
                            { date: '', activity: '', type: 'Meetings', cost: '£0' },
                          ],
                        },
                      }))
                    }
                  >
                    + Add activity
                  </Button>
                ) : null
              }
            >
              <div className="c-adm-pview__rows">
                {draft.planner.activities.map((act, idx) => (
                  <div key={`act-${idx}`} className="c-adm-pview__row4">
                    <input
                      type="text"
                      placeholder="Date"
                      className="c-adm-pview__input"
                      value={act.date}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          planner: {
                            ...prev.planner,
                            activities: prev.planner.activities.map((r, i) =>
                              i === idx ? { ...r, date: e.target.value } : r,
                            ),
                          },
                        }))
                      }
                    />
                    <input
                      type="text"
                      placeholder="Activity"
                      className="c-adm-pview__input"
                      value={act.activity}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          planner: {
                            ...prev.planner,
                            activities: prev.planner.activities.map((r, i) =>
                              i === idx ? { ...r, activity: e.target.value } : r,
                            ),
                          },
                        }))
                      }
                    />
                    <div className="c-adm-pview__status-cell">
                      <StatusDot tone={dotToneFor(act.type)} />
                      <input
                        type="text"
                        placeholder="Type"
                        className="c-adm-pview__input"
                        value={act.type}
                        disabled={!canEdit}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            planner: {
                              ...prev.planner,
                              activities: prev.planner.activities.map((r, i) =>
                                i === idx ? { ...r, type: e.target.value } : r,
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="c-adm-pview__status-cell">
                      <input
                        type="text"
                        placeholder="Cost"
                        className="c-adm-pview__input"
                        value={act.cost}
                        disabled={!canEdit}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            planner: {
                              ...prev.planner,
                              activities: prev.planner.activities.map((r, i) =>
                                i === idx ? { ...r, cost: e.target.value } : r,
                              ),
                            },
                          }))
                        }
                      />
                      {canEdit ? (
                        <Button
                          size="sm"
                          variant="quiet"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              planner: {
                                ...prev.planner,
                                activities: prev.planner.activities.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                        >
                          ×
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </FieldCard>
          </>
        ) : null}

        {activeKey === 'manage' ? (
          <FieldCard
            title="Example agencies"
            headingId="pv-manage-rows"
            headerRight={
              canEdit && draft.manage.agencies.length < PREVIEW_MAX_ROWS ? (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      manage: {
                        ...prev.manage,
                        agencies: [
                          ...prev.manage.agencies,
                          { name: '', region: '', contract: 'Active', review: 'Up to date' },
                        ],
                      },
                    }))
                  }
                >
                  + Add agency
                </Button>
              ) : null
            }
          >
            <div className="c-adm-pview__rows">
              {draft.manage.agencies.map((ag, idx) => (
                <div key={`ag-${idx}`} className="c-adm-pview__row4">
                  <input
                    type="text"
                    placeholder="Agency"
                    className="c-adm-pview__input"
                    value={ag.name}
                    disabled={!canEdit}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        manage: {
                          ...prev.manage,
                          agencies: prev.manage.agencies.map((r, i) =>
                            i === idx ? { ...r, name: e.target.value } : r,
                          ),
                        },
                      }))
                    }
                  />
                  <input
                    type="text"
                    placeholder="Region"
                    className="c-adm-pview__input"
                    value={ag.region}
                    disabled={!canEdit}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        manage: {
                          ...prev.manage,
                          agencies: prev.manage.agencies.map((r, i) =>
                            i === idx ? { ...r, region: e.target.value } : r,
                          ),
                        },
                      }))
                    }
                  />
                  <div className="c-adm-pview__status-cell">
                    <StatusDot tone={dotToneFor(ag.contract)} />
                    <input
                      type="text"
                      placeholder="Contract"
                      className="c-adm-pview__input"
                      value={ag.contract}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          manage: {
                            ...prev.manage,
                            agencies: prev.manage.agencies.map((r, i) =>
                              i === idx ? { ...r, contract: e.target.value } : r,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="c-adm-pview__status-cell">
                    <StatusDot tone={dotToneFor(ag.review)} />
                    <input
                      type="text"
                      placeholder="Review"
                      className="c-adm-pview__input"
                      value={ag.review}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          manage: {
                            ...prev.manage,
                            agencies: prev.manage.agencies.map((r, i) =>
                              i === idx ? { ...r, review: e.target.value } : r,
                            ),
                          },
                        }))
                      }
                    />
                    {canEdit ? (
                      <Button
                        size="sm"
                        variant="quiet"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            manage: {
                              ...prev.manage,
                              agencies: prev.manage.agencies.filter((_, i) => i !== idx),
                            },
                          }))
                        }
                      >
                        ×
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </FieldCard>
        ) : null}
      </EditorWithPreview>
    </div>
  )
}
