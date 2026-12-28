import type { MetadataRoute } from 'next'

import { getServerSideURL } from '@/lib/getURL'
import { getSitemapRecords, toSitemap } from '@/lib/sitemap-data'

// Read at request time: the build has no database, and drafts must never be listed.
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return toSitemap(getServerSideURL(), await getSitemapRecords())
}
