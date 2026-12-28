import { unstable_cache } from 'next/cache'

import { pageCacheTag } from '@/payload/hooks/revalidatePage'
import { BROCHURES_CACHE_TAG } from '@/payload/hooks/revalidateTag'
import type { Brochure, BrochureFile, Media, Product } from '@/payload-types'

import type {
  PublicBrochure,
  PublicBrochureCover,
  PublicBrochureProduct,
} from './brochures/groups'
import { formatSize } from './brochures/pdf'
import { getPayloadClient } from './payload'
import { serializeSeo } from './seo'

export interface BrochuresPageContent {
  featuredLabel: string
  groups: {
    institutions: {
      heading: string
      intro: string
    }
    agencies: {
      heading: string
      intro: string
    }
  }
  emptyOne: string
  emptyMany: string
  formHeading: string
  formIntro: string
  submitLabel: string
  privacyNote: string
  successHeading: string
  successText: string
  noFileText: string
}

function trimOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function serializeCover(
  media: string | Media | null | undefined,
  fallbackAlt: string,
): PublicBrochureCover | null {
  if (!media || typeof media === 'string' || !media.url) {
    return null
  }
  return {
    src: media.url.replace(/\/+$/, ''),
    width: typeof media.width === 'number' && media.width > 0 ? media.width : 640,
    height: typeof media.height === 'number' && media.height > 0 ? media.height : 905,
    alt: trimOrNull(media.alt) ?? fallbackAlt,
  }
}

function serializeProduct(
  product: string | Product | null | undefined,
): PublicBrochureProduct | null {
  if (!product || typeof product === 'string' || product._status === 'draft') {
    return null
  }
  return {
    id: product.id,
    key: product.key,
    slug: product.slug,
    name: product.name,
    audience: product.audience,
    accentMain: product.accent.main,
  }
}

function serializeBrochure(doc: Brochure): PublicBrochure {
  // Constitution §7: file URL and filename are intentionally stripped from public data.
  const fileDoc =
    doc.file && typeof doc.file !== 'string' ? (doc.file as BrochureFile) : null
  const fileSizeBytes =
    fileDoc && typeof fileDoc.filesize === 'number' && fileDoc.filesize > 0
      ? fileDoc.filesize
      : null
  const hasFile = Boolean(fileDoc && fileDoc.filename)

  return {
    id: doc.id,
    slug: doc.slug,
    title: doc.title,
    featured: Boolean(doc.featured),
    description: doc.description,
    contents: (doc.contents ?? [])
      .map((item) => trimOrNull(item.text))
      .filter((item): item is string => Boolean(item)),
    product: serializeProduct(doc.product),
    cover: serializeCover(doc.cover, doc.title),
    hasFile,
    fileSizeBytes,
    fileSizeLabel: formatSize(fileSizeBytes),
    pageCount: typeof doc.pageCount === 'number' && doc.pageCount > 0 ? doc.pageCount : null,
    edition: trimOrNull(doc.edition),
    version: typeof doc.version === 'number' && doc.version > 0 ? doc.version : 1,
    sortOrder: typeof doc.sortOrder === 'number' ? doc.sortOrder : 0,
    seo: serializeSeo(doc.seo, doc.title),
  }
}

async function fetchPublishedBrochures(): Promise<PublicBrochure[]> {
  const payload = await getPayloadClient()

  // overrideAccess: true only to populate `brochure-files` filesize; filename/url are stripped immediately.
  const result = await payload.find({
    collection: 'brochures',
    depth: 1,
    draft: false,
    limit: 50,
    overrideAccess: true,
    sort: 'sortOrder',
    where: {
      _status: {
        equals: 'published',
      },
    },
  })

  return result.docs.map(serializeBrochure)
}

export const getPublishedBrochures = unstable_cache(
  fetchPublishedBrochures,
  ['brochures', 'v2'],
  {
    tags: [BROCHURES_CACHE_TAG],
  },
)

