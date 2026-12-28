import type { PageBackgroundKey, PageLayoutKey, PageSection } from './types'

export const PAGE_LAYOUTS: ReadonlyArray<{
  key: PageLayoutKey
  label: string
  cols: 1 | 2
  grid: string
}> = [
  { key: 'full', label: 'Full width', cols: 1, grid: '1fr' },
  { key: 'halves', label: 'Two equal columns', cols: 2, grid: '1fr 1fr' },
  { key: 'main-side', label: 'Wide column, sidebar on the right', cols: 2, grid: '2fr 1fr' },
  { key: 'side-main', label: 'Sidebar on the left, wide column', cols: 2, grid: '1fr 2fr' },
]

export const PAGE_BACKGROUNDS: ReadonlyArray<{
  key: PageBackgroundKey
  label: string
  dark: boolean
}> = [
  { key: 'white', label: 'Warm white', dark: false },
  { key: 'pale', label: 'Pale blue-grey', dark: false },
  { key: 'teal', label: 'Deep teal', dark: true },
]

export function newSection(layout: PageLayoutKey = 'full', id = ''): PageSection {
  return {
    id: id || `sec-${Math.random().toString(36).slice(2, 9)}`,
    layout,
    bg: 'white',
    heading: '',
    hidden: false,
    columns: [[], []],
  }
}

/**
 * Switches a section's layout while preserving every block (FR-PB-5):
 * - Two-column → `full`: appends column 1 after column 0 and stores `splitAt = col0.length`.
 * - `full` → two-column: splits column 0 back at `splitAt` and clears `splitAt`.
 */
export function switchSectionLayout(section: PageSection, nextLayout: PageLayoutKey): PageSection {
  const wasTwo = section.layout !== 'full'
  const toTwo = nextLayout !== 'full'

  if (wasTwo && !toTwo) {
    const splitAt = section.columns[0].length
    return {
      ...section,
      layout: nextLayout,
      splitAt,
      columns: [[...section.columns[0], ...section.columns[1]], []],
    }
  }

  if (!wasTwo && toTwo && section.splitAt !== undefined) {
    const all = section.columns[0]
    const n = Math.min(Math.max(0, section.splitAt), all.length)
    const next: PageSection = {
      ...section,
      layout: nextLayout,
      columns: [all.slice(0, n), all.slice(n)],
    }
    delete next.splitAt
    return next
  }

  return {
    ...section,
    layout: nextLayout,
  }
}
