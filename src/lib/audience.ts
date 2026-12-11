import { unstable_cache } from 'next/cache'

import { SCENE_KEYS, type SceneKey } from '@/payload/fields/scenes'
import { pageCacheTag } from '@/payload/hooks/revalidatePage'
import type { SitePage } from '@/payload-types'

import { getPayloadClient } from './payload'
import { getSiteShell, type ShellProduct } from './site-shell'

export type { SceneKey }

export interface InstitutionsProductItem {
  id: string
  product: ShellProduct
  heading: string
  text: string
  linkLabel: string
}

export interface InstitutionsUseItem {
  id: string
  product: ShellProduct
  illustration: SceneKey
  heading: string
  text: string
  linkLabel: string
}

export interface AudienceProgramme {
  eyebrow: string | null
  heading: string
  text: string | null
  actionLabel: string | null
  actionHref: string | null
}

export interface InstitutionsDemo {
  heading: string
  text: string | null
  label: string
  href: string
}

export interface InstitutionsContent {
  products: {
    heading: string
    independence: string | null
    items: InstitutionsProductItem[]
  }
  uses: {
    heading: string
    intro: string | null
    items: InstitutionsUseItem[]
  }
  programme: AudienceProgramme | null
  demo: InstitutionsDemo | null
}

export interface AgencyWorkflowStage {
  id: string
  name: string
  text: string
}

export interface AgencyTileItem {
  id: string
  illustration: SceneKey
  heading: string
  text: string
}

export interface AudienceAction {
  label: string
  href: string
}

export interface AgenciesContent {
  crmProduct: ShellProduct | null
  workflow: {
    heading: string
    intro: string | null
    badge: string | null
    stages: AgencyWorkflowStage[]
    primary: AudienceAction | null
    secondary: AudienceAction | null
  }
  tiles: {
    heading: string
    items: AgencyTileItem[]
    link: AudienceAction | null
  }
  programme: AudienceProgramme | null
}

function trimOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function isSceneKey(value: string | null | undefined): value is SceneKey {
  return Boolean(value && (SCENE_KEYS as readonly string[]).includes(value))
}

function buildAction(
  label: string | null | undefined,
  href: string | null | undefined,
): AudienceAction | null {
  const cleanLabel = trimOrNull(label)
  const cleanHref = trimOrNull(href)
  if (!cleanLabel || !cleanHref) {
    return null
  }
  return { label: cleanLabel, href: cleanHref }
}

