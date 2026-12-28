'use client' // Spec 19 C4: library editor, placement reorder controls and live previews need the browser.

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'

import {
  type AdminProduct,
  type AdminSlot,
  type AdminStat,
  type AdminStatEntry,
  slotStatInputs,
  toStatInput,
} from '@/lib/statistics/admin-data'
import { formatStat } from '@/lib/statistics/format'
import {
  FORMAT_HELP,
  FORMAT_OPTIONS,
  PLACEMENT_COPY,
  parseStatValue,
  sectionLayout,
  sectionMeta,
  sectionName,
  STAT_VIEWS,
  type StatView,
} from '@/lib/statistics/sections'
import { SLOT_FULL_MESSAGE, SLOT_KEYS } from '@/lib/statistics/slots'

import { Button } from '../atoms/Button'
import { Pill, type PillTone } from '../atoms/Pill'
import { ReorderList } from '../molecules/ReorderList'
import { Tabs } from '../molecules/Tabs'
import { AdminPageHeader } from '../organisms/AdminPageHeader'
import { PreviewBridgeFrame } from '../organisms/PreviewBridge'

export type StatisticsPerms = {
  homeEdit: boolean
  homePublish: boolean
  pagesEdit: boolean
  pagesPublish: boolean
}

type Props = {
  initialStats: AdminStatEntry[]
  initialSlots: AdminSlot[]
  products: AdminProduct[]
  perms: StatisticsPerms
  initialView: StatView
  initialSel: string
}

/** The editor's working copy: Value stays as typed so "53,458" can be checked like the artboard does. */
type StatForm = {
  productId: string
  value: string
  format: string
  label: string
  note: string
  illustrative: boolean
}

const toForm = (s: AdminStat): StatForm => ({
  productId: s.productId,
  value: s.value === null ? '' : String(s.value),
  format: s.format,
  label: s.label,
  note: s.note,
  illustrative: s.illustrative,
})

const sameForm = (a: StatForm, b: StatForm) => JSON.stringify(a) === JSON.stringify(b)

const BLANK: StatForm = { productId: '', value: '', format: 'number', label: '', note: '', illustrative: false }

function sameList(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((x, i) => x === b[i])
}

async function readError(res: Response, fallback: string): Promise<string> {
  const body = (await res.json().catch(() => ({}))) as {
    errors?: { message?: string; data?: { errors?: { message?: string }[] } }[]
    message?: string
  }
  const first = body.errors?.[0]
  return first?.data?.errors?.[0]?.message ?? first?.message ?? body.message ?? fallback
}

/** Restores the latest published version of a document (Payload versions API). */
async function restorePublished(collection: string, id: string): Promise<boolean> {
  const q = new URLSearchParams({
    'where[parent][equals]': id,
    'where[version._status][equals]': 'published',
    sort: '-updatedAt',
    limit: '1',
    depth: '0',
  })
  const list = (await fetch(`/api/${collection}/versions?${q.toString()}`)
    .then((r) => r.json())
    .catch(() => null)) as { docs?: { id?: string }[] } | null
  const versionId = list?.docs?.[0]?.id
  if (!versionId) return false
  const res = await fetch(`/api/${collection}/versions/${versionId}`, { method: 'POST' })
  return res.ok
}

