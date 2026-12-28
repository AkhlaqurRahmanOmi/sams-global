'use client'

import {
  PageRenderer,
  type ResolvedBrochureInfo,
  type ResolvedStatInfo,
} from '@/components/organisms/PageRenderer'
import type { CreatedPageContent } from '@/lib/pages/types'
import { usePreviewBridge } from '@/lib/previews/bridge'

export function PageFrameClient({
  initial,
  brochuresBySlug,
  statisticsById,
}: {
  initial: CreatedPageContent
  brochuresBySlug: Readonly<Record<string, ResolvedBrochureInfo>>
  statisticsById: Readonly<Record<string, ResolvedStatInfo>>
}) {
  const page = usePreviewBridge('page', initial)
  return (
    <PageRenderer
      page={page}
      brochuresBySlug={brochuresBySlug}
      statisticsById={statisticsById}
    />
  )
}