function withTrailingSlash(href: string): string {
  if (!href.startsWith('/')) {
    return href
  }
  const [pathname, suffix = ''] = href.split(/(?=[?#])/)
  if (pathname.endsWith('/')) {
    return href
  }
  return `${pathname}/${suffix}`
}

function buildProductMap(products: ShellProduct[]): Map<string, ShellProduct> {
  const map = new Map<string, ShellProduct>()
  for (const product of products) {
    map.set(product.id, {
      ...product,
      href: withTrailingSlash(product.href),
    })
  }
  return map
}

function resolveProductId(value: string | { id: string } | null | undefined): string | null {
  if (!value) {
    return null
  }
  if (typeof value === 'string') {
    return value
  }
  return value.id ?? null
}

async function fetchPublishedSitePage(key: 'institutions' | 'agencies'): Promise<SitePage | null> {
  const payload = await getPayloadClient()

  const result = await payload.find({
    collection: 'site-pages',
    depth: 0,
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

  return result.docs[0] ?? null
}

const getCachedInstitutionsDoc = unstable_cache(
  () => fetchPublishedSitePage('institutions'),
  ['institutions-content', 'v1'],
  {
    tags: [pageCacheTag('institutions')],
  },
)

const getCachedAgenciesDoc = unstable_cache(
  () => fetchPublishedSitePage('agencies'),
  ['agencies-content', 'v1'],
  {
    tags: [pageCacheTag('agencies')],
  },
)

export async function getInstitutionsContent(): Promise<InstitutionsContent | null> {
  const [doc, shell] = await Promise.all([getCachedInstitutionsDoc(), getSiteShell()])
  if (!doc) {
    return null
  }

  const institutions = doc.institutions ?? {}
  const productById = buildProductMap([
    ...shell.productsByAudience.institutions,
    ...shell.productsByAudience.agencies,
  ])

  const productItems: InstitutionsProductItem[] = []
  for (const [idx, item] of (institutions.products?.items ?? []).entries()) {
    const productId = resolveProductId(item.product)
    const product = productId ? productById.get(productId) : undefined
    const heading = trimOrNull(item.heading)
    const text = trimOrNull(item.text)
    if (!product || !heading || !text) {
      continue
    }
    productItems.push({
      id: item.id ?? `inst-product-${idx}`,
      product,
      heading,
      text,
      linkLabel: trimOrNull(item.linkLabel) ?? `Explore ${product.name}`,
    })
  }

  const useItems: InstitutionsUseItem[] = []
  for (const [idx, item] of (institutions.uses?.items ?? []).entries()) {
    const productId = resolveProductId(item.product)
    const product = productId ? productById.get(productId) : undefined
    const heading = trimOrNull(item.heading)
    const text = trimOrNull(item.text)
    if (!product || !heading || !text || !isSceneKey(item.illustration)) {
      continue
    }
    useItems.push({
      id: item.id ?? `inst-use-${idx}`,
      product,
      illustration: item.illustration,
      heading,
      text,
      linkLabel: trimOrNull(item.linkLabel) ?? `Explore ${product.name}`,
    })
  }

  const progHeading = trimOrNull(institutions.programme?.heading)
  const progAction = buildAction(institutions.programme?.linkLabel, institutions.programme?.href)
  const programme: AudienceProgramme | null = progHeading
    ? {
        eyebrow: trimOrNull(institutions.programme?.eyebrow),
        heading: progHeading,
        text: trimOrNull(institutions.programme?.text),
        actionLabel: progAction?.label ?? null,
        actionHref: progAction?.href ?? null,
      }
    : null

  const demoHeading = trimOrNull(institutions.demo?.heading)
  const demoAction = buildAction(institutions.demo?.label, institutions.demo?.href)
  const demo: InstitutionsDemo | null =
    demoHeading && demoAction
      ? {
          heading: demoHeading,
          text: trimOrNull(institutions.demo?.text),
          label: demoAction.label,
          href: demoAction.href,
        }
      : null

  return {
    products: {
      heading: trimOrNull(institutions.products?.heading) ?? 'Products for institutions',
      independence: trimOrNull(institutions.products?.independence),
      items: productItems,
    },
    uses: {
      heading: trimOrNull(institutions.uses?.heading) ?? 'How universities use SAMS',
      intro: trimOrNull(institutions.uses?.intro),
      items: useItems,
    },
    programme,
    demo,
  }
}

export async function getAgenciesContent(): Promise<AgenciesContent | null> {
  const [doc, shell] = await Promise.all([getCachedAgenciesDoc(), getSiteShell()])
  if (!doc) {
    return null
  }

  const agencies = doc.agencies ?? {}
  const rawCrm =
    shell.productsByAudience.agencies.find((item) => item.key === 'crm') ??
    shell.productsByAudience.agencies[0] ??
    null
  const crmProduct: ShellProduct | null = rawCrm
    ? { ...rawCrm, href: withTrailingSlash(rawCrm.href) }
    : null

  const stages: AgencyWorkflowStage[] = []
  for (const [idx, stage] of (agencies.workflow?.stages ?? []).entries()) {
    const name = trimOrNull(stage.name)
    const text = trimOrNull(stage.text)
    if (!name || !text) {
      continue
    }
    stages.push({
      id: stage.id ?? `stage-${idx}`,
      name,
      text,
    })
  }

  const tileItems: AgencyTileItem[] = []
  for (const [idx, item] of (agencies.tiles?.items ?? []).entries()) {
    const heading = trimOrNull(item.heading)
    const text = trimOrNull(item.text)
    if (!heading || !text || !isSceneKey(item.illustration)) {
      continue
    }
    tileItems.push({
      id: item.id ?? `tile-${idx}`,
      illustration: item.illustration,
      heading,
      text,
    })
  }

  const progHeading = trimOrNull(agencies.programme?.heading)
  const progAction = buildAction(agencies.programme?.label, agencies.programme?.href)
  const programme: AudienceProgramme | null = progHeading
    ? {
        eyebrow: trimOrNull(agencies.programme?.eyebrow),
        heading: progHeading,
        text: trimOrNull(agencies.programme?.text),
        actionLabel: progAction?.label ?? null,
        actionHref: progAction?.href ?? null,
      }
    : null

  return {
    crmProduct,
    workflow: {
      heading: trimOrNull(agencies.workflow?.heading) ?? 'From first enquiry to enrolment',
      intro: trimOrNull(agencies.workflow?.intro),
      badge: trimOrNull(agencies.workflow?.badge),
      stages,
      primary: buildAction(agencies.workflow?.primaryLabel, agencies.workflow?.primaryHref),
      secondary: buildAction(agencies.workflow?.secondaryLabel, agencies.workflow?.secondaryHref),
    },
    tiles: {
      heading: trimOrNull(agencies.tiles?.heading) ?? 'What SAMS CRM does for your team',
      items: tileItems,
      link: buildAction(agencies.tiles?.linkLabel, agencies.tiles?.href),
    },
    programme,
  }
}
