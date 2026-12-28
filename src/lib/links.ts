export function isExternalHref(href: string): boolean {
  return href.startsWith('https://') || href.startsWith('http://')
}

export function isNonNextHref(href: string): boolean {
  return (
    isExternalHref(href) ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:')
  )
}

/** Compare two route paths, ignoring query, hash and a trailing slash (`trailingSlash: true`). */
export function samePath(a: string, b: string): boolean {
  const norm = (path: string) => (path.split(/[?#]/)[0] ?? '').replace(/\/+$/, '') || '/'
  return norm(a) === norm(b)
}
