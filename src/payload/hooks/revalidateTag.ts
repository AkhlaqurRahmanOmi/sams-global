import { revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

export const ORGANISATIONS_CACHE_TAG = 'organisations'
export const TESTIMONIALS_CACHE_TAG = 'testimonials'
export const EVENTS_CACHE_TAG = 'events'
export const BROCHURES_CACHE_TAG = 'brochures'
export const STATISTICS_CACHE_TAG = 'statistics'

function createTagRevalidationHooks(tag: string): {
  afterChange: CollectionAfterChangeHook
  afterDelete: CollectionAfterDeleteHook
} {
  return {
    afterChange: ({ doc, req: { context } }) => {
      if (!context?.disableRevalidate) {
        revalidateTag(tag, { expire: 0 })
      }
      return doc
    },
    afterDelete: ({ doc, req: { context } }) => {
      if (!context?.disableRevalidate) {
        revalidateTag(tag, { expire: 0 })
      }
      return doc
    },
  }
}

export const {
  afterChange: revalidateOrganisationsAfterChange,
  afterDelete: revalidateOrganisationsAfterDelete,
} = createTagRevalidationHooks(ORGANISATIONS_CACHE_TAG)

export const {
  afterChange: revalidateTestimonialsAfterChange,
  afterDelete: revalidateTestimonialsAfterDelete,
} = createTagRevalidationHooks(TESTIMONIALS_CACHE_TAG)

export const {
  afterChange: revalidateEventsAfterChange,
  afterDelete: revalidateEventsAfterDelete,
} = createTagRevalidationHooks(EVENTS_CACHE_TAG)

export const {
  afterChange: revalidateBrochuresAfterChange,
  afterDelete: revalidateBrochuresAfterDelete,
} = createTagRevalidationHooks(BROCHURES_CACHE_TAG)

export const {
  afterChange: revalidateStatisticsAfterChange,
  afterDelete: revalidateStatisticsAfterDelete,
} = createTagRevalidationHooks(STATISTICS_CACHE_TAG)

export const PREVIEW_CARDS_CACHE_TAG = 'preview-cards'

export const {
  afterChange: revalidatePreviewCardsAfterChange,
  afterDelete: revalidatePreviewCardsAfterDelete,
} = createTagRevalidationHooks(PREVIEW_CARDS_CACHE_TAG)
