/**
 * Help search (spec 16, R5). Pure: case-insensitive, every word must match somewhere in the guide;
 * title matches rank first. Runs on the server from `?q=`, so it works without JavaScript.
 */
import { GUIDES, type Guide } from './guides'

export const SEARCH_TRIES = ['publish', 'brochure', 'event', 'image', 'export'] as const

function words(q: string): string[] {
  return q
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.replace(/[^\p{L}\p{N}'’-]/gu, ''))
    .filter(Boolean)
}

function haystack(g: Guide): string {
  return [g.title, g.summary, g.start, g.check, ...g.steps].join(' ').toLowerCase()
}

export function searchGuides(query: string | null | undefined, guides: readonly Guide[] = GUIDES): Guide[] {
  const terms = words(query ?? '')
  if (!terms.length) return [...guides]
  return guides
    .map((g, index) => {
      const all = haystack(g)
      if (!terms.every((t) => all.includes(t))) return null
      const title = g.title.toLowerCase()
      const score = terms.filter((t) => title.includes(t)).length
      return { g, score, index }
    })
    .filter((r): r is { g: Guide; score: number; index: number } => r !== null)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((r) => r.g)
}
