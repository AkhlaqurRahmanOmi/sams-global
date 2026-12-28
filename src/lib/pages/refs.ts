import { isBlockFilled } from './fill'
import type { CreatedPageContent } from './types'

export type InternalTargetStatus = {
  published: boolean
  archived?: boolean
  label: string
}

export type InternalRefCheckInput = {
  page: Pick<CreatedPageContent, 'hero' | 'sections'>
  /** Map from normalized internal path `/foo/` -> live target status (`null` if missing). */
  resolveRouteStatus: (path: string) => Promise<InternalTargetStatus | null>
  /** Map from brochure slug -> status (`null` if missing). */
  resolveBrochureStatus?: (slug: string) => Promise<InternalTargetStatus | null>
  /** Map from statistic id -> status (`null` if missing). */
  resolveStatisticStatus?: (id: string) => Promise<InternalTargetStatus | null>
}

const INTERNAL_HREF_RE = /^\/[^\s#?]*/
const MARKDOWN_LINK_RE = /\[[^\]]*\]\((\/[^)\s#?]*)/g

export function collectInternalPaths(page: Pick<CreatedPageContent, 'hero' | 'sections'>): string[] {
  const paths = new Set<string>()
  const addHref = (raw?: string | null) => {
    if (!raw) return
    const trimmed = raw.trim()
    const m = INTERNAL_HREF_RE.exec(trimmed)
    if (m) paths.add(m[0])
  }

  addHref(page.hero?.primaryHref)
  addHref(page.hero?.secondaryHref)

  for (const section of page.sections ?? []) {
    if (section.hidden) continue
    for (const col of section.columns ?? []) {
      for (const block of col ?? []) {
        if (!isBlockFilled(block)) continue
        if (block.type === 'button') addHref(block.href)
        if (block.type === 'download' && block.source === 'file') addHref(block.url)
        if (block.type === 'text') {
          let match: RegExpExecArray | null
          MARKDOWN_LINK_RE.lastIndex = 0
          while ((match = MARKDOWN_LINK_RE.exec(block.md)) !== null) {
            addHref(match[1])
          }
        }
      }
    }
  }

  return Array.from(paths)
}

/**
 * Verifies every internal link, brochure download, and statistic ref on a page points to
 * a published, non-archived target (FR-PB-9).
 */
export async function validatePageInternalRefs(
  input: InternalRefCheckInput,
): Promise<true | string> {
  const paths = collectInternalPaths(input.page)
  for (const p of paths) {
    const status = await input.resolveRouteStatus(p)
    if (!status) {
      return `Broken internal link "${p}": target does not exist.`
    }
    if (status.archived || !status.published) {
      const reason = status.archived ? 'archived' : 'unpublished draft'
      return `Broken internal link "${p}": target "${status.label}" is ${reason}.`
    }
  }

  for (const section of input.page.sections ?? []) {
    if (section.hidden) continue
    for (const col of section.columns ?? []) {
      for (const block of col ?? []) {
        if (!isBlockFilled(block)) continue
        if (block.type === 'download' && block.source === 'brochure' && block.brochureSlug) {
          if (input.resolveBrochureStatus) {
            const st = await input.resolveBrochureStatus(block.brochureSlug)
            if (!st || !st.published || st.archived) {
              return `Broken brochure download "${block.brochureSlug}": target is unpublished or archived.`
            }
          }
        }
        if (block.type === 'statistic' && block.statisticId && input.resolveStatisticStatus) {
          const st = await input.resolveStatisticStatus(block.statisticId)
          if (!st || !st.published || st.archived) {
            return `Statistic block references an unpublished or archived statistic (${st?.label ?? block.statisticId}).`
          }
        }
      }
    }
  }

  return true
}
