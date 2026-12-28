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

export const HOMEPAGE_FEATURE_CACHE_TAG = 'homepage-feature'

const revalidateHomepageFeature: GlobalAfterChangeHook = ({ doc, req: { context } }) => {
  if (!context?.disableRevalidate) {
    revalidateTag(HOMEPAGE_FEATURE_CACHE_TAG, { expire: 0 })
  }
  return doc
}

const draftOnlyForEditors: GlobalBeforeChangeHook = async ({ data, req }) => {
  if (!req.user || req.context?.systemChange) return data
  const user = await loadAccessUser(req)
  if (can(user, areaKey('homepage', 'publish'))) return data
  if (data?._status === 'published') {
    throw new APIError('You can save drafts here, but not publish.', 403)
  }
  const draft = (req.query as Record<string, unknown> | undefined)?.draft
  if (draft !== true && draft !== 'true') {
    throw new APIError(
      'The homepage feature is live. Save your change as a draft; someone who can publish will put it live.',
      403,
    )
  }
  return data
}

/**
 * Homepage "What's coming up" slot fallback settings (spec 19, AD-13, P-1).
 * The slot automatically picks the next upcoming published event marked featured;
 * when none exists, it uses this fallback (event, article, or brochure).
 */
export const HomepageFeature: GlobalConfig = {
  slug: 'homepage-feature',
  label: 'Homepage feature',
  access: (() => {
    const access = areaAccess('homepage')
    return { read: access.read, readVersions: access.readVersions, update: access.update }
  })(),
  admin: {
    hidden: hiddenUnless('homepage.edit'),
    group: 'Homepage',
  },
  fields: [
    {
      name: 'fallbackKind',
      label: 'Fallback item type',
      type: 'select',
      required: true,
      defaultValue: 'brochure',
      options: [
        { label: 'Brochure', value: 'brochure' },
        { label: 'Event', value: 'event' },
        { label: 'Article', value: 'article' },
      ],
      admin: {
        description:
          'Shown on the homepage when no upcoming published event is marked featured.',
      },
    },
    {
      name: 'fallbackEvent',
      label: 'Fallback event or article',
      type: 'relationship',
      relationTo: 'events',
      filterOptions: ({ data }) => {
        const kind = (data as { fallbackKind?: string } | undefined)?.fallbackKind
        if (kind === 'article') return { type: { equals: 'article' } }
        if (kind === 'event') return { type: { equals: 'event' } }
        return true
      },
      admin: {
        condition: (data) =>
          data?.fallbackKind === 'event' || data?.fallbackKind === 'article',
      },
    },
    {
      name: 'fallbackBrochure',
      label: 'Fallback brochure',
      type: 'relationship',
      relationTo: 'brochures',
      admin: {
        condition: (data) => !data?.fallbackKind || data?.fallbackKind === 'brochure',
        description: 'Defaults to SAMS Global Business Brochure when left blank.',
      },
    },
  ],
  hooks: {
    beforeChange: [draftOnlyForEditors],
    afterChange: [revalidateHomepageFeature, auditGlobalAfterChange('Homepage feature')],
  },
  versions: {
    drafts: true,
  },
}
