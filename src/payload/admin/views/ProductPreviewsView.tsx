import { Gutter } from '@payloadcms/ui'
import type { DocumentViewServerProps } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'
import { getViewAsContext } from '@/lib/admin/viewAsServer'
import { getHomeContent } from '@/lib/home'
import { allShellProducts } from '@/lib/previews/frame'
import { type PreviewKey, type ProductPreviewsData } from '@/lib/previews/types'
import { serializePreviews } from '@/lib/previews-data'
import { getSiteShell, type ShellProduct } from '@/lib/site-shell'
import type { ProductPreview } from '@/payload-types'

import { ProductPreviewsClient, type ProductMetaMap } from './ProductPreviewsClient'

function mergeProductIntro(
  previews: ProductPreviewsData,
  shellProducts: ShellProduct[],
): ProductPreviewsData {
  const keys: PreviewKey[] = ['pay', 'manage', 'planner', 'crm']
  const out = structuredClone(previews)
  for (const key of keys) {
    const prod = shellProducts.find((p) => p.key === key)
    const cur = out[key].homepageIntro
    if (!cur || (!cur.heading && !cur.introduction && !cur.example)) {
      out[key].homepageIntro = {
        heading: prod?.preview.heading ?? '',
        introduction: prod?.preview.text ?? '',
        example: prod?.preview.example ?? '',
      }
    }
  }
  return out
}

/**
 * Custom edit.root view for Product previews global (spec 19 AD-2, Task C2).
 */
export async function ProductPreviewsView({
  doc,
  initPageResult,
  user,
}: DocumentViewServerProps) {
  const { req } = initPageResult
  const payload = req.payload
  const { effectiveUser } = await getViewAsContext(
    payload,
    (user ?? req?.user ?? null) as AccessUser | null,
    req?.headers ?? null,
  )

  const canEdit = can(effectiveUser, 'homepage.edit')
  const canPublish = can(effectiveUser, 'homepage.publish')

  const [liveDoc, shell, home] = await Promise.all([
    payload
      .findGlobal({
        slug: 'product-previews',
        depth: 0,
        draft: false,
        overrideAccess: true,
        req,
      })
      .catch(() => null),
    getSiteShell(),
    getHomeContent(),
  ])
  const shellProducts = allShellProducts(shell.productsByAudience)

  const draftData = mergeProductIntro(
    serializePreviews((doc as unknown as ProductPreview | null) ?? null),
    shellProducts,
  )
  const liveData = mergeProductIntro(
    serializePreviews((liveDoc as unknown as ProductPreview | null) ?? null),
    shellProducts,
  )

  const liveStatus =
    (liveDoc as unknown as { _status?: string } | null)?._status === 'published' ||
    Boolean((liveDoc as unknown as { pay?: { title?: string } } | null)?.pay?.title)

  const productMeta = {} as ProductMetaMap
  for (const key of ['pay', 'manage', 'planner', 'crm'] as PreviewKey[]) {
    productMeta[key] = shellProducts.find((item) => item.key === key) ?? null
  }

  return (
    <Gutter>
      <ProductPreviewsClient
        initialDraft={draftData}
        initialLive={liveData}
        hasLive={liveStatus}
        productMeta={productMeta}
        inActionHeading={home?.inAction.heading ?? 'See SAMS in action'}
        canEdit={canEdit}
        canPublish={canPublish}
      />
    </Gutter>
  )
}