/** Website statistics screen matching `Admin-Statistics.dc.html` (spec 19 AD-4, Task C4). */
export function StatisticsClient({
  initialStats,
  initialSlots,
  products,
  perms,
  initialView,
  initialSel,
}: Props) {
  const router = useRouter()
  const [view, setView] = useState<StatView>(initialView)
  const [entries, setEntries] = useState<AdminStatEntry[]>(initialStats)
  const [slots, setSlots] = useState<AdminSlot[]>(initialSlots)
  const [work, setWork] = useState<Record<string, StatForm>>({})
  const [sel, setSel] = useState<string>(initialSel || initialStats[0]?.id || '')
  const [tried, setTried] = useState(false)
  const [flash, setFlash] = useState('')
  const [error, setError] = useState('')
  const [confirmArchive, setConfirmArchive] = useState(false)
  const [previewing, setPreviewing] = useState(true)
  const [saving, setSaving] = useState(false)
  const [plWork, setPlWork] = useState<Record<string, string[]>>({})
  const [picks, setPicks] = useState<Record<string, string>>({})
  const [plFlash, setPlFlash] = useState('')
  const [plError, setPlError] = useState('')

  const productName = (id: string) => products.find((p) => p.id === id)?.name ?? ''

  // ----- Library ------------------------------------------------------------------------------
  const newIds = Object.keys(work).filter((id) => id.startsWith('new-') && !entries.some((e) => e.id === id))
  const allIds = [...entries.map((e) => e.id), ...newIds]
  const selId = allIds.includes(sel) ? sel : (allIds[0] ?? '')
  const entry = entries.find((e) => e.id === selId) ?? null
  const formOf = (id: string): StatForm => {
    if (work[id]) return work[id]
    const e = entries.find((x) => x.id === id)
    return e ? toForm(e.current) : BLANK
  }
  const form = formOf(selId)
  const live = entry?.live ?? null
  const archived = Boolean(live?.archived) && !work[selId]
  const num = parseStatValue(form.value)
  const valueOk = num !== null
  const labelOk = form.label.trim() !== ''
  const productOk = products.some((p) => p.id === form.productId)
  const isBrandNew = !entry
  const dirty = Boolean(work[selId]) && (!entry || !sameForm(work[selId], toForm(entry.current)))

  const stateOf = (id: string): { label: string; tone: PillTone } => {
    const e = entries.find((x) => x.id === id)
    const w = work[id]
    if (w && !e) return { label: 'New, not saved', tone: 'review' }
    if (w && e && !sameForm(w, toForm(e.current))) return { label: 'Unsaved changes', tone: 'review' }
    if (e?.live?.archived) return { label: 'Archived', tone: 'archived' }
    if (e && e.hasDraft) return { label: e.live ? 'Draft saved' : 'Draft, not published', tone: 'pending' }
    if (!e?.live) return { label: 'Draft, not published', tone: 'pending' }
    return { label: 'Published', tone: 'published' }
  }

  const display = (f: StatForm) => {
    const v = parseStatValue(f.value)
    return v === null ? '—' : formatStat({ value: v, format: f.format })
  }

  /** Where a figure is placed: published lists, plus saved drafts that add it. */
  const usedIn = (id: string) =>
    slots.flatMap((s) => {
      const inLive = s.live.slice(0, s.maxItems).includes(id)
      if (inLive) return [{ slot: s, draft: false }]
      if (s.current.includes(id)) return [{ slot: s, draft: true }]
      return []
    })

  const groups = useMemo(() => {
    const by = new Map<string, string[]>()
    for (const id of allIds) {
      const k = formOf(id).productId || 'none'
      by.set(k, [...(by.get(k) ?? []), id])
    }
    const order = ['none', ...products.map((p) => p.id)].filter((k) => by.has(k))
    return order.map((k) => ({
      key: k,
      product: k === 'none' ? 'Product not chosen yet' : productName(k) || 'No product chosen',
      ids: by.get(k) ?? [],
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries, work, products])

  const setField = <K extends keyof StatForm>(k: K, v: StatForm[K]) => {
    setWork((w) => ({ ...w, [selId]: { ...formOf(selId), [k]: v } }))
    setFlash('')
    setError('')
  }

  const pick = (id: string) => {
    setSel(id)
    setFlash('')
    setError('')
    setTried(false)
    setConfirmArchive(false)
  }

  const add = () => {
    let n = 1
    while (allIds.includes(`new-${n}`)) n += 1
    const id = `new-${n}`
    setWork((w) => ({ ...w, [id]: { ...BLANK } }))
    pick(id)
  }

  const dropWork = (id: string) =>
    setWork((w) => {
      const next = { ...w }
      delete next[id]
      return next
    })

  const applySaved = (doc: Record<string, unknown>, published: boolean, oldId: string) => {
    const stat: AdminStat = {
      id: String(doc.id),
      productId: typeof doc.product === 'object' && doc.product ? String((doc.product as { id: string }).id) : String(doc.product ?? ''),
      value: typeof doc.value === 'number' ? doc.value : null,
      format: typeof doc.format === 'string' ? doc.format : 'number',
      label: typeof doc.label === 'string' ? doc.label : '',
      note: typeof doc.note === 'string' ? doc.note : '',
      illustrative: Boolean(doc.illustrative),
      archived: Boolean(doc.archived),
    }
    setEntries((prev) => {
      const old = prev.find((e) => e.id === oldId)
      const liveNext = published ? stat : (old?.live ?? null)
      const next: AdminStatEntry = { id: stat.id, current: stat, live: liveNext, hasDraft: !published }
      return old ? prev.map((e) => (e.id === oldId ? next : e)) : [...prev, next]
    })
    dropWork(oldId)
    setSel(stat.id)
  }

  const body = (status: 'draft' | 'published', extra: Record<string, unknown> = {}) =>
    JSON.stringify({
      product: form.productId || null,
      value: num,
      format: form.format,
      label: form.label.trim(),
      note: form.note.trim() || null,
      illustrative: form.illustrative,
      _status: status,
      ...extra,
    })

  const send = async (status: 'draft' | 'published', extra?: Record<string, unknown>) => {
    const isNew = !entry
    const url = `/api/statistics${isNew ? '' : `/${selId}`}${status === 'draft' ? '?draft=true' : ''}`
    const res = await fetch(url, {
      method: isNew ? 'POST' : 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: body(status, extra),
    })
    if (!res.ok) {
      setError(await readError(res, 'Could not save the statistic.'))
      return null
    }
    const json = (await res.json().catch(() => ({}))) as { doc?: Record<string, unknown> }
    return json.doc ?? null
  }

  const save = async () => {
    if (!perms.homeEdit) return
    if (!valueOk || !productOk) {
      setTried(true)
      return
    }
    setSaving(true)
    try {
      const doc = await send('draft')
      if (!doc) return
      applySaved(doc, false, selId)
      setTried(false)
      setFlash('Draft saved. The live site still shows the published version.')
    } finally {
      setSaving(false)
    }
  }

  const publish = async () => {
    if (!perms.homePublish) return
    if (!valueOk || !labelOk || !productOk) {
      setTried(true)
      return
    }
    setSaving(true)
    try {
      const doc = await send('published')
      if (!doc) return
      applySaved(doc, true, selId)
      setTried(false)
      const n = usedIn(selId).filter((u) => !u.draft).length
      setFlash(
        n
          ? `Published. Updated in all ${n} ${n === 1 ? 'place' : 'places'} that use it.`
          : 'Published to the library. It isn’t placed anywhere yet.',
      )
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const affected = usedIn(selId).map((u) => sectionName(u.slot.key, u.slot.label) + (u.draft ? ' (saved draft)' : ''))

  const archive = async () => {
    if (!perms.homePublish || !live) return
    setSaving(true)
    try {
      const res = await fetch(`/api/statistics/${selId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ archived: true, _status: 'published' }),
      })
      if (!res.ok) {
        setError(await readError(res, 'Could not archive the statistic.'))
        return
      }
      // Drafts that still hold the figure lose it too, as the published lists do on the server.
      for (const s of slots.filter((x) => x.current.includes(selId) && !sameList(x.current, x.live))) {
        await fetch(`/api/placement-slots/${s.id}?draft=true`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ statistics: s.current.filter((i) => i !== selId), _status: 'draft' }),
        })
      }
      setEntries((prev) =>
        prev.map((e) =>
          e.id === selId && e.live
            ? { ...e, current: { ...e.current, archived: true }, live: { ...e.live, archived: true }, hasDraft: false }
            : e,
        ),
      )
      setSlots((prev) =>
        prev.map((s) => ({
          ...s,
          current: s.current.filter((i) => i !== selId),
          live: s.live.filter((i) => i !== selId),
        })),
      )
      setConfirmArchive(false)
      setFlash(`Archived and removed from ${affected.length} ${affected.length === 1 ? 'place.' : 'places.'}`)
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const restore = async () => {
    if (!perms.homePublish) return
    setSaving(true)
    try {
      const res = await fetch(`/api/statistics/${selId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ archived: false, _status: 'published' }),
      })
      if (!res.ok) {
        setError(await readError(res, 'Could not restore the statistic.'))
        return
      }
      setEntries((prev) =>
        prev.map((e) =>
          e.id === selId && e.live
            ? { ...e, current: { ...e.current, archived: false }, live: { ...e.live, archived: false } }
            : e,
        ),
      )
      setFlash('Restored to the library. Place it again from the Homepage or Product pages tab.')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const discard = async () => {
    setError('')
    if (isBrandNew) {
      dropWork(selId)
      const rest = allIds.filter((i) => i !== selId)
      setSel(rest[0] ?? '')
      setFlash('New statistic discarded. Nothing was added to the library.')
      return
    }
    setSaving(true)
    try {
      if (!live) {
        const res = await fetch(`/api/statistics/${selId}`, { method: 'DELETE' })
        if (!res.ok) {
          setError(await readError(res, 'Could not discard the statistic.'))
          return
        }
        dropWork(selId)
        const rest = entries.filter((e) => e.id !== selId)
        setEntries(rest)
        setSel(rest[0]?.id ?? '')
        setFlash('New statistic discarded. Nothing was added to the library.')
        return
      }
      if (entry?.hasDraft && !(await restorePublished('statistics', selId))) {
        setError('Could not discard the saved draft.')
        return
      }
      dropWork(selId)
      setEntries((prev) => prev.map((e) => (e.id === selId && e.live ? { ...e, current: e.live, hasDraft: false } : e)))
      setFlash('Unpublished changes discarded. The live figure is unchanged.')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const statePill = selId ? stateOf(selId) : { label: '', tone: 'pending' as PillTone }
  const canDiscard = Boolean(work[selId]) || Boolean(entry?.hasDraft)
  const used = usedIn(selId)

  const previewStat = valueOk && productOk && selId
    ? toStatInput(
        {
          id: selId,
          productId: form.productId,
          value: num,
          format: form.format,
          label: form.label,
          note: form.note,
          illustrative: form.illustrative,
          archived: false,
        },
        productName(form.productId),
      )
    : null
  const statPreviewPayload = {
    stat: previewStat,
    slots: used
      .filter((u) => !u.draft)
      .map((u) => ({
        key: u.slot.key,
        label: u.slot.label,
        name: sectionName(u.slot.key, u.slot.label),
        stats: slotStatInputs(u.slot.live.slice(0, u.slot.maxItems), entries, productName),
      })),
  }

  // ----- Placements ---------------------------------------------------------------------------
  const placementView = view === 'library' ? null : view
  const copy = placementView ? PLACEMENT_COPY[placementView] : null
  const plEdit = copy ? (copy.area === 'homepage' ? perms.homeEdit : perms.pagesEdit) : false
  const plPublish = copy ? (copy.area === 'homepage' ? perms.homePublish : perms.pagesPublish) : false
  const sections = slots
    .filter((s) => placementView && (placementView === 'about' ? s.key === 'about' : sectionMeta(s.key).view === placementView))
    .sort((a, b) => SLOT_KEYS.indexOf(a.key as never) - SLOT_KEYS.indexOf(b.key as never))
  const plCurrent = (s: AdminSlot) => plWork[s.key] ?? s.current
  const unsaved = sections.some((s) => plWork[s.key] && !sameList(plWork[s.key], s.current))
  const drafted = sections.some((s) => !sameList(s.current, s.live))
  const liveStats = entries.filter((e) => e.live && !e.live.archived)

  const setList = (key: string, fn: (list: string[]) => string[]) => {
    const s = slots.find((x) => x.key === key)
    if (!s) return
    setPlWork((w) => ({ ...w, [key]: fn([...(w[key] ?? s.current)]) }))
    setPlFlash('')
    setPlError('')
  }

  const plSend = async (status: 'draft' | 'published') => {
    setSaving(true)
    setPlError('')
    try {
      const done: AdminSlot[] = []
      for (const s of sections) {
        const list = status === 'published' ? plCurrent(s).slice(0, s.maxItems) : plCurrent(s)
        if (status === 'draft' && sameList(list, s.current)) continue
        if (status === 'published' && sameList(list, s.live) && sameList(s.current, s.live)) continue
        const res = await fetch(`/api/placement-slots/${s.id}${status === 'draft' ? '?draft=true' : ''}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ statistics: list, _status: status }),
        })
        if (!res.ok) {
          setPlError(`${s.label}: ${await readError(res, 'Could not save these placements.')}`)
          return false
        }
        done.push({ ...s, current: list, live: status === 'published' ? list : s.live })
      }
      setSlots((prev) => prev.map((s) => done.find((d) => d.id === s.id) ?? s))
      setPlWork((w) => {
        const next = { ...w }
        for (const s of sections) delete next[s.key]
        return next
      })
      return true
    } finally {
      setSaving(false)
    }
  }

  const plSave = async () => {
    if (!plEdit) return
    if (await plSend('draft')) setPlFlash('Draft saved.')
  }

  const plPublishAll = async () => {
    if (!plPublish || !copy) return
    if (await plSend('published')) {
      setPlFlash(copy.published)
      router.refresh()
    }
  }

  const plDiscard = async () => {
    setSaving(true)
    try {
      for (const s of sections.filter((x) => !sameList(x.current, x.live))) {
        if (!(await restorePublished('placement-slots', s.id))) {
          setPlError(`${s.label}: could not discard the saved draft.`)
          return
        }
      }
      setSlots((prev) => prev.map((s) => (sections.some((x) => x.id === s.id) ? { ...s, current: s.live } : s)))
      setPlWork((w) => {
        const next = { ...w }
        for (const s of sections) delete next[s.key]
        return next
      })
      setPlFlash('Changes discarded. The published placements are unchanged.')
    } finally {
      setSaving(false)
    }
  }

  const changeView = (key: string) => {
    setView(key as StatView)
    setPlWork({})
    setPlFlash('')
    setPlError('')
    window.history.replaceState(null, '', `?view=${key}`)
  }

  const statOption = (e: AdminStatEntry, anyProduct: boolean) => {
    const s = e.live as AdminStat
    return `${formatStat({ value: s.value ?? 0, format: s.format })} · ${s.label}${anyProduct ? ` (${productName(s.productId)})` : ''}${s.illustrative ? ' (illustrative)' : ''}`
  }

  const pubNote = perms.homePublish
    ? ''
    : 'You can save and preview drafts here. Publishing needs Homepage publishing rights (set in Users & access).'

  return (
    <div className="c-adm-stats">
      <AdminPageHeader
        breadcrumbs={[{ label: 'Homepage', href: '/admin' }, { label: 'Website statistics' }]}
        title="Website statistics"
        helpGuide="stats"
        intro={
          <>
            One library of approved figures, and separate lists of where each one appears. Adding a
            figure to the library, or placing it on a product page, never puts it on the homepage. The
            sample figures inside the animated product previews are separate: edit those in{' '}
            <Link href="/admin/globals/product-previews">Product previews</Link>.
          </>
        }
      />

      <Tabs
        items={STAT_VIEWS.map((v) => ({ key: v.key, label: v.label }))}
        activeKey={view}
        label="Website statistics views"
        onChange={changeView}
      />

      {view === 'library' ? (
        <div className="c-adm-stats__split">
          <section className="c-adm-card" aria-labelledby="stats-list-title">
            <div className="c-adm-card__head">
              <h2 className="c-adm-card__title" id="stats-list-title">
                Library
              </h2>
              <Button size="sm" disabled={!perms.homeEdit} onClick={add}>
                Add a statistic
              </Button>
            </div>
            {groups.map((g) => (
              <div key={g.key} className="c-adm-stats__group">
                <h3 className="c-adm-stats__group-title">{g.product}</h3>
                {g.ids.map((id) => {
                  const f = formOf(id)
                  const st = stateOf(id)
                  const placed = usedIn(id).filter((u) => !u.draft).length
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`c-adm-stats__row${id === selId ? ' c-adm-stats__row--current' : ''}`}
                      aria-current={id === selId ? 'true' : undefined}
                      onClick={() => pick(id)}
                    >
                      <span className="c-adm-stats__figure">{display(f)}</span>
                      <span className="c-adm-stats__row-text">
                        <span>{f.label || 'Untitled statistic'}</span>
                        <span className="c-adm-stats__help">
                          {placed ? `Used in ${placed} ${placed === 1 ? 'place' : 'places'}` : 'Not placed'}
                        </span>
                      </span>
                      <span className="c-adm-stats__pills">
                        <Pill tone={st.tone}>{st.label}</Pill>
                        {f.illustrative ? <Pill tone="review">Illustrative</Pill> : null}
                      </span>
                    </button>
                  )
                })}
              </div>
            ))}
          </section>

          {selId ? (
            <section className="c-adm-card c-adm-stats__editor" aria-labelledby="stats-ed-title">
              <div className="c-adm-card__head">
                <div>
                  <h2 className="c-adm-card__title" id="stats-ed-title">
                    {form.label || 'New statistic'}
                  </h2>
                  <p className="c-adm-stats__help" aria-live="polite">
                    {live
                      ? live.archived
                        ? 'Archived: not shown anywhere on the site'
                        : `Live: ${formatStat({ value: live.value ?? 0, format: live.format })} ${live.label.toLowerCase()}`
                      : 'Not on the website yet'}
                  </p>
                </div>
                <Pill tone={statePill.tone}>{statePill.label}</Pill>
              </div>

              {!live ? (
                <p className="c-adm-stats__help">
                  A new figure goes into the library only. Once it’s published, place it on the homepage
                  or a product page from those tabs.
                </p>
              ) : null}

              <div className="c-adm-stats__fields">
                <label className="c-adm-stats__field">
                  <span className="c-adm-stats__label">Product</span>
                  <select
                    className="c-adm-stats__input"
                    value={form.productId}
                    aria-invalid={tried && !productOk ? true : undefined}
                    disabled={archived || !perms.homeEdit}
                    onChange={(e) => setField('productId', e.target.value)}
                  >
                    <option value="">Choose a product</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  {tried && !productOk ? (
                    <span className="c-adm-stats__err">Choose which product this figure belongs to.</span>
                  ) : null}
                </label>
                <label className="c-adm-stats__field">
                  <span className="c-adm-stats__label">Display format</span>
                  <select
                    className="c-adm-stats__input"
                    value={form.format}
                    disabled={archived || !perms.homeEdit}
                    onChange={(e) => setField('format', e.target.value)}
                  >
                    {FORMAT_OPTIONS.map((o) => (
                      <option key={o.key} value={o.key}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="c-adm-stats__field">
                  <span className="c-adm-stats__label">Value</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    className="c-adm-stats__input"
                    value={form.value}
                    aria-invalid={!valueOk && (form.value !== '' || tried) ? true : undefined}
                    disabled={archived || !perms.homeEdit}
                    onChange={(e) => setField('value', e.target.value)}
                  />
                  <span className="c-adm-stats__help">{FORMAT_HELP[form.format] ?? ''}</span>
                  {!valueOk && (form.value !== '' || tried) ? (
                    <span className="c-adm-stats__err">Enter a number, without words.</span>
                  ) : null}
                </label>
                <div className="c-adm-stats__field">
                  <span className="c-adm-stats__label">Shows as</span>
                  <p className="c-adm-stats__shows">{display(form)}</p>
                </div>
                <label className="c-adm-stats__field c-adm-stats__full">
                  <span className="c-adm-stats__label">Label</span>
                  <input
                    type="text"
                    className="c-adm-stats__input"
                    value={form.label}
                    aria-invalid={tried && !labelOk ? true : undefined}
                    disabled={archived || !perms.homeEdit}
                    onChange={(e) => setField('label', e.target.value)}
                  />
                  {tried && !labelOk ? <span className="c-adm-stats__err">Add a label.</span> : null}
                </label>
                <label className="c-adm-stats__field c-adm-stats__full">
                  <span className="c-adm-stats__label">Reporting note</span>
                  <textarea
                    rows={2}
                    className="c-adm-stats__input"
                    value={form.note}
                    disabled={archived || !perms.homeEdit}
                    onChange={(e) => setField('note', e.target.value)}
                  />
                  <span className="c-adm-stats__help">
                    What the figure covers and when it was measured. Figures from one product with the
                    same note share a single note on the page.
                  </span>
                </label>
                <label className="c-adm-stats__check c-adm-stats__full">
                  <input
                    type="checkbox"
                    checked={form.illustrative}
                    disabled={archived || !perms.homeEdit}
                    onChange={(e) => setField('illustrative', e.target.checked)}
                  />
                  <span>
                    <span>Illustrative figure (not yet approved)</span>
                    <br />
                    <span className="c-adm-stats__help">
                      Published illustrative figures show with a note that they are illustrative.
                    </span>
                  </span>
                </label>
              </div>

              <div className="c-adm-stats__used">
                <p className="c-adm-stats__label">Used on</p>
                {used.length === 0 ? <p className="c-adm-stats__help">Not placed anywhere yet.</p> : null}
                <ul className="c-adm-stats__used-list">
                  {used.map((u) => {
                    const meta = sectionMeta(u.slot.key)
                    return (
                      <li key={u.slot.id} className="c-adm-stats__help">
                        {sectionName(u.slot.key, u.slot.label)}
                        {u.draft ? ' (saved draft, not published)' : ''}
                        {meta.view ? (
                          <>
                            {' '}
                            <Button size="sm" variant="link" onClick={() => meta.view && changeView(meta.view)}>
                              Edit placement
                            </Button>
                          </>
                        ) : (
                          ' (chosen in Pages)'
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>

              {error ? (
                <p className="c-adm-stats__err" role="alert">
                  {error}
                </p>
              ) : null}

              <div className="c-adm-stats__actions">
                {canDiscard ? (
                  <Button variant="quiet" disabled={saving} onClick={() => void discard()}>
                    {isBrandNew || !live ? 'Discard new statistic' : 'Discard unpublished changes'}
                  </Button>
                ) : null}
                {!archived ? (
                  <>
                    <Button disabled={saving || !perms.homeEdit} onClick={() => void save()}>
                      Save draft
                    </Button>
                    <Button aria-pressed={previewing} onClick={() => setPreviewing((p) => !p)}>
                      Preview
                    </Button>
                    <Button
                      variant="primary"
                      disabled={saving || !perms.homePublish}
                      onClick={() => void publish()}
                    >
                      Publish
                    </Button>
                  </>
                ) : null}
                {live && !live.archived && !dirty ? (
                  <Button variant="quiet" disabled={saving} onClick={() => setConfirmArchive(true)}>
                    Archive
                  </Button>
                ) : null}
                {archived ? (
                  <Button disabled={saving || !perms.homePublish} onClick={() => void restore()}>
                    Restore to the library
                  </Button>
                ) : null}
                {pubNote ? <p className="c-adm-stats__help">{pubNote}</p> : null}
              </div>

              {confirmArchive ? (
                <div className="c-adm-stats__confirm" role="alertdialog" aria-labelledby="stats-arch-t">
                  <p id="stats-arch-t" className="c-adm-stats__label">
                    Archive “{form.label}”?
                  </p>
                  <p>
                    {affected.length
                      ? `It will be removed from ${affected.length} ${affected.length === 1 ? 'place' : 'places'}:`
                      : 'It isn’t placed anywhere, so no page changes.'}
                  </p>
                  {affected.length ? (
                    <ul>
                      {affected.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  ) : null}
                  <p className="c-adm-stats__help">
                    It stays in the library as Archived, so you can restore it later. Restoring doesn’t
                    place it again.
                  </p>
                  <div className="c-adm-stats__actions">
                    <Button
                      variant="primary"
                      disabled={saving || !perms.homePublish}
                      onClick={() => void archive()}
                    >
                      Archive and remove from these places
                    </Button>
                    <Button variant="quiet" onClick={() => setConfirmArchive(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : null}

              {flash ? (
                <p className="c-adm-stats__flash" role="status">
                  {flash}
                </p>
              ) : null}

              {previewing ? (
                <div className="c-adm-stats__preview">
                  <p className="c-adm-stats__label">Preview: the sections that use it, with your changes</p>
                  <PreviewBridgeFrame
                    channel="statistic"
                    src={`/_preview/statistic/${entry ? selId : 'new'}`}
                    title="Sections that use this figure"
                    payload={statPreviewPayload}
                  />
                </div>
              ) : null}
            </section>
          ) : null}
        </div>
      ) : copy ? (
        <div className="c-adm-stats__placements">
          <div className="c-adm-stats__bar">
            <div>
              <p className="c-adm-stats__label">
                {copy.title} ·{' '}
                {unsaved ? 'Unsaved changes' : drafted ? 'Draft not yet published' : 'Published'}
              </p>
              <p className="c-adm-stats__help" aria-live="polite">
                {plFlash ||
                  (unsaved
                    ? 'Save a draft or publish to keep these changes.'
                    : drafted
                      ? 'The live site shows the published placements until you publish.'
                      : 'The site shows these placements.')}
              </p>
            </div>
            <div className="c-adm-stats__actions">
              {unsaved || drafted ? (
                <Button variant="quiet" disabled={saving} onClick={() => void plDiscard()}>
                  Discard changes
                </Button>
              ) : null}
              <Button disabled={saving || !plEdit} onClick={() => void plSave()}>
                Save draft
              </Button>
              <Button variant="primary" disabled={saving || !plPublish} onClick={() => void plPublishAll()}>
                Publish
              </Button>
            </div>
          </div>
          <p className="c-adm-stats__help">{copy.intro}</p>
          {!plEdit ? (
            <p className="c-adm-stats__help">You can view these placements but not change them.</p>
          ) : !plPublish ? (
            <p className="c-adm-stats__help">
              You can save drafts here. Publishing needs {copy.area === 'pages' ? 'Pages' : 'Homepage'}{' '}
              publishing rights.
            </p>
          ) : null}
          {plError ? (
            <p className="c-adm-stats__err" role="alert">
              {plError}
            </p>
          ) : null}

          <div className="c-adm-stats__sections">
            {sections.map((s) => {
              const list = plCurrent(s)
              const meta = sectionMeta(s.key)
              const isAbout = s.key === 'about'
              const pname = productName(s.productId)
              const spare = liveStats.filter(
                (e) =>
                  (!s.productId || e.live?.productId === s.productId) &&
                  !list.includes(e.id) &&
                  !(isAbout && e.live?.illustrative),
              )
              const pickVal = picks[s.key] && spare.some((e) => e.id === picks[s.key]) ? picks[s.key] : (spare[0]?.id ?? '')
              const n = list.length
              const full = n >= s.maxItems
              const isProducts = meta.view === 'products'
              const inputs = slotStatInputs(list, entries, productName)
              return (
                <section key={s.key} className="c-adm-card c-adm-stats__section" aria-label={`${meta.group}: ${s.label}`}>
                  <div>
                    <p className="c-adm-stats__help">{meta.group}</p>
                    <h2 className="c-adm-card__title">{s.label}</h2>
                    <p className="c-adm-stats__help">
                      Up to {s.maxItems} {s.maxItems === 1 ? 'figure' : 'figures'}
                      {pname ? ` · ${pname} figures only` : ' · from any product'}
                    </p>
                  </div>
                  {n === 0 ? (
                    <p className="c-adm-stats__help">
                      {isProducts ? 'No figures: the “in numbers” block is hidden on this page.' : 'No figures placed here.'}
                    </p>
                  ) : null}
                  <ReorderList
                    items={list.map((id) => {
                      const e = entries.find((x) => x.id === id)
                      const st = e?.live
                      return {
                        id,
                        title: st
                          ? `${formatStat({ value: st.value ?? 0, format: st.format })} ${st.label}`
                          : `${id} (not published)`,
                        meta: [isAbout && st ? productName(st.productId) : '', st?.illustrative ? 'Illustrative figure' : '']
                          .filter(Boolean)
                          .join(' · '),
                        extra:
                          isAbout && plEdit && spare.length > 0 ? (
                            <select
                              className="c-adm-stats__input c-adm-stats__swap"
                              aria-label={`Swap ${st?.label ?? id} for another figure`}
                              value=""
                              onChange={(ev) => {
                                const to = ev.target.value
                                if (to) setList(s.key, (a) => (a.includes(to) ? a : a.map((x) => (x === id ? to : x))))
                              }}
                            >
                              <option value="">Swap for…</option>
                              {spare.map((o) => (
                                <option key={o.id} value={o.id}>
                                  {statOption(o, true)}
                                </option>
                              ))}
                            </select>
                          ) : undefined,
                      }
                    })}
                    disabled={!plEdit}
                    onMove={(i, dir) =>
                      setList(s.key, (a) => {
                        const j = i + dir
                        if (j < 0 || j >= a.length) return a
                        ;[a[i], a[j]] = [a[j], a[i]]
                        return a
                      })
                    }
                    onRemove={(id) => setList(s.key, (a) => a.filter((x) => x !== id))}
                    removeLabel="Remove"
                  />
                  {plEdit && !full && spare.length > 0 ? (
                    <div className="c-adm-stats__add">
                      <select
                        className="c-adm-stats__input"
                        aria-label={`Figure to add to ${s.label}`}
                        value={pickVal}
                        onChange={(ev) => setPicks((p) => ({ ...p, [s.key]: ev.target.value }))}
                      >
                        {spare.map((o) => (
                          <option key={o.id} value={o.id}>
                            {statOption(o, !s.productId)}
                          </option>
                        ))}
                      </select>
                      <Button
                        onClick={() =>
                          pickVal && setList(s.key, (a) => (a.length < s.maxItems ? [...a, pickVal] : a))
                        }
                      >
                        Add to section
                      </Button>
                    </div>
                  ) : null}
                  {full ? <p className="c-adm-stats__help">{SLOT_FULL_MESSAGE}</p> : null}
                  {!full && spare.length === 0 ? (
                    <p className="c-adm-stats__help">
                      No other published {pname ? `${pname} ` : ''}figures in the library. Add one in the
                      Library tab first.
                    </p>
                  ) : null}
                  <div className="c-adm-stats__section-preview">
                    <p className="c-adm-stats__help">Section preview · {sectionLayout(s.key, inputs.length)}</p>
                    {inputs.length === 0 ? (
                      <p className="c-adm-stats__help">{isProducts ? 'Hidden on the page.' : 'Nothing shows here.'}</p>
                    ) : (
                      <PreviewBridgeFrame
                        channel={`statistic-slot:${s.key}`}
                        src={`/_preview/statistic-slot/${s.key}`}
                        title={`${s.label} section preview`}
                        payload={{ key: s.key, label: s.label, stats: inputs }}
                        className="c-adm-stats__frame"
                      />
                    )}
                  </div>
                </section>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )
}
