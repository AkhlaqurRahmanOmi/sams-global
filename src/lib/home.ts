import { unstable_cache } from 'next/cache'

import { pageCacheTag } from '@/payload/hooks/revalidatePage'
import type { SitePage } from '@/payload-types'

import { getPayloadClient } from './payload'

export interface HomeDoor {
  id: string
  label: string
  text: string
  href: string
}

export interface HomeProgrammeCard {
  eyebrow: string | null
  title: string
  body: string
  institutionsHref: string | null
  agenciesHref: string | null
}

export interface HomePillar {
  id: string
  title: string
  body: string
}

export interface HomeValue {
  id: string
  title: string
  body: string
}

export interface HomeDemoCta {
  heading: string
  text: string | null
  label: string
  href: string
}

export interface HomeContent {
  doors: HomeDoor[]
  inAction: {
    heading: string
  }
  products: {
    eyebrow: string | null
    heading: string
    intro: string | null
    institutionsHeading: string
    agenciesHeading: string
  }
  programmeCard: HomeProgrammeCard | null
  expander: {
    intro: string | null
    openLabel: string
    closeLabel: string
  }
  compliance: {
    heading: string
    intro: string | null
    pillars: HomePillar[]
  }
  strategy: {
    heading: string
    intro: string | null
    values: HomeValue[]
  }
  demo: HomeDemoCta | null
}

function trimOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function serializeHomeContent(doc: SitePage): HomeContent {
  const home = doc.home ?? {}

  const doors = (home.doors ?? [])
    .map((door, idx) => ({
      id: door.id ?? `door-${idx}`,
      label: door.label?.trim() ?? '',
      text: door.text?.trim() ?? '',
      href: door.href?.trim() ?? '',
    }))
    .filter((door) => door.label.length > 0 && door.text.length > 0 && door.href.length > 0)

  const programmeTitle = trimOrNull(home.programmeCard?.title)
  const programmeBody = trimOrNull(home.programmeCard?.body)
  const programmeCard: HomeProgrammeCard | null =
    programmeTitle && programmeBody
      ? {
          eyebrow: trimOrNull(home.programmeCard?.eyebrow),
          title: programmeTitle,
          body: programmeBody,
          institutionsHref: trimOrNull(home.programmeCard?.institutionsHref),
          agenciesHref: trimOrNull(home.programmeCard?.agenciesHref),
        }
      : null

  const pillars = (home.compliance?.pillars ?? [])
    .map((pillar, idx) => ({
      id: pillar.id ?? `pillar-${idx}`,
      title: pillar.title?.trim() ?? '',
      body: pillar.body?.trim() ?? '',
    }))
    .filter((pillar) => pillar.title.length > 0 && pillar.body.length > 0)

  const values = (home.strategy?.values ?? [])
    .map((item, idx) => ({
      id: item.id ?? `value-${idx}`,
      title: item.title?.trim() ?? '',
      body: item.body?.trim() ?? '',
    }))
    .filter((item) => item.title.length > 0 && item.body.length > 0)

  const demoHeading = trimOrNull(home.demo?.heading)
  const demoLabel = trimOrNull(home.demo?.label)
  const demoHref = trimOrNull(home.demo?.href)
  const demo: HomeDemoCta | null =
    demoHeading && demoLabel && demoHref
      ? {
          heading: demoHeading,
          text: trimOrNull(home.demo?.text),
          label: demoLabel,
          href: demoHref,
        }
      : null

  return {
    doors,
    inAction: {
      heading: trimOrNull(home.inAction?.heading) ?? 'See SAMS in action',
    },
    products: {
      eyebrow: trimOrNull(home.products?.eyebrow),
      heading: trimOrNull(home.products?.heading) ?? 'Choose the tools you need.',
      intro: trimOrNull(home.products?.intro),
      institutionsHeading: trimOrNull(home.products?.institutionsHeading) ?? 'For institutions',
      agenciesHeading: trimOrNull(home.products?.agenciesHeading) ?? 'For agencies',
    },
    programmeCard,
    expander: {
      intro: trimOrNull(home.expander?.intro),
      openLabel: trimOrNull(home.expander?.openLabel) ?? 'Find out more',
      closeLabel: trimOrNull(home.expander?.closeLabel) ?? 'Show less',
    },
    compliance: {
      heading: trimOrNull(home.compliance?.heading) ?? '',
      intro: trimOrNull(home.compliance?.intro),
      pillars,
    },
    strategy: {
      heading: trimOrNull(home.strategy?.heading) ?? '',
      intro: trimOrNull(home.strategy?.intro),
      values,
    },
    demo,
  }
}

async function fetchHomeContent(): Promise<HomeContent | null> {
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
            equals: 'home',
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

  return serializeHomeContent(doc)
}

// Bump the version when HomeContent changes shape, so a cached entry from older code is never read.
export const getHomeContent = unstable_cache(fetchHomeContent, ['home-content', 'v1'], {
  tags: [pageCacheTag('home')],
})
