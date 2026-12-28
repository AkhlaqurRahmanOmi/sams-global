import { revalidateTag } from 'next/cache'
import {
  APIError,
  type Field,
  type GlobalAfterChangeHook,
  type GlobalBeforeChangeHook,
  type GlobalConfig,
} from 'payload'

import { can } from '@/lib/access/can'
import { areaKey } from '@/lib/access/permissions'

import { areaAccess, hiddenUnless, loadAccessUser } from '../access/guards'
import { hrefField } from '../fields/href'

/**
 * SAMS CRM pricing (spec 18, CP-8): plans, comparison table, FAQs and the trial/login links.
 * One record so sales can change prices without a code change. Edited in the Pages area.
 */
export const CRM_PRICING_CACHE_TAG = 'crm-pricing'

const revalidateCrmPricing: GlobalAfterChangeHook = ({ doc, req: { context } }) => {
  if (!context?.disableRevalidate) {
    revalidateTag(CRM_PRICING_CACHE_TAG, { expire: 0 })
  }
  return doc
}

/** Edit-only users may save drafts but not change the live version (FR-AC-2; mirrors `publishGuardHook`). */
const draftOnlyForEditors: GlobalBeforeChangeHook = async ({ data, req }) => {
  if (!req.user || req.context?.systemChange) return data
  const user = await loadAccessUser(req)
  if (can(user, areaKey('pages', 'publish'))) return data
  if (data?._status === 'published') {
    throw new APIError('You can save drafts here, but not publish.', 403)
  }
  const draft = (req.query as Record<string, unknown> | undefined)?.draft
  if (draft !== true && draft !== 'true') {
    throw new APIError(
      'The pricing is live. Save your change as a draft; someone who can publish will put it live.',
      403,
    )
  }
  return data
}

const PLAN_KEY_RE = /^[a-z][a-z0-9-]*$/

function validatePrice(value: unknown): true | string {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return 'Enter a price of 0 or more.'
  }
  return Math.round(value * 100) === value * 100 ? true : 'Use at most 2 decimal places.'
}

const points = (name: string, label: string, description: string): Field => ({
  name,
  label,
  type: 'array',
  labels: { singular: 'Point', plural: 'Points' },
  admin: { description },
  fields: [{ name: 'text', label: 'Text', type: 'text', required: true }],
})

