import { unstable_cache } from 'next/cache'

import { productPageCacheTag } from '@/payload/hooks/revalidateProductPage'
import type { Product } from '@/payload-types'

import { getPayloadClient } from './payload'
import { serializeSeo, type SeoOverrides } from './seo'
import type { ProductAudience } from './site-shell'

export interface ProductAccent {
  main: string
  text: string
  tint: string
  line: string
  on: string
}

export interface ProductSummary {
  key: string
  slug: string
  name: string
  audience: ProductAudience
  task: string
  accent: ProductAccent
}

export interface ProductHowStep {
  id: string
  text: string
}

export interface ProductHowFlowStage {
  id: string
  name: string
  text: string
}

export interface ProductExample {
  heading: string
  text: string
}

export interface ProductDetailPoint {
  id: string
  title: string
  text: string
}

export interface ProductStartStep {
  id: string
  title: string
  text: string
}

export interface ProductPageContent {
  how: {
    heading: string
    style: 'steps' | 'flow'
    steps: ProductHowStep[]
    flow: ProductHowFlowStage[]
  }
  example: ProductExample | null
  detail: {
    heading: string
    intro: string | null
    points: ProductDetailPoint[]
  }
  start: {
    heading: string
    steps: ProductStartStep[]
  }
}

export interface ProductPageData {
  product: ProductSummary
  page: ProductPageContent
  /** Search and sharing overrides (spec 14). */
  seo: SeoOverrides
}

function trimOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function serializeProductPage(doc: Product): ProductPageData {
  const steps = (doc.how?.steps ?? [])
    .map((step, idx) => ({
      id: step.id ?? `how-step-${idx}`,
      text: step.text?.trim() ?? '',
    }))
    .filter((step) => step.text.length > 0)

  const flow = (doc.how?.flow ?? [])
    .map((stage, idx) => ({
      id: stage.id ?? `how-flow-${idx}`,
      name: stage.name?.trim() ?? '',
      text: stage.text?.trim() ?? '',
    }))
    .filter((stage) => stage.name.length > 0 && stage.text.length > 0)

  const exampleHeading = trimOrNull(doc.example?.heading)
  const exampleText = trimOrNull(doc.example?.text)
  const example =
    exampleHeading || exampleText
      ? {
          heading: exampleHeading ?? '',
          text: exampleText ?? '',
        }
      : null

  const detailPoints = (doc.detail?.points ?? [])
    .map((point, idx) => ({
      id: point.id ?? `detail-point-${idx}`,
      title: point.title?.trim() ?? '',
      text: point.text?.trim() ?? '',
    }))
    .filter((point) => point.title.length > 0 && point.text.length > 0)

  const startSteps = (doc.start?.steps ?? [])
    .map((step, idx) => ({
      id: step.id ?? `start-step-${idx}`,
      title: step.title?.trim() ?? '',
      text: step.text?.trim() ?? '',
    }))
    .filter((step) => step.title.length > 0 && step.text.length > 0)

  return {
    seo: serializeSeo(doc.seo, doc.name),
    product: {
      key: doc.key,
      slug: doc.slug,
      name: doc.name,
      audience: doc.audience,
      task: doc.task,
      accent: {
        main: doc.accent.main,
        text: doc.accent.text,
        tint: doc.accent.tint,
        line: doc.accent.line,
        on: doc.accent.on,
      },
    },
    page: {
      how: {
        heading: trimOrNull(doc.how?.heading) ?? 'How it works',
        style: doc.how?.style === 'flow' ? 'flow' : 'steps',
        steps,
        flow,
      },
      example,
      detail: {
        heading: trimOrNull(doc.detail?.heading) ?? '',
        intro: trimOrNull(doc.detail?.intro),
        points: detailPoints,
      },
      start: {
        heading: trimOrNull(doc.start?.heading) ?? 'What getting started involves',
        steps: startSteps,
      },
    },
  }
}

async function fetchProductPage(slug: string): Promise<ProductPageData | null> {
  const payload = await getPayloadClient()

  const result = await payload.find({
    collection: 'products',
    depth: 1,
    draft: false,
    limit: 1,
    where: {
      and: [
        {
          slug: {
            equals: slug,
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

  return serializeProductPage(doc)
}

export async function getProductPage(slug: string): Promise<ProductPageData | null> {
  const cached = unstable_cache(() => fetchProductPage(slug), ['product-page', 'v2', slug], {
    tags: [productPageCacheTag(slug)],
  })

  return cached()
}
