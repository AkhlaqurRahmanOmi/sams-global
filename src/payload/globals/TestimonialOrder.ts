import { revalidateTag } from 'next/cache'
import {
  APIError,
  type GlobalAfterChangeHook,
  type GlobalBeforeChangeHook,
  type GlobalConfig,
} from 'payload'

import { can } from '@/lib/access/can'
import { areaKey } from '@/lib/access/permissions'

import { areaAccess, hiddenUnless, loadAccessUser } from '../access/guards'
import { auditGlobalAfterChange } from '../hooks/audit'
import { TESTIMONIALS_CACHE_TAG } from '../hooks/revalidateTag'

const publishOrDraftOnly: GlobalBeforeChangeHook = async ({ data, req }) => {
  if (!req.user || req.context?.systemChange) return data
  const user = await loadAccessUser(req)
  if (can(user, areaKey('pages', 'publish'))) return data
  if (data?._status === 'published') {
    throw new APIError('You can save a draft testimonial order, but publishing requires Pages publish rights.', 403)
  }
  const draft = (req.query as Record<string, unknown> | undefined)?.draft
  if (draft !== true && draft !== 'true') {
    throw new APIError(
      'Testimonial order is live. Save your change as a draft; someone who can publish will put it live.',
      403,
    )
  }
  return data
}

const revalidatePublishedOrder: GlobalAfterChangeHook = ({ doc, req: { context } }) => {
  if (!context?.disableRevalidate && doc?._status === 'published') {
    revalidateTag(TESTIMONIALS_CACHE_TAG, { expire: 0 })
  }
  return doc
}

/**
 * Draft-capable site order for written testimonials (spec 19 AD-7, FR-TS-2, Task B8).
 * Public reads (`fetchPublishedQuotes`) use the published version only.
 */
export const TestimonialOrder: GlobalConfig = {
  slug: 'testimonial-order',
  label: 'Testimonial order',
  access: (() => {
    const access = areaAccess('pages')
    return { read: access.read, readVersions: access.readVersions, update: access.update }
  })(),
  admin: {
    hidden: hiddenUnless('pages.edit'),
    group: 'Pages',
  },
  fields: [
    {
      name: 'order',
      label: 'Site display order',
      type: 'relationship',
      relationTo: 'testimonials',
      hasMany: true,
    },
  ],
  hooks: {
    beforeChange: [publishOrDraftOnly],
    afterChange: [revalidatePublishedOrder, auditGlobalAfterChange('Testimonial order')],
  },
  versions: {
    drafts: true,
  },
}
