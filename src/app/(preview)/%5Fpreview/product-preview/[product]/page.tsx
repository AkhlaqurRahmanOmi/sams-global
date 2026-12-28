import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { requirePreviewOrNotFound } from '@/app/(preview)/_lib/guard'
import { getHomeContent } from '@/lib/home'
import { getPayloadClient } from '@/lib/payload'
import { allShellProducts, type ProductPreviewFramePayload } from '@/lib/previews/frame'
import { PREVIEW_KEYS, type PreviewKey } from '@/lib/previews/types'
import { serializePreviews } from '@/lib/previews-data'
import { getSiteShell } from '@/lib/site-shell'
import type { ProductPreview } from '@/payload-types'

import { ProductPreviewFrameClient } from './ProductPreviewFrameClient'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Product preview — SAMS Global',
  robots: { index: false, follow: false },
}

export default async function ProductPreviewPage({
  params,
}: {
  params: Promise<{ product: string }>
}) {
  await requirePreviewOrNotFound('homepage.edit')

  const { product: rawKey } = await params
  if (!(PREVIEW_KEYS as readonly string[]).includes(rawKey)) {
    notFound()
  }
  const key = rawKey as PreviewKey

  const payload = await getPayloadClient()
  const [draftDoc, shell, home] = await Promise.all([
    payload
      .findGlobal({ slug: 'product-previews', depth: 0, draft: true, overrideAccess: true })
      .catch(() => null),
    getSiteShell(),
    getHomeContent(),
  ])

  const initial: ProductPreviewFramePayload = {
    key,
    heading: home?.inAction.heading ?? 'See SAMS in action',
    product: allShellProducts(shell.productsByAudience).find((p) => p.key === key) ?? null,
    previews: serializePreviews((draftDoc as unknown as ProductPreview | null) ?? null),
  }

  return <ProductPreviewFrameClient initial={initial} />
}
