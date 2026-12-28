/**
 * How the Website statistics screen groups placement slots (spec 19 AD-4), copied from the
 * artboard's `placementSections` (`Admin-Statistics.dc.html` / `site-data.js`). Pure, no Payload.
 */
import type { SlotKey } from './slots'

export type StatView = 'library' | 'homepage' | 'products' | 'about'

export const STAT_VIEWS: ReadonlyArray<{ key: StatView; label: string }> = [
  { key: 'library', label: 'Library' },
  { key: 'homepage', label: 'Homepage' },
  { key: 'products', label: 'Product pages' },
  { key: 'about', label: 'About us' },
]

export type SectionMeta = {
  /** Tab that edits it; `null` for the For institutions slot (chosen in Pages). */
  view: Exclude<StatView, 'library'> | null
  /** Small heading above the section name. */
  group: string
}

export const SECTION_META: Record<SlotKey, SectionMeta> = {
  homePay: { view: 'homepage', group: 'Trusted by institutions' },
  homeManage: { view: 'homepage', group: 'Trusted by institutions' },
  homePlanner: { view: 'homepage', group: 'Trusted by institutions' },
  homeCrm: { view: 'homepage', group: 'For agencies: SAMS CRM card' },
  productPay: { view: 'products', group: 'SAMS Pay product page' },
  productManage: { view: 'products', group: 'SAMS Manage product page' },
  productPlanner: { view: 'products', group: 'SAMS Planner product page' },
  productCrm: { view: 'products', group: 'SAMS CRM product page' },
  institutions: { view: null, group: 'For institutions page' },
  about: { view: 'about', group: 'About us page' },
}

export function sectionMeta(key: string): SectionMeta {
  return SECTION_META[key as SlotKey] ?? { view: null, group: '' }
}

/** "Homepage · Trusted by institutions · SAMS Pay", as the artboard's `sectionName`. */
export function sectionName(key: string, label: string): string {
  const meta = sectionMeta(key)
  const base = meta.group ? `${meta.group} · ${label}` : label
  return meta.view === 'homepage' ? `Homepage · ${base}` : base
}

/** "Section preview · …" layout words, as drawn. */
export function sectionLayout(key: string, count: number): string {
  const meta = sectionMeta(key)
  if (key === 'about') return count > 1 ? `${count} even tiles, wrapping on narrow screens` : 'full-width strip'
  if (key === 'homeCrm') return count > 1 ? 'compact tiles, stacking on mobile' : 'wide strip'
  if (meta.view === 'products') return count > 2 ? 'two columns, stacking on narrow phones' : 'side by side'
  return 'figures with the product name'
}

export const PLACEMENT_COPY: Record<
  Exclude<StatView, 'library'>,
  { title: string; intro: string; published: string; area: 'homepage' | 'pages' }
> = {
  homepage: {
    title: 'Homepage placements',
    intro:
      'Trusted by institutions shows up to two figures each for SAMS Pay, Manage and Planner. The CRM card shows up to three: one sits as a wide strip, several as compact tiles. Nothing here changes the product pages.',
    published: 'Published. The homepage now shows these figures.',
    area: 'homepage',
  },
  products: {
    title: 'Product page placements',
    intro:
      'Each product page can show up to four figures in an optional “in numbers” block beside the sample demo. The block is hidden when it has no figures. Nothing here changes the homepage.',
    published: 'Published. The product pages now show these figures.',
    area: 'pages',
  },
  about: {
    title: 'About us placements',
    intro:
      'The About us page shows up to four library figures from any product, in the order set here, under Our partners. One figure shows as a full-width strip; several show as evenly spaced tiles that wrap on narrow screens. A figure placed here keeps its other placements, and library edits update it everywhere. Nothing here changes the homepage or product pages.',
    published: 'Published. The About us page now shows these figures.',
    area: 'pages',
  },
}

/** Value help under the Value field, per format (artboard `fmtHelp`). */
export const FORMAT_HELP: Record<string, string> = {
  number: 'Enter the full number, e.g. 53458.',
  'gbp-millions': 'Enter the full amount in pounds, e.g. 102800000 shows as £102.8m.',
  gbp: 'Enter the amount in pounds, e.g. 1250.',
  percent: 'Enter the percentage as a number, e.g. 89.',
}

export const FORMAT_OPTIONS = [
  { key: 'number', name: 'Number (53,458)' },
  { key: 'gbp-millions', name: 'Pounds in millions (£102.8m)' },
  { key: 'gbp', name: 'Pounds (£1,250)' },
  { key: 'percent', name: 'Percentage (89%)' },
] as const

/** Parses the Value box the way the artboard does: strips £ , % and spaces. */
export function parseStatValue(raw: string): number | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const n = Number(trimmed.replace(/[£,\s%]/g, ''))
  return Number.isFinite(n) ? n : null
}
