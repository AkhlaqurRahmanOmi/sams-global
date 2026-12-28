import type { ShellProduct } from '@/lib/site-shell'

import type { PreviewKey, ProductPreviewsData } from './types'

/** Data the admin Product previews editor posts to `/_preview/product-preview/[product]` (spec 19 C2). */
export type ProductPreviewFramePayload = {
  key: PreviewKey
  /** Homepage "See SAMS in action" heading. */
  heading: string
  product: ShellProduct | null
  previews: ProductPreviewsData
}

/** Every product the shell knows, institutions first (same order as the homepage). */
export function allShellProducts(byAudience: Record<string, ShellProduct[]>): ShellProduct[] {
  return Object.values(byAudience).flat()
}