export const CrmPricing: GlobalConfig = {
  slug: 'crm-pricing',
  label: 'SAMS CRM pricing',
  access: (() => {
    const access = areaAccess('pages')
    return { read: access.read, readVersions: access.readVersions, update: access.update }
  })(),
  admin: {
    hidden: hiddenUnless('pages.edit'),
    group: 'Pages',
    description:
      'Prices, plans, the comparison table and FAQs on the SAMS CRM pricing and free-trial pages. Changes stay a draft until you publish.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'currency',
                  label: 'Currency symbol',
                  type: 'text',
                  required: true,
                  defaultValue: '£',
                  maxLength: 3,
                },
                {
                  name: 'billingLine',
                  label: 'Billing line',
                  type: 'text',
                  required: true,
                  admin: { description: 'Shown above the plans, e.g. "Prices per user, per month, billed annually."' },
                },
              ],
            },
            {
              name: 'heroIntro',
              label: 'Hero intro',
              type: 'textarea',
              required: true,
              admin: {
                description:
                  'Type {from} where the lowest plan price should appear; it updates when a price changes.',
              },
            },
            {
              type: 'row',
              fields: [
                hrefField({
                  name: 'trialUrl',
                  label: 'Free-trial page link',
                  required: true,
                  admin: { description: 'Usually /products/sams-crm/free-trial/.' },
                }),
                hrefField({
                  name: 'loginUrl',
                  label: 'SAMS CRM login link',
                  required: true,
                  httpsOnly: true,
                }),
              ],
            },
          ],
        },
        {
          label: 'Plans',
          fields: [
            {
              name: 'plans',
              label: 'Plans',
              type: 'array',
              required: true,
              minRows: 1,
              maxRows: 4,
              labels: { singular: 'Plan', plural: 'Plans' },
              admin: { initCollapsed: true },
              validate: (value: unknown) => {
                if (!Array.isArray(value)) return true
                const keys = value.map((p) => (p as { key?: string }).key)
                return new Set(keys).size === keys.length ? true : 'Each plan needs a different key.'
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'key',
                      label: 'Key',
                      type: 'text',
                      required: true,
                      admin: { description: 'Lower case, e.g. micro. The comparison table uses it.' },
                      validate: (value: unknown) =>
                        typeof value === 'string' && PLAN_KEY_RE.test(value)
                          ? true
                          : 'Use lower-case letters, numbers and hyphens.',
                    },
                    { name: 'name', label: 'Name', type: 'text', required: true },
                    {
                      name: 'price',
                      label: 'Price per user a month',
                      type: 'number',
                      required: true,
                      min: 0,
                      admin: { step: 0.01 },
                      validate: validatePrice,
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'minUsers',
                      label: 'Minimum users',
                      type: 'number',
                      required: true,
                      min: 1,
                      defaultValue: 1,
                    },
                    {
                      name: 'emailsPerUser',
                      label: 'Emails per user',
                      type: 'number',
                      min: 0,
                    },
                    {
                      name: 'featured',
                      label: 'Featured plan',
                      type: 'checkbox',
                      admin: { description: 'Badge, bold border and the estimator default.' },
                    },
                  ],
                },
                {
                  name: 'badge',
                  label: 'Badge text',
                  type: 'text',
                  admin: { condition: (_, sibling) => Boolean(sibling?.featured) },
                },
                { name: 'fit', label: 'Who it is for', type: 'textarea', required: true },
                points('points', 'Plan points', 'The ticked list on the plan card.'),
              ],
            },
            {
              name: 'customCard',
              label: '"Need more?" card',
              type: 'group',
              fields: [
                { name: 'heading', label: 'Heading', type: 'text', required: true },
                { name: 'text', label: 'Text', type: 'textarea', required: true },
                { name: 'priceLabel', label: 'Price label', type: 'text', required: true },
                points('points', 'Points', 'The ticked list on the card.'),
                { name: 'buttonLabel', label: 'Button label', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Comparison',
          fields: [
            {
              name: 'groups',
              label: 'Feature groups',
              type: 'array',
              labels: { singular: 'Group', plural: 'Groups' },
              admin: { initCollapsed: true },
              fields: [
                { name: 'name', label: 'Group name', type: 'text', required: true },
                {
                  name: 'rows',
                  label: 'Features',
                  type: 'array',
                  labels: { singular: 'Feature', plural: 'Features' },
                  admin: { initCollapsed: true },
                  fields: [
                    { name: 'feature', label: 'Feature', type: 'text', required: true },
                    {
                      name: 'cells',
                      label: 'Per plan',
                      type: 'array',
                      labels: { singular: 'Plan', plural: 'Plans' },
                      admin: {
                        description:
                          'One line per plan key. Fill "Value" to show text (e.g. 500) instead of a tick. A plan with no line shows a dash.',
                      },
                      fields: [
                        {
                          type: 'row',
                          fields: [
                            { name: 'plan', label: 'Plan key', type: 'text', required: true },
                            { name: 'included', label: 'Included', type: 'checkbox' },
                            { name: 'value', label: 'Value', type: 'text' },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'FAQs',
          fields: [
            {
              name: 'faqs',
              label: 'Questions about pricing',
              type: 'array',
              labels: { singular: 'Question', plural: 'Questions' },
              admin: { initCollapsed: true },
              fields: [
                { name: 'question', label: 'Question', type: 'text', required: true },
                { name: 'answer', label: 'Answer', type: 'textarea', required: true },
              ],
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    beforeChange: [draftOnlyForEditors],
    afterChange: [revalidateCrmPricing],
  },
  versions: {
    drafts: true,
  },
}
