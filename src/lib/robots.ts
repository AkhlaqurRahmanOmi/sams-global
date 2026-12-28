import type { MetadataRoute } from 'next'

/** Spec 14: indexing is off unless the production deploy sets SITE_INDEXABLE=true. */
export function buildRobots(origin: string, indexable: boolean): MetadataRoute.Robots {
  if (!indexable) {
    return { rules: { userAgent: '*', disallow: '/' } }
  }

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/', '/_preview/'],
    },
    sitemap: `${origin.replace(/\/+$/, '')}/sitemap.xml`,
  }
}
