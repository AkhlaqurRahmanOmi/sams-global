import { POLICIES } from '../policies'

/** Exact FR-PG-10 reserved slugs plus system route prefixes. */
export const RESERVED_PAGE_SLUGS = [
  'terms-and-conditions',
  'privacy-policy',
  'data-processing-agreement',
  'data-security',
  'admin',
  'products',
  'institutions',
  'agencies',
  'about',
  'contact',
  'book-a-demo',
  'brochures',
  'events-and-insights',
  'agent-maturity-programme',
  'what-our-partners-say',
  'api',
  'login',
] as const

const SYSTEM_SLUGS = new Set<string>([
  '_preview',
  '_gone',
  '_next',
  'sitemap.xml',
  'robots.txt',
  'favicon.ico',
  'icon.png',
  'apple-touch-icon.png',
])

const BUILT_IN_SLUG_NAMES: ReadonlyArray<{ slug: string; label: string }> = [
  { slug: 'home', label: 'Homepage (/)' },
  { slug: 'institutions', label: 'For institutions (/institutions/)' },
  { slug: 'agencies', label: 'For agencies (/agencies/)' },
  { slug: 'about', label: 'About (/about/)' },
  { slug: 'contact', label: 'Contact (/contact/)' },
  { slug: 'book-a-demo', label: 'Book a demo (/book-a-demo/)' },
  { slug: 'brochures', label: 'Brochures (/brochures/)' },
  { slug: 'events-and-insights', label: 'Events & Insights (/events-and-insights/)' },
  { slug: 'agent-maturity-programme', label: 'Agent Maturity Programme (/agent-maturity-programme/)' },
  { slug: 'what-our-partners-say', label: 'What our Partners Say (/what-our-partners-say/)' },
  { slug: 'products', label: 'Products (/products/...)' },
  ...POLICIES.map((p) => ({ slug: p.slug, label: `${p.name} (${p.route})` })),
]

const RESERVED_SET = new Set<string>(RESERVED_PAGE_SLUGS)
const BUILTIN_MAP = new Map<string, string>(BUILT_IN_SLUG_NAMES.map((b) => [b.slug, b.label]))

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export type ExistingPageSlugEntry = {
  id: string
  slug: string
  title?: string | null
  _status?: string | null
  archived?: boolean | null
  replacementOf?: string | number | { id?: string } | null
}

export function normalizePageSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
}

/**
 * Validates a created page slug against FR-PG-8/9/10:
 * - format lowercase letters, numbers, hyphens;
 * - FR-PG-10 reserved list, built-in page routes, policy routes;
 * - any other created page (including drafts and archived pages, ignoring replacements).
 * Error names who holds the slug.
 */
export function validatePageSlug(
  rawSlug: string,
  options: {
    currentId?: string | number | null
    existingPages?: readonly ExistingPageSlugEntry[]
  } = {},
): true | string {
  const slug = normalizePageSlug(rawSlug)
  if (!slug || !SLUG_RE.test(slug) || slug.length > 80) {
    return 'Slug must use lowercase letters, numbers, and hyphens only (no slashes or spaces).'
  }

  const builtInHolder = BUILTIN_MAP.get(slug)
  if (builtInHolder) {
    return `Slug "${slug}" is already used by the built-in route ${builtInHolder}.`
  }

  if (RESERVED_SET.has(slug) || SYSTEM_SLUGS.has(slug)) {
    return `Slug "${slug}" is reserved by the website (/ ${slug} /). Choose another URL.`
  }

  const selfId = options.currentId != null ? String(options.currentId) : null
  for (const page of options.existingPages ?? []) {
    if (selfId && String(page.id) === selfId) continue
    if (page.replacementOf) continue
    if (normalizePageSlug(page.slug) === slug) {
      const state = page.archived ? 'archived' : page._status === 'published' ? 'published' : 'draft'
      const title = page.title?.trim() || 'Untitled page'
      return `Slug "${slug}" is already held by "${title}" (${state}).`
    }
  }

  return true
}
