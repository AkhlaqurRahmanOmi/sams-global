import { unstable_cache } from 'next/cache'

import { SITE_SHELL_CACHE_TAG } from '@/payload/hooks/revalidateSiteShell'
import type { Media, Navigation, Product, SiteSetting } from '@/payload-types'

import { getPayloadClient } from './payload'
import { mediaToSeoImage, type SeoDefaults } from './seo'

export type ProductAudience = 'institutions' | 'agencies'

export interface ShellProductLogo {
  src: string
  width: number
  height: number
  alt: string
}

export interface ShellProduct {
  id: string
  key: string
  slug: string
  name: string
  audience: ProductAudience
  task: string
  href: string
  navOrder: number
  footerOrder: number
  logo: ShellProductLogo | null
  accent: {
    main: string
    text: string
    tint: string
    line: string
    on: string
  }
  card: {
    line: string
    body: string
  }
  preview: {
    heading: string
    text: string
    example: string
  }
}

export interface ShellNavItem {
  id: string
  label: string
  href: string
  productMenu: 'none' | ProductAudience
  menuHeading: string
}

export interface ShellFooterColumn {
  id: string
  heading: string
  headingHref: string | null
  productAudience: 'none' | ProductAudience
  links: Array<{
    id: string
    label: string
    href: string
  }>
}

export interface ShellLegalLink {
  id: string
  label: string
  href: string
}

export interface ShellSiteSettings {
  companyName: string
  addressLines: string[]
  registration: string
  email: string
  phone: string
  phoneHref: string
  social: Array<{
    id: string
    label: string
    href: string
  }>
  demoHref: string
  /** Search and sharing defaults (spec 14). */
  seoDefaults?: SeoDefaults
}

export interface SiteShellData {
  settings: ShellSiteSettings
  navigation: {
    main: ShellNavItem[]
    footerColumns: ShellFooterColumn[]
    legal: ShellLegalLink[]
  }
  productsByAudience: Record<ProductAudience, ShellProduct[]>
}

function serializeLogo(
  media: string | Media | null | undefined,
  fallbackAlt: string,
): ShellProductLogo | null {
  if (!media || typeof media === 'string' || !media.url) {
    return null
  }

  return {
    src: media.url.replace(/\/+$/, ''),
    width: typeof media.width === 'number' && media.width > 0 ? media.width : 200,
    height: typeof media.height === 'number' && media.height > 0 ? media.height : 52,
    alt: media.alt?.trim() || fallbackAlt,
  }
}

function serializeProduct(doc: Product): ShellProduct {
  return {
    id: doc.id,
    key: doc.key,
    slug: doc.slug,
    name: doc.name,
    audience: doc.audience,
    task: doc.task,
    href: `/products/${doc.slug}/`,
    navOrder: doc.navOrder,
    footerOrder: doc.footerOrder ?? doc.navOrder,
    logo: serializeLogo(doc.logo, doc.name),
    accent: {
      main: doc.accent.main,
      text: doc.accent.text,
      tint: doc.accent.tint,
      line: doc.accent.line,
      on: doc.accent.on,
    },
    card: {
      line: doc.card?.line?.trim() ?? '',
      body: doc.card?.body?.trim() ?? '',
    },
    preview: {
      heading: doc.preview?.heading?.trim() ?? '',
      text: doc.preview?.text?.trim() ?? '',
      example: doc.preview?.example?.trim() ?? '',
    },
  }
}

function serializeSettings(doc: SiteSetting): ShellSiteSettings {
  return {
    companyName: doc.companyName ?? '',
    addressLines: (doc.addressLines ?? []).map((item) => item.line).filter(Boolean),
    registration: doc.registration ?? '',
    email: doc.email ?? '',
    phone: doc.phone ?? '',
    phoneHref: doc.phoneHref ?? '',
    social: (doc.social ?? []).map((item, idx) => ({
      id: item.id ?? `social-${idx}`,
      label: item.label,
      href: item.href,
    })),
    demoHref: doc.demoHref ?? '/book-a-demo',
    seoDefaults: {
      description: doc.defaultDescription?.trim() || null,
      image: mediaToSeoImage(doc.defaultShareImage, doc.companyName || 'SAMS Global'),
    },
  }
}

function serializeNavigation(doc: Navigation): SiteShellData['navigation'] {
  return {
    main: (doc.main ?? []).map((item, idx) => ({
      id: item.id ?? `main-${idx}`,
      label: item.label,
      href: item.href,
      productMenu: item.productMenu ?? 'none',
      menuHeading:
        item.menuHeading ||
        (item.productMenu === 'institutions'
          ? 'Products for institutions'
          : item.productMenu === 'agencies'
            ? 'Products for agencies'
            : 'Products'),
    })),
    footerColumns: (doc.footerColumns ?? []).map((col, idx) => ({
      id: col.id ?? `col-${idx}`,
      heading: col.heading,
      headingHref: col.headingHref || null,
      productAudience: col.productAudience ?? 'none',
      links: (col.links ?? []).map((link, linkIdx) => ({
        id: link.id ?? `link-${idx}-${linkIdx}`,
        label: link.label,
        href: link.href,
      })),
    })),
    legal: (doc.legal ?? []).map((item, idx) => ({
      id: item.id ?? `legal-${idx}`,
      label: item.label,
      href: item.href,
    })),
  }
}

async function fetchSiteShell(): Promise<SiteShellData> {
  const payload = await getPayloadClient()

  const [settingsDoc, navigationDoc, productsResult] = await Promise.all([
    payload.findGlobal({
      slug: 'site-settings',
      depth: 1,
    }),
    payload.findGlobal({
      slug: 'navigation',
      depth: 1,
    }),
    payload.find({
      collection: 'products',
      depth: 1,
      draft: false,
      limit: 50,
      sort: 'navOrder',
      where: {
        _status: {
          equals: 'published',
        },
      },
    }),
  ])

  const productsByAudience: Record<ProductAudience, ShellProduct[]> = {
    institutions: [],
    agencies: [],
  }

  for (const product of productsResult.docs) {
    const serialized = serializeProduct(product)
    productsByAudience[serialized.audience].push(serialized)
  }

  return {
    settings: serializeSettings(settingsDoc),
    navigation: serializeNavigation(navigationDoc),
    productsByAudience,
  }
}

// Bump the version when SiteShellData changes shape, so a cached entry from older code is never read.
export const getSiteShell = unstable_cache(fetchSiteShell, ['site-shell', 'v3'], {
  tags: [SITE_SHELL_CACHE_TAG],
})
