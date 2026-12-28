import type { CreatedPageContent, PageBlock, PageSection } from './types'

const HINT_LINE_RE = /^\s*\[[^\]]*\]\s*$/
const LIST_OR_HEADING_PREFIX_RE = /^\s*(?:#{2,4}|[-*•–]|\d+[.)])\s+/

/** Returns `true` when `value` is solely a bracketed starter hint like `[Session title]` (FR-PB-8). */
export function isHintLine(value: unknown): boolean {
  if (typeof value !== 'string') return false
  return HINT_LINE_RE.test(value)
}

/** Strips bracketed starter hint lines (`[Point]`, `- [Point]`, `### [Heading]`, `1. [Step]`). */
export function stripHintLines(markdown: string | null | undefined): string {
  if (!markdown) return ''
  return String(markdown)
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .filter((line) => {
      const core = line.replace(LIST_OR_HEADING_PREFIX_RE, '')
      return !isHintLine(core)
    })
    .join('\n')
    .trim()
}

export function hasRealText(value: unknown): boolean {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  return trimmed.length > 0 && !isHintLine(trimmed)
}

export function stripMarkdownFormatting(markdown: string): string {
  return markdown
    .replace(/\*\*|\*/g, '')
    .replace(/^#{2,4}\s+/gm, '')
    .replace(/^\s*[-*•–]\s+/gm, '')
    .replace(/^\s*\d+[.)]\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim()
}

/**
 * FR-PB-6 filled-block rules per block type:
 * - text: non-placeholder prose after removing bracketed hint lines;
 * - image: non-empty mediaId or src;
 * - button: both label and href present (non-placeholder);
 * - download: brochure relation/slug OR uploaded file/url;
 * - agenda: at least one item with a real (non-placeholder) title;
 * - speakers: at least one person with a real (non-placeholder) name;
 * - statistic: selected statisticId or value+label.
 */
export function isBlockFilled(block: PageBlock | null | undefined): boolean {
  if (!block) return false
  if (block.ph) return false

  switch (block.type) {
    case 'text': {
      const cleaned = stripHintLines(block.md)
      return hasRealText(stripMarkdownFormatting(cleaned))
    }
    case 'image':
      return Boolean(block.image?.mediaId || hasRealText(block.image?.src))
    case 'button':
      return hasRealText(block.label) && hasRealText(block.href)
    case 'download':
      return block.source === 'brochure'
        ? hasRealText(block.brochureSlug)
        : hasRealText(block.url)
    case 'agenda':
      return (block.days ?? []).some((day) =>
        (day.items ?? []).some((item) => hasRealText(item.title)),
      )
    case 'speakers':
      return (block.people ?? []).some((person) => hasRealText(person.name))
    case 'statistic':
      return Boolean(block.statisticId || (hasRealText(block.value) && hasRealText(block.label)))
  }
}

/** FR-PB-7: Hidden or completely unfilled sections never render publicly. */
export function isSectionFilled(section: PageSection | null | undefined): boolean {
  if (!section || section.hidden) return false
  return section.columns.some((col) => col.some((b) => isBlockFilled(b)))
}

export function countStarterPlaceholders(page: Pick<CreatedPageContent, 'sections'>): number {
  let count = 0
  for (const s of page.sections ?? []) {
    for (const col of s.columns ?? []) {
      for (const b of col ?? []) {
        if (b.ph) count += 1
      }
    }
  }
  return count
}
