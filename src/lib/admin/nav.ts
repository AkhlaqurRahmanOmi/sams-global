import { type AccessUser, can } from '@/lib/access/can'

/**
 * Admin sidebar model (spec 19, AD-S2, AD-S3, P-7). Pure: no Payload imports.
 * Matches AdminNav.dc.html and P-7 placement while ensuring every collection and global is
 * accounted for (tested in admin-ui.int.spec.ts).
 */

export type NavEntityKind = 'collection' | 'global'

export type NavEntity = {
  kind: NavEntityKind
  slug: string
  label: string
}

export type NavItem = {
  key: string
  label: string
  href: string
  current: boolean
  sub?: boolean
  isPages?: boolean
}

export type NavGroupModel = {
  label: string
  items: NavItem[]
}

export type NavEntrySpec = {
  /** Primary entity key (`collection:slug` or `global:slug`) or custom route key (`custom:slug`). */
  key: string
  label: string
  /** Custom admin path relative to `adminRoute` (defaults to entityHref). */
  path?: string
  sub?: boolean
  isPages?: boolean
  /** Embedded collection/global keys that live inside this screen (do not get their own row, P-7). */
  alsoCovers?: readonly string[]
}

export const NAV_GROUPS: readonly { label: string; items: readonly NavEntrySpec[] }[] = [
  {
    label: 'Website content',
    items: [
      {
        key: 'global:homepage-feature',
        label: 'Homepage',
        path: '/homepage-feature',
      },
      {
        key: 'global:product-previews',
        label: 'Product previews',
        sub: true,
      },
      {
        key: 'collection:preview-cards',
        label: 'Preview cards',
        sub: true,
      },
      {
        key: 'collection:statistics',
        label: 'Website statistics',
        sub: true,
        alsoCovers: ['collection:placement-slots'],
      },
      {
        key: 'collection:site-pages',
        label: 'Pages',
        path: '/collections/pages',
        isPages: true,
        alsoCovers: ['collection:pages', 'collection:products', 'global:crm-pricing'],
      },
      {
        key: 'collection:organisations',
        label: 'About › Our partners',
        path: '/about-partners',
        sub: true,
      },
      {
        key: 'collection:testimonials',
        label: 'Testimonials',
        alsoCovers: ['global:testimonial-order'],
      },
      {
        key: 'collection:events',
        label: 'Events & Insights',
        alsoCovers: [
          'collection:registrations',
          'collection:email-log',
          'collection:email-reminders',
        ],
      },
      {
        key: 'collection:brochures',
        label: 'Brochures',
        alsoCovers: [
          'collection:brochure-files',
          'collection:brochure-versions',
          'collection:brochure-requests',
        ],
      },
      {
        key: 'collection:calculator-enquiries',
        label: 'Calculator Enquiries',
        path: '/calculator-enquiries',
        alsoCovers: ['global:calculator-settings', 'collection:calculator-codes'],
      },
    ],
  },
  {
    label: 'Enquiries',
    items: [
      { key: 'collection:submissions', label: 'Contact submissions' },
      { key: 'collection:crm-trials', label: 'SAMS CRM trials' },
    ],
  },
  {
    label: 'Administration',
    items: [
      { key: 'collection:users', label: 'Users & access' },
      { key: 'collection:roles', label: 'Roles' },
      { key: 'collection:media', label: 'Media' },
      { key: 'global:site-settings', label: 'Site settings' },
      { key: 'global:navigation', label: 'Navigation' },
      { key: 'collection:audit-log', label: 'Audit log' },
    ],
  },
  {
    label: 'Support',
    items: [{ key: 'custom:help', label: 'Help & Support', path: '/help' }],
  },
]

export const OTHER_GROUP_LABEL = 'Other'

export function entityKey(e: { kind: NavEntityKind; slug: string }): string {
  return `${e.kind}:${e.slug}`
}

export function entityHref(e: { kind: NavEntityKind; slug: string }, adminRoute = '/admin'): string {
  return e.kind === 'global'
    ? `${adminRoute}/globals/${e.slug}`
    : `${adminRoute}/collections/${e.slug}`
}

function keyToHref(key: string, customPath: string | undefined, adminRoute: string): string {
  if (customPath) return `${adminRoute}${customPath}`
  const [kind, slug] = key.split(':')
  if (kind === 'global') return `${adminRoute}/globals/${slug}`
  if (kind === 'collection') return `${adminRoute}/collections/${slug}`
  return adminRoute
}

export type BuildNavInput = {
  entities: readonly NavEntity[]
  /** Keys (`kind:slug` or `custom:...`) the user may read and that are not hidden. */
  readable: ReadonlySet<string>
  /** Key of the screen being shown, if any. */
  currentKey?: string | null
  adminRoute?: string
}

