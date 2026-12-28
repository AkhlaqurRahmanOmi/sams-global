import { payFigures } from './figures'
import { statusTone, type PreviewTone } from './tone'
import {
  PREVIEW_FINAL_STEP,
  PREVIEW_MAX_ROWS,
  PREVIEW_NAMES,
  type PreviewFigure,
  type PreviewKey,
  type ProductPreviewsData,
} from './types'

/**
 * View model for one product preview panel at one animation step (prototype `view()`).
 * Pure, so the server (final state) and `PreviewCarousel` (every step) render the same markup.
 */

export type ChipTone = PreviewTone | 'start'

export interface PreviewCell {
  text: string
  bold: boolean
  muted: boolean
  end: boolean
}

export interface PreviewPill {
  text: string
  tone: PreviewTone
}

export interface PreviewRow {
  dim: boolean
  cells: PreviewCell[]
  pills: PreviewPill[]
}

export interface PreviewView {
  key: PreviewKey
  productName: string
  title: string
  text: string
  linkLabel: string
  href: string
  figures: PreviewFigure[]
  /** Pay's progress bar, 0–100; null when the product has no bar. */
  progress: number | null
  trip: { name: string; dates: string; approval: string; tone: PreviewTone } | null
  rows: PreviewRow[]
  chip: { text: string; tone: ChipTone } | null
  footnote: string | null
}

/** Delay before moving to `step` (1000 ms, then 700 ms, then 550 ms per step). */
export function stepDelay(step: number): number {
  return step === 1 ? 1000 : step === 2 ? 700 : 550
}

/** How long each product stays before rotating (Pay 11 s, others 9 s). */
export function dwell(key: PreviewKey): number {
  return key === 'pay' ? 11000 : 9000
}

const cell = (text: string, opts: Partial<Omit<PreviewCell, 'text'>> = {}): PreviewCell => ({
  text,
  bold: opts.bold ?? false,
  muted: opts.muted ?? false,
  end: opts.end ?? false,
})

const pill = (text: string): PreviewPill => ({ text, tone: statusTone(text) })

const money = (value: string): number => {
  const n = Number.parseFloat(String(value).replace(/[^0-9.]/g, ''))
  return Number.isNaN(n) ? 0 : n
}

export function buildPreviewView(
  key: PreviewKey,
  data: ProductPreviewsData,
  step: number = PREVIEW_FINAL_STEP,
): PreviewView {
  const animating = step < PREVIEW_FINAL_STEP
  const base = {
    key,
    productName: PREVIEW_NAMES[key],
    progress: null,
    trip: null,
    chip: null,
    footnote: null,
  }

  if (key === 'pay') {
    const d = data.pay
    const claims = d.claims.slice(0, PREVIEW_MAX_ROWS)
    const n = claims.length || 1
    const done = !animating

    return {
      ...base,
      title: d.title,
      text: d.text,
      linkLabel: d.linkLabel,
      href: d.href,
      figures: payFigures(claims),
      progress: done ? 100 : Math.round((step / PREVIEW_FINAL_STEP) * 100),
      rows: claims.map((c, i) => {
        let status = pill(c.status)
        if (animating) {
          // Positive outcomes turn green one by one; the rest appear when the check completes.
          const shown = step >= 2 + Math.floor((i * 5) / n) && status.tone === 'ok'
          status = step === 0 ? pill('Awaiting check') : shown ? status : pill('Checking…')
        }
        return {
          dim: false,
          cells: [cell(c.claimId, { bold: true }), cell(c.studentRef, { muted: true }), cell(c.amount, { end: true })],
          pills: [status],
        }
      }),
      chip:
        animating && step === 0
          ? { text: 'Start verification', tone: 'start' }
          : done
            ? { text: 'Verification complete', tone: 'ok' }
            : { text: 'Verifying…', tone: 'neutral' },
    }
  }

  if (key === 'crm') {
    const d = data.crm
    const students = d.students.slice(0, PREVIEW_MAX_ROWS)
    // Spec 20 CF-10: students come in one by one. The figures are totals, not the sum of these rows, so they stay.
    const shown = animating ? Math.max(0, Math.min(students.length, step - 1)) : students.length
    return {
      ...base,
      title: d.title,
      text: d.text,
      linkLabel: d.linkLabel,
      href: d.href,
      figures: d.figures.slice(0, 4),
      rows: students.map((s, i) => ({
        dim: i >= shown,
        cells: [cell(s.name, { bold: true }), cell(s.course, { muted: true })],
        pills: [pill(i < shown ? s.stage : 'Updating…')],
      })),
      footnote: 'Showing the latest records',
    }
  }

  if (key === 'planner') {
    const d = data.planner
    const acts = d.activities.slice(0, PREVIEW_MAX_ROWS)
    const shown = animating ? Math.max(0, Math.min(acts.length, step)) : acts.length
    const approval = !animating ? d.trip.approval : step >= 6 ? 'Sending for approval…' : 'Draft'
    let figures = d.figures.slice(0, 4)
    if (animating && figures[2]) {
      const total = acts.slice(0, shown).reduce((sum, a) => sum + money(a.cost), 0)
      figures = figures.slice()
      figures[2] = { value: `£${total.toLocaleString('en-GB')}`, label: figures[2].label }
    }

    return {
      ...base,
      title: d.title,
      text: d.text,
      linkLabel: d.linkLabel,
      href: d.href,
      figures,
      trip: { name: d.trip.name, dates: d.trip.dates, approval, tone: statusTone(approval) },
      rows: acts.map((a, i) => {
        const on = i < shown
        return {
          dim: !on,
          cells: [cell(a.date, { muted: true }), cell(a.activity, { bold: true }), cell(a.cost, { end: true })],
          pills: [pill(on ? a.type : 'Planned')],
        }
      }),
      chip: {
        text:
          animating && step === 0
            ? 'New trip plan'
            : animating && step < 6
              ? 'Adding activity…'
              : animating
                ? 'Sending for approval…'
                : 'Sent for approval',
        tone: animating ? statusTone('Draft') : statusTone('Approved'),
      },
    }
  }

  const d = data.manage
  const agencies = d.agencies.slice(0, PREVIEW_MAX_ROWS)
  const ng = agencies.length || 1
  const checked = animating ? Math.max(0, Math.min(agencies.length, step - 1)) : agencies.length
  let figures = d.figures.slice(0, 4)
  if (animating) {
    figures = figures.map((f) => {
      const n = Number.parseFloat(String(f.value).replace(/,/g, ''))
      return Number.isNaN(n)
        ? f
        : { value: Math.round((n * checked) / ng).toLocaleString('en-GB'), label: f.label }
    })
  }

  return {
    ...base,
    title: d.title,
    text: d.text,
    linkLabel: d.linkLabel,
    href: d.href,
    figures,
    rows: agencies.map((a, i) => {
      const done = i < checked
      const wait = animating && step >= 1 && i === checked ? 'Checking…' : 'Not checked'
      return {
        dim: false,
        cells: [cell(a.name, { bold: true }), cell(a.region, { muted: true })],
        pills: done ? [pill(a.contract), pill(a.review)] : [pill(wait), pill('—')],
      }
    }),
    chip:
      animating && step === 0
        ? { text: 'Run contract and review check', tone: 'start' }
        : animating
          ? { text: 'Checking agencies…', tone: statusTone('Draft') }
          : { text: 'Check complete', tone: statusTone('Up to date') },
  }
}
