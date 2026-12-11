import { CONTACT_TYPES, type ContactType } from './types'

function firstParam(raw: string | string[] | undefined): string {
  if (Array.isArray(raw)) {
    return typeof raw[0] === 'string' ? raw[0].trim() : ''
  }
  return typeof raw === 'string' ? raw.trim() : ''
}

export function resolveType(
  raw: string | string[] | undefined,
  routeDefault: ContactType,
): ContactType {
  const value = firstParam(raw)
  if ((CONTACT_TYPES as readonly string[]).includes(value)) {
    return value as ContactType
  }
  return routeDefault
}

export function resolveProduct(
  raw: string | string[] | undefined,
  products: ReadonlyArray<{ key: string; slug: string }>,
): string | null {
  const slug = firstParam(raw)
  if (!slug) {
    return null
  }
  const match = products.find((product) => product.slug === slug)
  return match ? match.key : null
}
