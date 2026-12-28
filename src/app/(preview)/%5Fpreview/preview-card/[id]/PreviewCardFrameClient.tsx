'use client' // Spec 19 C1: re-renders the public component as the editor types.

import { PreviewCards } from '@/components/organisms/PreviewCards'
import type { PublicPreviewCard } from '@/lib/preview-cards-data'
import { usePreviewBridge } from '@/lib/previews/bridge'

export function PreviewCardFrameClient({ initial }: { initial: PublicPreviewCard }) {
  const card = usePreviewBridge('preview-card', initial)
  return (
    <main className="c-pv-frame c-pv-frame--white">
      <PreviewCards cards={[card]} />
    </main>
  )
}
