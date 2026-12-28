import { unstable_cache } from 'next/cache'

import type { SitePageKey } from '@/payload/fields/hero'
import { pageCacheTag } from '@/payload/hooks/revalidatePage'
import type { Media, SitePage } from '@/payload-types'

import { getPayloadClient } from './payload'
import { serializeSeo, type SeoOverrides } from './seo'

export type { SitePageKey }

export interface HeroButton {
  label: string
  href: string
}

export interface HeroImage {
  src: string
  width: number
  height: number
  alt: string
}

export interface HeroCrop {
  x: number
  y: number
  zoom: number
}

export interface HeroData {
  key: SitePageKey
  name: string
  route: string
  eyebrow: string | null
  headline: string
  intro: string | null
  primary: HeroButton | null
  secondary: HeroButton | null
  desktopImage: HeroImage | null
  phoneImage: HeroImage | null
  crop: HeroCrop
  note: string | null
  layout: 'wide' | 'narrow'
  /** Search and sharing overrides (spec 14). */
  seo?: SeoOverrides
}

function trimOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function serializeButton(
  button: { label?: string | null; href?: string | null } | undefined,
): HeroButton | null {
  const label = trimOrNull(button?.label)
  const href = trimOrNull(button?.href)
  if (!label || !href) {
    return null
  }
  return { label, href }
}

function serializeMedia(
  media: string | Media | null | undefined,
  fallbackAlt: string,
): HeroImage | null {
  if (!media || typeof media === 'string' || !media.url) {
    return null
  }

  return {
    src: media.url.replace(/\/+$/, ''),
    width: typeof media.width === 'number' && media.width > 0 ? media.width : 1600,
    height: typeof media.height === 'number' && media.height > 0 ? media.height : 900,
    alt: trimOrNull(media.alt) ?? fallbackAlt,
  }
}

function serializeSitePageHero(doc: SitePage): HeroData {
  const hero = doc.hero
  const mainImage = serializeMedia(hero.image, doc.name)
  const rawPhoneImage = serializeMedia(hero.phoneImage, doc.name)

  return {
    key: doc.key,
    name: doc.name,
    route: doc.route,
    eyebrow: trimOrNull(hero.eyebrow),
    headline: hero.headline,
    intro: trimOrNull(hero.intro),
    primary: serializeButton(hero.primary),
    secondary: serializeButton(hero.secondary),
    desktopImage: mainImage ?? rawPhoneImage,
    phoneImage: rawPhoneImage ?? mainImage,
    crop: {
      x: typeof hero.crop?.x === 'number' ? hero.crop.x : 50,
      y: typeof hero.crop?.y === 'number' ? hero.crop.y : 50,
      zoom: typeof hero.crop?.zoom === 'number' ? hero.crop.zoom : 1,
    },
    note: trimOrNull(hero.note),
    layout: hero.layout === 'narrow' ? 'narrow' : 'wide',
    seo: serializeSeo(doc.seo, doc.name),
  }
}

async function fetchPageHero(key: SitePageKey): Promise<HeroData | null> {
  const payload = await getPayloadClient()

  const result = await payload.find({
    collection: 'site-pages',
    depth: 1,
    draft: false,
    limit: 1,
    where: {
      and: [
        {
          key: {
            equals: key,
          },
        },
        {
          _status: {
            equals: 'published',
          },
        },
      ],
    },
  })

  const doc = result.docs[0]
  if (!doc) {
    return null
  }

  return serializeSitePageHero(doc)
}

export async function getPageHero(key: SitePageKey): Promise<HeroData | null> {
  const cached = unstable_cache(() => fetchPageHero(key), ['page-hero', 'v2', key], {
    tags: [pageCacheTag(key)],
  })

  return cached()
}
