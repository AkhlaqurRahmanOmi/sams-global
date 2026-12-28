import { getServerSideURL } from './getURL'

export interface BreadcrumbItem {
  name: string
  url: string
}

export interface OrganizationInput {
  companyName: string
  email?: string
  phone?: string
  social: Array<{ href: string }>
}

function toAbsoluteUrl(urlOrPath: string): string {
  if (urlOrPath.startsWith('https://') || urlOrPath.startsWith('http://')) {
    return urlOrPath
  }

  const base = getServerSideURL().replace(/\/+$/, '')
  const path = urlOrPath.startsWith('/') ? urlOrPath : `/${urlOrPath}`
  return `${base}${path}`
}

export function breadcrumbList(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: toAbsoluteUrl(item.url),
    })),
  }
}

export function organization(settings: OrganizationInput): Record<string, unknown> {
  const sameAs = settings.social.map((item) => item.href).filter(Boolean)

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.companyName,
    url: `${getServerSideURL().replace(/\/+$/, '')}/`,
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  }
}

export function website(name: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    url: `${getServerSideURL().replace(/\/+$/, '')}/`,
    inLanguage: 'en-GB',
  }
}
