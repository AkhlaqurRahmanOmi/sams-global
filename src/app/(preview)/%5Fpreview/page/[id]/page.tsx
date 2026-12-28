import type { Metadata } from 'next'

import { requirePreviewOrNotFound } from '@/app/(preview)/_lib/guard'
import { loadPageRenderContext } from '@/lib/pages/load-render'
import { toCreatedPageContent } from '@/lib/pages/serialize'
import { buildStarterPage } from '@/lib/pages/starters'
import { getPayloadClient } from '@/lib/payload'

import { PageFrameClient } from './PageFrameClient'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Page preview — SAMS Global',
  robots: { index: false, follow: false },
}

export default async function PagePreviewRoute({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requirePreviewOrNotFound('pages.edit')
  const { id } = await params
  const payload = await getPayloadClient()

  let initial = buildStarterPage('blank', 'Page preview', 'preview')
  if (id !== 'new') {
    const doc = (await payload
      .findByID({
        collection: 'pages',
        id,
        depth: 2,
        draft: true,
        overrideAccess: true,
      })
      .catch(() => null)) as Record<string, unknown> | null

    if (doc) {
      initial = toCreatedPageContent(doc)
    }
  }

  const { brochuresBySlug, statisticsById } = await loadPageRenderContext()

  return (
    <PageFrameClient
      initial={initial}
      brochuresBySlug={brochuresBySlug}
      statisticsById={statisticsById}
    />
  )
}
