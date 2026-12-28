import { unstable_cache } from 'next/cache'

import { validateHref } from '@/payload/fields/href'
import { pageCacheTag } from '@/payload/hooks/revalidatePage'
import {
  ORGANISATIONS_CACHE_TAG,
  TESTIMONIALS_CACHE_TAG,
} from '@/payload/hooks/revalidateTag'
import type { Organisation, Product, SitePage } from '@/payload-types'

import { toPublicOrganisation, type PublicOrganisation } from './organisations'
import { getPayloadClient } from './payload'
import {
  fetchPublishedTestimonials,
  type PublicQuote,
  type PublicVideo,
  type PublishedTestimonials,
} from './testimonials'

export interface AboutMilestone {
  id: string
  year: string
  text: string
  accentMain: string | null
}

export interface AboutHowItem {
  id: string
  title: string
  text: string
}

export interface AboutTeamPerson {
  id: string
  name: string
  role: string
  linkedin: string
  initials: string
}

export interface AboutContent {
  heroButtonLabel: string
  story: {
    heading: string
    lead: string | null
    paragraphs: string[]
    milestones: AboutMilestone[]
  }
  how: {
    heading: string
    lead: string | null
    items: AboutHowItem[]
  }
  partners: {
    eyebrow: string | null
    heading: string
    lead: string | null
  }
  quotes: {
    heading: string
    intro: string | null
    items: PublicQuote[]
  }
  /** Spec 19 Stage G: published video testimonials, shown above the written quotes. */
  videos: PublicVideo[]
  devPartners: {
    heading: string
    paragraphs: string[]
    organisations: PublicOrganisation[]
  }
  collaborations: {
    heading: string
    intro: string | null
    organisations: PublicOrganisation[]
  }
  team: {
    heading: string
    lead: string | null
    people: AboutTeamPerson[]
  }
  closing: {
    heading: string
    text: string | null
  }
}

function trimOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

/**
 * Returns initials from the first letter of the first and last word of a person's name.
 */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) {
    return ''
  }
  if (words.length === 1) {
    return words[0].charAt(0).toUpperCase()
  }
  return `${words[0].charAt(0)}${words[words.length - 1].charAt(0)}`.toUpperCase()
}

function resolveOrganisations(
  items: Array<string | Organisation> | null | undefined,
): PublicOrganisation[] {
  if (!items) return []
  return items
    .filter(
      (item): item is Organisation =>
        Boolean(item && typeof item !== 'string' && item._status !== 'draft'),
    )
    .map(toPublicOrganisation)
}

function isPopulatedProduct(value: string | Product | null | undefined): value is Product {
  return Boolean(value && typeof value !== 'string' && value._status !== 'draft')
}

function serializeAboutContent(
  doc: SitePage,
  { quotes, videos }: PublishedTestimonials,
): AboutContent {
  const about = doc.about ?? {}

  const storyParagraphs = (about.story?.paragraphs ?? [])
    .map((p) => trimOrNull(p.text))
    .filter((text): text is string => Boolean(text))

  const milestones: AboutMilestone[] = (about.story?.milestones ?? [])
    .map((m, idx) => {
      const year = trimOrNull(m.year)
      const text = trimOrNull(m.text)
      if (!year || !text) return null
      const product = isPopulatedProduct(m.product) ? m.product : null
      return {
        id: m.id ?? `milestone-${idx}`,
        year,
        text,
        accentMain: product?.accent?.main ?? null,
      }
    })
    .filter((item): item is AboutMilestone => item !== null)

  const howItems: AboutHowItem[] = (about.how?.items ?? [])
    .map((item, idx) => {
      const title = trimOrNull(item.title)
      const text = trimOrNull(item.text)
      if (!title || !text) return null
      return {
        id: item.id ?? `how-${idx}`,
        title,
        text,
      }
    })
    .filter((item): item is AboutHowItem => item !== null)

  const devParagraphs = (about.devPartners?.paragraphs ?? [])
    .map((p) => trimOrNull(p.text))
    .filter((text): text is string => Boolean(text))

  const people: AboutTeamPerson[] = (about.team?.people ?? [])
    .map((person, idx) => {
      const name = trimOrNull(person.name)
      const role = trimOrNull(person.role)
      const linkedin = trimOrNull(person.linkedin)
      if (
        !name ||
        !role ||
        !linkedin ||
        validateHref(linkedin, { httpsOnly: true, required: true }) !== true
      ) {
        return null
      }
      return {
        id: person.id ?? `person-${idx}`,
        name,
        role,
        linkedin,
        initials: getInitials(name),
      }
    })
    .filter((person): person is AboutTeamPerson => person !== null)

  return {
    heroButtonLabel: trimOrNull(about.heroButtonLabel) ?? 'Our partners',
    story: {
      heading: trimOrNull(about.story?.heading) ?? 'Our story',
      lead: trimOrNull(about.story?.lead),
      paragraphs: storyParagraphs,
      milestones,
    },
    how: {
      heading: trimOrNull(about.how?.heading) ?? 'How we work',
      lead: trimOrNull(about.how?.lead),
      items: howItems,
    },
    partners: {
      eyebrow: trimOrNull(about.partners?.eyebrow),
      heading:
        trimOrNull(about.partners?.heading) ??
        'Working with the people who run international recruitment',
      lead: trimOrNull(about.partners?.lead),
    },
    quotes: {
      heading: trimOrNull(about.quotes?.heading) ?? 'What our customers say',
      intro: trimOrNull(about.quotes?.intro),
      items: quotes,
    },
    videos,
    devPartners: {
      heading: trimOrNull(about.devPartners?.heading) ?? 'Development partners',
      paragraphs: devParagraphs,
      organisations: resolveOrganisations(about.devPartners?.organisations),
    },
    collaborations: {
      heading: trimOrNull(about.collaborations?.heading) ?? 'Strategic collaborations',
      intro: trimOrNull(about.collaborations?.intro),
      organisations: resolveOrganisations(about.collaborations?.organisations),
    },
    team: {
      heading: trimOrNull(about.team?.heading) ?? 'Meet Our Core Team',
      lead: trimOrNull(about.team?.lead),
      people,
    },
    closing: {
      heading:
        trimOrNull(about.closing?.heading) ??
        'Want to talk to us or one of our partners?',
      text: trimOrNull(about.closing?.text),
    },
  }
}

async function fetchAboutContent(): Promise<AboutContent | null> {
  const payload = await getPayloadClient()

  const [pageResult, testimonials] = await Promise.all([
    payload.find({
      collection: 'site-pages',
      depth: 2,
      draft: false,
      limit: 1,
      where: {
        and: [
          {
            key: {
              equals: 'about',
            },
          },
          {
            _status: {
              equals: 'published',
            },
          },
        ],
      },
    }),
    fetchPublishedTestimonials(),
  ])

  const doc = pageResult.docs[0]
  if (!doc) {
    return null
  }

  return serializeAboutContent(doc, testimonials)
}

export const getAboutContent = unstable_cache(fetchAboutContent, ['about-content', 'v1'], {
  tags: [pageCacheTag('about'), ORGANISATIONS_CACHE_TAG, TESTIMONIALS_CACHE_TAG],
})
