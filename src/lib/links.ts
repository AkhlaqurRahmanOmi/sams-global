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
