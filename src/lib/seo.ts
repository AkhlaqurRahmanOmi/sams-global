import type { Metadata } from 'next'

import type { Media } from '@/payload-types'

/**
 * Search and sharing metadata (spec 14). `buildMetadata` is the only place
 * that shapes a page's `Metadata`. Pure: site defaults are passed in.
 */

export const SITE_NAME = 'SAMS Global'
export const TITLE_SUFFIX = ` — ${SITE_NAME}`
export const DEFAULT_DESCRIPTION =
  'Practical tools that help universities and recruitment agencies work together with clarity, control and compliance.'
export const FALLBACK_SHARE_IMAGE: SeoImage = {
  url: '/website-template-OG.webp',
  width: 1200,
  height: 630,
  alt: SITE_NAME,
}

export interface SeoImage {
  url: string
  width: number
  height: number
  alt: string
}

export interface SeoOverrides {
  title: string | null
  description: string | null
  image: SeoImage | null
}

export interface SeoDefaults {
  description: string | null
  image: SeoImage | null
}

export interface MetadataInput {
  /** Route path; query and hash are dropped, a trailing slash is added. */
  path: string
  /** Generated title, without the site suffix. */
  title: string
  /** Generated description. */
  description?: string | null
  /** The record's own image (hero, cover). */
  image?: SeoImage | null
  seo?: SeoOverrides | null
  defaults?: SeoDefaults | null
  type?: 'website' | 'article'
  noindex?: boolean
  publishedTime?: string | null
}

export const EMPTY_SEO: SeoOverrides = { title: null, description: null, image: null }

function trimOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

/** Media → share image, preferring the 1200×630 `og` size. */
export function mediaToSeoImage(
  media: string | Media | null | undefined,
  fallbackAlt: string,
): SeoImage | null {
  if (!media || typeof media === 'string') {
    return null
  }

  const og = media.sizes?.og
  const alt = trimOrNull(media.alt) ?? fallbackAlt

  if (og?.url) {
    return { url: og.url.replace(/\/+$/, ''), width: og.width ?? 1200, height: og.height ?? 630, alt }
  }

  if (!media.url) {
    return null
  }

  return {
    url: media.url.replace(/\/+$/, ''),
    width: typeof media.width === 'number' && media.width > 0 ? media.width : 1200,
    height: typeof media.height === 'number' && media.height > 0 ? media.height : 630,
    alt,
  }
}

/** The `seo` group as stored on a document → overrides (blank → null). */
export function serializeSeo(
  seo:
    | {
        title?: string | null
        description?: string | null
        image?: string | Media | null
      }
    | null
    | undefined,
  fallbackAlt: string,
): SeoOverrides {
  if (!seo) {
    return EMPTY_SEO
  }

  return {
    title: trimOrNull(seo.title),
    description: trimOrNull(seo.description),
    image: mediaToSeoImage(seo.image, fallbackAlt),
  }
}

export function isIndexable(env: Record<string, string | undefined> = process.env): boolean {
  return env.SITE_INDEXABLE === 'true'
}

/** `/contact?type=demo` → `/contact/`; always one leading and one trailing slash. */
export function canonicalPath(path: string): string {
  const bare = path.split(/[?#]/)[0] ?? ''
  const trimmed = bare.replace(/^\/+|\/+$/g, '')
  return trimmed ? `/${trimmed}/` : '/'
}

export function fullTitle(title: string): string {
  const clean = title.trim().replace(new RegExp(`${TITLE_SUFFIX}$`), '').trim()
  if (!clean || clean === SITE_NAME) {
    return SITE_NAME
  }
  return `${clean}${TITLE_SUFFIX}`
}

export function resolveSeo(input: MetadataInput): {
  title: string
  description: string
  image: SeoImage
} {
  const seo = input.seo ?? EMPTY_SEO

  return {
    title: fullTitle(seo.title ?? input.title),
    description:
      seo.description ??
      trimOrNull(input.description) ??
      trimOrNull(input.defaults?.description) ??
      DEFAULT_DESCRIPTION,
    image: seo.image ?? input.image ?? input.defaults?.image ?? FALLBACK_SHARE_IMAGE,
  }
}

export function buildMetadata(input: MetadataInput): Metadata {
  const { title, description, image } = resolveSeo(input)
  const url = canonicalPath(input.path)
  const images = [{ url: image.url, width: image.width, height: image.height, alt: image.alt }]
  const type = input.type ?? 'website'

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'en_GB',
      images,
      ...(type === 'article'
        ? {
            type: 'article',
            ...(input.publishedTime ? { publishedTime: input.publishedTime } : {}),
          }
        : { type: 'website' }),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image.url],
    },
    ...(input.noindex ? { robots: { index: false, follow: false } } : {}),
  }
}
