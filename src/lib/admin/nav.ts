/**
 * Admin sidebar model (spec 16, R3). Pure: no Payload imports. The Nav server component feeds it the
 * configured entities, the ones the signed-in user can read (Payload's `visibleEntities` + read
 * permissions) and the current screen; it returns the groups to render.
 * Groups and order follow AdminNav.dc.html and spec 15 (#30).
 */

export type NavEntityKind = 'collection' | 'global'

export type NavEntity = {
  kind: NavEntityKind
  slug: string
  label: string
}

export type NavItem = NavEntity & {
  href: string
  current: boolean
}

export type NavGroupModel = {
  label: string
  items: NavItem[]
}

/** `kind:slug` in display order, per group. Every configured collection/global must appear (tested). */
export const NAV_GROUPS: readonly { label: string; items: readonly string[] }[] = [
  {
    label: 'Homepage',
    items: [
      'global:product-previews',
      'collection:preview-cards',
      'collection:statistics',
      'collection:placement-slots',
    ],
  },
  {
    label: 'Pages',
    items: [
      'collection:site-pages',
      'collection:products',
      'collection:organisations',
      'collection:testimonials',
      'global:crm-pricing',
    ],
  },
  {
    label: 'Events & Insights',
    items: ['collection:events', 'collection:registrations'],
  },
  {
    label: 'Brochures',
    items: ['collection:brochures', 'collection:brochure-files', 'collection:brochure-requests'],
  },
  { label: 'Enquiries', items: ['collection:submissions', 'collection:crm-trials'] },
  { label: 'Media', items: ['collection:media'] },
  { label: 'Settings', items: ['global:site-settings', 'global:navigation'] },
  {
    label: 'Administration',
    items: ['collection:users', 'collection:roles', 'collection:audit-log'],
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

export type BuildNavInput = {
  entities: readonly NavEntity[]
  /** Keys (`kind:slug`) the user may read and that are not hidden. */
  readable: ReadonlySet<string>
  /** Key of the screen being shown, if any. */
  currentKey?: string | null
  adminRoute?: string
}

/**
 * Groups in NAV_GROUPS order; empty groups dropped; entities not listed in NAV_GROUPS go to "Other"
 * so nothing readable is ever lost.
 */
export function buildNav({
  entities,
  readable,
  currentKey,
  adminRoute = '/admin',
}: BuildNavInput): NavGroupModel[] {
  const byKey = new Map(entities.map((e) => [entityKey(e), e]))
  const placed = new Set<string>()
  const toItem = (e: NavEntity): NavItem => ({
    ...e,
    href: entityHref(e, adminRoute),
    current: entityKey(e) === currentKey,
  })

  const groups: NavGroupModel[] = []
  for (const g of NAV_GROUPS) {
    const items: NavItem[] = []
    for (const key of g.items) {
      placed.add(key)
      const e = byKey.get(key)
      if (e && readable.has(key)) items.push(toItem(e))
    }
    if (items.length) groups.push({ label: g.label, items })
  }

  const rest = entities.filter((e) => !placed.has(entityKey(e)) && readable.has(entityKey(e)))
  if (rest.length) groups.push({ label: OTHER_GROUP_LABEL, items: rest.map(toItem) })
  return groups
}

/** Every `kind:slug` named in NAV_GROUPS (for the completeness test). */
export function listedKeys(): string[] {
  return NAV_GROUPS.flatMap((g) => [...g.items])
}