export async function getBrochureBySlug(slug: string): Promise<PublicBrochure | null> {
  const normalized = slug.trim().toLowerCase()
  const brochures = await getPublishedBrochures()
  return brochures.find((item) => item.slug === normalized) ?? null
}

const DEFAULT_BROCHURES_CONTENT: BrochuresPageContent = {
  featuredLabel: 'Featured',
  groups: {
    institutions: {
      heading: 'For institutions',
      intro: 'SAMS Pay, SAMS Manage and SAMS Planner for universities and colleges.',
    },
    agencies: {
      heading: 'For agencies',
      intro: 'SAMS CRM for education agencies and their counsellors.',
    },
  },
  emptyOne:
    'The {name} brochure is on its way. In the meantime, the SAMS Global brochure covers it.',
  emptyMany:
    'Brochures for {names} are on their way. In the meantime, the SAMS Global brochure covers all of them.',
  formHeading: 'Download the brochure',
  formIntro: 'Tell us who you are and the PDF is yours straight away. All fields are required.',
  submitLabel: 'Get the brochure',
  privacyNote:
    'We’ll use these details to record your download and may follow up about SAMS. You can opt out at any time.',
  successHeading: 'Your brochure is ready',
  successText:
    'Download it below. We’ve also noted your request so the team can follow up if you’d like a demo.',
  noFileText:
    'This brochure PDF is currently being finalised. Tell us what you need and our team will send it directly.',
}

async function fetchBrochuresContent(): Promise<BrochuresPageContent> {
  const payload = await getPayloadClient()

  const result = await payload.find({
    collection: 'site-pages',
    depth: 0,
    draft: false,
    limit: 1,
    where: {
      and: [
        { key: { equals: 'brochures' } },
        { _status: { equals: 'published' } },
      ],
    },
  })

  const doc = result.docs[0]
  if (!doc || !doc.brochures) {
    return DEFAULT_BROCHURES_CONTENT
  }

  const b = doc.brochures
  return {
    featuredLabel: trimOrNull(b.featuredLabel) ?? DEFAULT_BROCHURES_CONTENT.featuredLabel,
    groups: {
      institutions: {
        heading:
          trimOrNull(b.groups?.institutions?.heading) ??
          DEFAULT_BROCHURES_CONTENT.groups.institutions.heading,
        intro:
          trimOrNull(b.groups?.institutions?.intro) ??
          DEFAULT_BROCHURES_CONTENT.groups.institutions.intro,
      },
      agencies: {
        heading:
          trimOrNull(b.groups?.agencies?.heading) ??
          DEFAULT_BROCHURES_CONTENT.groups.agencies.heading,
        intro:
          trimOrNull(b.groups?.agencies?.intro) ??
          DEFAULT_BROCHURES_CONTENT.groups.agencies.intro,
      },
    },
    emptyOne: trimOrNull(b.emptyOne) ?? DEFAULT_BROCHURES_CONTENT.emptyOne,
    emptyMany: trimOrNull(b.emptyMany) ?? DEFAULT_BROCHURES_CONTENT.emptyMany,
    formHeading: trimOrNull(b.formHeading) ?? DEFAULT_BROCHURES_CONTENT.formHeading,
    formIntro: trimOrNull(b.formIntro) ?? DEFAULT_BROCHURES_CONTENT.formIntro,
    submitLabel: trimOrNull(b.submitLabel) ?? DEFAULT_BROCHURES_CONTENT.submitLabel,
    privacyNote: trimOrNull(b.privacyNote) ?? DEFAULT_BROCHURES_CONTENT.privacyNote,
    successHeading: trimOrNull(b.successHeading) ?? DEFAULT_BROCHURES_CONTENT.successHeading,
    successText: trimOrNull(b.successText) ?? DEFAULT_BROCHURES_CONTENT.successText,
    noFileText: trimOrNull(b.noFileText) ?? DEFAULT_BROCHURES_CONTENT.noFileText,
  }
}

export const getBrochuresContent = unstable_cache(
  fetchBrochuresContent,
  ['brochures-content', 'v1'],
  {
    tags: [pageCacheTag('brochures')],
  },
)
