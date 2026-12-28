import { revalidateTag } from 'next/cache'
import {
  APIError,
  type ArrayField,
  type Field,
  type GlobalAfterChangeHook,
  type GlobalBeforeChangeHook,
  type GlobalConfig,
} from 'payload'

import { can } from '@/lib/access/can'
import { areaKey } from '@/lib/access/permissions'
import { PREVIEW_MAX_FIGURES, PREVIEW_MAX_ROWS } from '@/lib/previews/types'

import { areaAccess, hiddenUnless, loadAccessUser } from '../access/guards'

/** Homepage product previews (spec 15, #27, FR-ST-9): sample data, never Website statistics. */
export const PRODUCT_PREVIEWS_CACHE_TAG = 'product-previews'

export const revalidatePreviews: GlobalAfterChangeHook = ({ doc, req: { context } }) => {
  if (!context?.disableRevalidate) {
    revalidateTag(PRODUCT_PREVIEWS_CACHE_TAG, { expire: 0 })
  }
  return doc
}

/** Edit-only users may save drafts but not change the live version (FR-AC-2; mirrors `publishGuardHook`). */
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
      'The previews are live. Save your change as a draft; someone who can publish will put it live.',
      403,
    )
  }
  return data
}

const text = (name: string, label: string, required = true, description?: string): Field => ({
  name,
  label,
  type: 'text',
  required,
  ...(description ? { admin: { description } } : {}),
})

const common: Field[] = [
  {
    name: 'homepageIntro',
    label: 'Homepage introduction',
    type: 'group',
    fields: [
      text('heading', 'Heading', false),
      { name: 'introduction', label: 'Introduction', type: 'textarea', required: false },
      { name: 'example', label: 'In practice example', type: 'textarea', required: false },
    ],
  },
  text('title', 'Panel title'),
  { name: 'text', label: 'Panel text', type: 'textarea', required: true },
  text('linkLabel', 'Link label', true, 'The link always goes to the product page.'),
]

const figures = (description: string): ArrayField => ({
  name: 'figures',
  label: 'Figures',
  type: 'array',
  maxRows: PREVIEW_MAX_FIGURES,
  labels: { singular: 'Figure', plural: 'Figures' },
  admin: { description },
  fields: [
    {
      type: 'row',
      fields: [text('value', 'Value'), text('label', 'Label')],
    },
  ],
})

const rows = (
  name: string,
  label: string,
  singular: string,
  description: string,
  fields: Field[],
): ArrayField => ({
  name,
  label,
  type: 'array',
  maxRows: PREVIEW_MAX_ROWS,
  labels: { singular, plural: label },
  admin: { description },
  fields: [{ type: 'row', fields }],
})

export const ProductPreviews: GlobalConfig = {
  slug: 'product-previews',
  label: 'Product previews',
  access: (() => {
    const access = areaAccess('homepage')
    return { read: access.read, readVersions: access.readVersions, update: access.update }
  })(),
  admin: {
    hidden: hiddenUnless('homepage.edit'),
    group: 'Homepage',
    description:
      'The "See SAMS in action" panels on the homepage. Sample data only: every panel is labelled "Sample data" and none of it comes from Website statistics.',
    components: {
      views: {
        edit: {
          root: {
            Component: '/payload/admin/views/ProductPreviewsView#ProductPreviewsView',
          },
        },
      },
    },
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          name: 'pay',
          label: 'SAMS Pay',
          fields: [
            ...common,
            rows(
              'claims',
              'Example claims',
              'Claim',
              'Every claim here is shown in the panel, in this order (the panel has room for 5). Type each claim’s status. The summary counts them: Claims checked is the total, then one figure per status. In the animation, positive statuses such as Matched turn green one by one and the rest appear when the check completes.',
              [
                text('claimId', 'Claim ID'),
                text('studentRef', 'Student ref'),
                text('amount', 'Amount (£)'),
                text('status', 'Status'),
              ],
            ),
          ],
        },
        {
          name: 'manage',
          label: 'SAMS Manage',
          fields: [
            ...common,
            figures('Up to 3 figures, typed as shown.'),
            rows(
              'agencies',
              'Example agencies',
              'Agency',
              'The panel shows up to 5 agencies. Use sample names, not real partners.',
              [
                text('name', 'Agency'),
                text('region', 'Region'),
                text('contract', 'Contract'),
                text('review', 'Review'),
              ],
            ),
          ],
        },
        {
          name: 'planner',
          label: 'SAMS Planner',
          fields: [
            ...common,
            figures('Up to 3 figures. The estimated cost figure is not calculated automatically.'),
            {
              name: 'trip',
              label: 'Trip',
              type: 'group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    text('name', 'Trip name'),
                    text('dates', 'Dates'),
                    text('approval', 'Approval status'),
                  ],
                },
              ],
            },
            rows(
              'activities',
              'Planned activity',
              'Activity',
              'Up to 5 lines. The estimated cost figure above is not calculated automatically.',
              [
                text('date', 'Date'),
                text('activity', 'Activity'),
                text('type', 'Type'),
                text('cost', 'Cost'),
              ],
            ),
          ],
        },
        {
          name: 'crm',
          label: 'SAMS CRM',
          fields: [
            ...common,
            figures('Up to 3 figures, typed as shown.'),
            rows(
              'students',
              'Example student records',
              'Student',
              'The panel shows up to 5 records. Use first names and an initial only.',
              [text('name', 'Student'), text('course', 'Course and university'), text('stage', 'Stage')],
            ),
          ],
        },
      ],
    },
  ],
  hooks: {
    beforeChange: [draftOnlyForEditors],
    afterChange: [revalidatePreviews],
  },
  versions: {
    drafts: true,
  },
}
