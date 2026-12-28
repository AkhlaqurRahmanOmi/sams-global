import type { MetadataRoute } from 'next'

import { getServerSideURL } from '@/lib/getURL'
import { buildRobots } from '@/lib/robots'
import { isIndexable } from '@/lib/seo'

// Read at request time so the deploy's SITE_INDEXABLE flag applies, not the build's.
export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  return buildRobots(getServerSideURL(), isIndexable())
}
