import type { GlobalConfig } from 'payload'

import { hasPermission, hiddenUnless } from '../access/guards'

import { hrefField } from '../fields/href'
import { revalidateSiteShellGlobalAfterChange } from '../hooks/revalidateSiteShell'

const audienceOptions = [
  { label: 'None', value: 'none' },
  { label: 'Institutions', value: 'institutions' },
  { label: 'Agencies', value: 'agencies' },
]

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Navigation',
  access: {
    read: () => true,
    update: hasPermission('settings.manage'),
  },
  admin: {
    hidden: hiddenUnless('settings.manage'),
    group: 'Settings',
  },
  fields: [
    {
      name: 'main',
      type: 'array',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
        },
        hrefField({
          name: 'href',
          required: true,
        }),
        {
          name: 'productMenu',
          type: 'select',
          defaultValue: 'none',
          options: audienceOptions,
          required: true,
        },
        {
          name: 'menuHeading',
          type: 'text',
          admin: {
            condition: (_, siblingData) =>
              siblingData?.productMenu && siblingData.productMenu !== 'none',
          },
        },
      ],
    },
    {
      name: 'footerColumns',
      type: 'array',
      fields: [
        {
          name: 'heading',
          type: 'text',
          required: true,
        },
        hrefField({
          name: 'headingHref',
          required: false,
        }),
        {
          name: 'productAudience',
          type: 'select',
          defaultValue: 'none',
          options: audienceOptions,
          required: true,
        },
        {
          name: 'links',
          type: 'array',
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
            },
            hrefField({
              name: 'href',
              required: true,
            }),
          ],
        },
      ],
    },
    {
      name: 'legal',
      type: 'array',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
        },
        hrefField({
          name: 'href',
          required: true,
          trailingSlash: true,
        }),
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateSiteShellGlobalAfterChange],
  },
}