/**
 * Groups in NAV_GROUPS order; empty groups dropped; entities not listed in NAV_GROUPS (or
 * `alsoCovers`) go to "Other" so nothing readable is ever lost.
 */
export function buildNav({
  entities,
  readable,
  currentKey,
  adminRoute = '/admin',
}: BuildNavInput): NavGroupModel[] {
  const byKey = new Map(entities.map((e) => [entityKey(e), e]))
  const placed = new Set<string>()
  const groups: NavGroupModel[] = []

  for (const g of NAV_GROUPS) {
    const items: NavItem[] = []
    for (const spec of g.items) {
      placed.add(spec.key)
      for (const covered of spec.alsoCovers ?? []) placed.add(covered)

      const isCustom = spec.key.startsWith('custom:')
      const exists = isCustom || byKey.has(spec.key)
      const isReadable =
        readable.has(spec.key) || (spec.alsoCovers ?? []).some((k) => readable.has(k))
      if (!exists || !isReadable) continue

      const coveredMatch = (spec.alsoCovers ?? []).includes(currentKey ?? '')
      items.push({
        key: spec.key,
        label: spec.label,
        href: keyToHref(spec.key, spec.path, adminRoute),
        current: spec.key === currentKey || coveredMatch,
        sub: spec.sub,
        isPages: spec.isPages,
      })
    }
    if (items.length) groups.push({ label: g.label, items })
  }

  const rest = entities.filter((e) => !placed.has(entityKey(e)) && readable.has(entityKey(e)))
  if (rest.length) {
    groups.push({
      label: OTHER_GROUP_LABEL,
      items: rest.map((e) => ({
        key: entityKey(e),
        label: e.label,
        href: entityHref(e, adminRoute),
        current: entityKey(e) === currentKey,
      })),
    })
  }
  return groups
}

/** Every `collection:*` and `global:*` key accounted for in NAV_GROUPS (for the completeness test). */
export function listedKeys(): string[] {
  return NAV_GROUPS.flatMap((g) =>
    g.items.flatMap((item) => [
      ...(item.key.startsWith('custom:') ? [] : [item.key]),
      ...(item.alsoCovers ?? []),
    ]),
  )
}

const READ_PERM_BY_KEY: Record<string, readonly string[]> = {
  'global:homepage-feature': ['homepage.edit'],
  'global:product-previews': ['homepage.edit'],
  'collection:preview-cards': ['homepage.edit'],
  'collection:statistics': ['homepage.edit'],
  'collection:placement-slots': ['homepage.edit', 'pages.edit'],
  'collection:site-pages': ['homepage.edit', 'pages.edit'],
  'collection:pages': ['pages.edit'],
  'collection:products': ['pages.edit'],
  'global:crm-pricing': ['pages.edit'],
  'collection:organisations': ['pages.edit'],
  'collection:testimonials': ['pages.edit'],
  'global:testimonial-order': ['pages.edit'],
  'collection:events': ['events.edit'],
  'collection:registrations': ['registrations.view'],
  'collection:email-log': ['registrations.email'],
  'collection:email-reminders': ['registrations.email'],
  'collection:brochures': ['brochures.edit'],
  'collection:brochure-files': ['brochures.edit'],
  'collection:brochure-versions': ['brochures.edit'],
  'collection:brochure-requests': ['brochureRequests.view'],
  'collection:calculator-enquiries': ['calculatorEnquiries.view', 'settings.manage'],
  'collection:calculator-codes': ['settings.manage'],
  'global:calculator-settings': ['settings.manage', 'calculatorEnquiries.view'],
  'collection:submissions': ['submissions.view'],
  'collection:crm-trials': ['submissions.view'],
  'collection:users': ['users.manage'],
  'collection:roles': ['users.manage'],
  'collection:media': ['homepage.edit', 'pages.edit', 'brochures.edit', 'events.edit'],
  'global:site-settings': ['settings.manage'],
  'global:navigation': ['settings.manage'],
  'collection:audit-log': ['audit.view'],
}

/**
 * Pure read-permission check for every sidebar key (used when computing the "View as" preview
 * sidebar from a chosen role, AD-S3 / Q-AD-1).
 */
export function canReadNavKey(user: AccessUser | null | undefined, key: string): boolean {
  if (!user || user.accountStatus !== 'active') return false
  if (key === 'custom:help') return true
  const perms = READ_PERM_BY_KEY[key]
  if (!perms) return false
  return perms.some((p) => can(user, p))
}
