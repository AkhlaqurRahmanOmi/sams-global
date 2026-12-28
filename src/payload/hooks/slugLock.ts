import { APIError, type CollectionBeforeChangeHook, type CollectionSlug } from 'payload'

/**
 * Refuses slug changes once a document has ever been published (FR-EV-1, FR-BR-1).
 */
export function createPublishedSlugLockHook(
  collection: CollectionSlug,
  label: string,
): CollectionBeforeChangeHook {
  return async ({ data, operation, originalDoc, req }) => {
    if (operation !== 'update' || !originalDoc?.id) {
      return data
    }

    const nextSlug = typeof data?.slug === 'string' ? data.slug : originalDoc.slug
    if (!nextSlug || nextSlug === originalDoc.slug) {
      return data
    }

    const message = `The slug cannot be changed once ${label} has been published.`

    if (originalDoc._status === 'published') {
      throw new APIError(message, 400)
    }

    const publishedVersions = await req.payload.findVersions({
      collection,
      depth: 0,
      limit: 1,
      overrideAccess: true,
      req,
      where: {
        and: [
          {
            parent: {
              equals: originalDoc.id,
            },
          },
          {
            'version._status': {
              equals: 'published',
            },
          },
        ],
      },
    })

    if (publishedVersions.totalDocs > 0) {
      throw new APIError(message, 400)
    }

    return data
  }
}
