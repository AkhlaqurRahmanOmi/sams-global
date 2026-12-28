import type { Metadata } from 'next'

import { buildMetadata, type MetadataInput, type SeoImage } from './seo'
import { getSiteShell } from './site-shell'

/** `buildMetadata` with the site-wide defaults from Site settings (cached shell). */
export async function pageMetadata(input: Omit<MetadataInput, 'defaults'>): Promise<Metadata> {
  const { settings } = await getSiteShell()
  return buildMetadata({ ...input, defaults: settings.seoDefaults ?? null })
}

/** A serialized page image (`{ src, width, height, alt }`) → share image. */
export function toSeoImage(
  image: { src: string; width: number; height: number; alt: string } | null | undefined,
): SeoImage | null {
  return image ? { url: image.src, width: image.width, height: image.height, alt: image.alt } : null
}
