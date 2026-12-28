import { unstable_cache } from 'next/cache'

import { PRODUCT_PREVIEWS_CACHE_TAG } from '@/payload/globals/ProductPreviews'
import type { ProductPreview } from '@/payload-types'

import { getPayloadClient } from './payload'
import { PREVIEW_SEED } from './previews/seed'
import type { PreviewFigure, ProductPreviewsData } from './previews/types'

/** Published homepage previews (spec 15). Sample data only, never Website statistics (FR-ST-9). */

const str = (value: string | null | undefined): string => value?.trim() ?? ''

const figures = (rows: Array<{ value?: string | null; label?: string | null }> | null | undefined): PreviewFigure[] =>
  (rows ?? [])
    .map((f) => ({ value: str(f.value), label: str(f.label) }))
    .filter((f) => f.value && f.label)

function serializeIntro(raw: unknown) {
  if (!raw || typeof raw !== 'object') return undefined
  const r = raw as { heading?: string | null; introduction?: string | null; example?: string | null }
  const heading = str(r.heading)
  const introduction = str(r.introduction)
  const example = str(r.example)
  if (!heading && !introduction && !example) return undefined
  return { heading, introduction, example }
}

/** Stored global → view data. `InAction` points each link at the live product page. */
export function serializePreviews(doc: ProductPreview | null | undefined): ProductPreviewsData {
  // Before the first publish the global is empty: show the prototype content, as the migration seeds it.
  if (!doc?.pay?.title) {
    return PREVIEW_SEED
  }

  return {
    pay: {
      homepageIntro: serializeIntro((doc.pay as unknown as Record<string, unknown>)?.homepageIntro),
      title: str(doc.pay.title),
      text: str(doc.pay.text),
      linkLabel: str(doc.pay.linkLabel),
      href: PREVIEW_SEED.pay.href,
      claims: (doc.pay.claims ?? []).map((c) => ({
        claimId: str(c.claimId),
        studentRef: str(c.studentRef),
        amount: str(c.amount),
        status: str(c.status),
      })),
    },
    manage: {
      homepageIntro: serializeIntro((doc.manage as unknown as Record<string, unknown>)?.homepageIntro),
      title: str(doc.manage?.title),
      text: str(doc.manage?.text),
      linkLabel: str(doc.manage?.linkLabel),
      href: PREVIEW_SEED.manage.href,
      figures: figures(doc.manage?.figures),
      agencies: (doc.manage?.agencies ?? []).map((a) => ({
        name: str(a.name),
        region: str(a.region),
        contract: str(a.contract),
        review: str(a.review),
      })),
    },
    planner: {
      homepageIntro: serializeIntro((doc.planner as unknown as Record<string, unknown>)?.homepageIntro),
      title: str(doc.planner?.title),
      text: str(doc.planner?.text),
      linkLabel: str(doc.planner?.linkLabel),
      href: PREVIEW_SEED.planner.href,
      figures: figures(doc.planner?.figures),
      trip: {
        name: str(doc.planner?.trip?.name),
        dates: str(doc.planner?.trip?.dates),
        approval: str(doc.planner?.trip?.approval),
      },
      activities: (doc.planner?.activities ?? []).map((a) => ({
        date: str(a.date),
        activity: str(a.activity),
        type: str(a.type),
        cost: str(a.cost),
      })),
    },
    crm: {
      homepageIntro: serializeIntro((doc.crm as unknown as Record<string, unknown>)?.homepageIntro),
      title: str(doc.crm?.title),
      text: str(doc.crm?.text),
      linkLabel: str(doc.crm?.linkLabel),
      href: PREVIEW_SEED.crm.href,
      figures: figures(doc.crm?.figures),
      students: (doc.crm?.students ?? []).map((s) => ({
        name: str(s.name),
        course: str(s.course),
        stage: str(s.stage),
      })),
    },
  }
}

async function fetchProductPreviews(): Promise<ProductPreviewsData> {
  const payload = await getPayloadClient()
  const doc = await payload.findGlobal({ slug: 'product-previews', depth: 0, draft: false })
  return serializePreviews(doc)
}

export const getProductPreviews = unstable_cache(fetchProductPreviews, ['product-previews', 'v1'], {
  tags: [PRODUCT_PREVIEWS_CACHE_TAG],
})
