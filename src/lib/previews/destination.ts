/**
 * Preview card button destinations (spec 15, FR-PB-9, FR-PB-12).
 * An internal button may only point to a published, non-archived record; an external one must be https.
 */

export const CARD_TARGET_COLLECTIONS = ['site-pages', 'products', 'events', 'brochures'] as const
export type CardTargetCollection = (typeof CARD_TARGET_COLLECTIONS)[number]

export interface CardTarget {
  _status?: string | null
  archived?: boolean | null
}

export function isCardTargetLive(target: CardTarget | null | undefined): boolean {
  return Boolean(target && target._status === 'published' && !target.archived)
}

export function isHttpsUrl(value: string | null | undefined): boolean {
  if (!value) return false
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' && Boolean(url.hostname)
  } catch {
    return false
  }
}

/** Rich-text links (FR-PB-12): https, mailto, tel, in-page anchors and internal routes only. */
export function isAllowedRichTextHref(value: string | null | undefined): boolean {
  const href = String(value ?? '').trim()
  if (!href) return false
  if (href.startsWith('#')) return true
  if (href.startsWith('/') && !href.startsWith('//')) return true
  if (/^mailto:[^\s]+$/i.test(href) || /^tel:[+0-9()\s-]+$/i.test(href)) return true
  return isHttpsUrl(href)
}

export function targetTitle(target: Record<string, unknown> | null | undefined): string {
  const value = target?.title ?? target?.name ?? target?.slug
  return typeof value === 'string' && value.trim() ? value.trim() : 'the selected page'
}

export function unpublishedTargetMessage(title: string): string {
  return `The button goes to "${title}", which isn't published. Publish it first or choose another page.`
}

/** Public route of a card's internal target. */
export function cardTargetHref(
  relationTo: CardTargetCollection,
  target: { slug?: string | null; route?: string | null },
): string | null {
  switch (relationTo) {
    case 'site-pages':
      return target.route ? target.route : null
    case 'products':
      return target.slug ? `/products/${target.slug}/` : null
    case 'events':
      return target.slug ? `/events-and-insights/${target.slug}/` : null
    case 'brochures':
      return target.slug ? `/brochures/${target.slug}/` : null
  }
}
