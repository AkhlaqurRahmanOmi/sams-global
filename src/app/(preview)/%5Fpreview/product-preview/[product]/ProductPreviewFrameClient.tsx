'use client' // Spec 19 C2: re-renders the public "See SAMS in action" panel as the editor types.

import { InAction } from '@/components/organisms/InAction'
import { usePreviewBridge } from '@/lib/previews/bridge'
import type { ProductPreviewFramePayload } from '@/lib/previews/frame'

/** Renders the homepage `InAction` organism for one product: the public render path (FR-PB-13). */
export function ProductPreviewFrameClient({ initial }: { initial: ProductPreviewFramePayload }) {
  const live = usePreviewBridge('product-preview', initial)

  return (
    <main className="c-pv-frame c-pv-frame--white">
      <InAction
        heading={live.heading}
        previews={live.previews}
        products={live.product ? [live.product] : []}
        selectedKey={live.key}
      />
    </main>
  )
}
