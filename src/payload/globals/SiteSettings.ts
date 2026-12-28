import type { GlobalConfig } from 'payload'

import { hasPermission, hiddenUnless } from '../access/guards'

import { hrefField } from '../fields/href'
import { revalidateSiteShellGlobalAfterChange } from '../hooks/revalidateSiteShell'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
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
      name: 'companyName',
      type: 'text',
      required: true,
    },
    {
      name: 'addressLines',
      type: 'array',
      minRows: 1,
      required: true,
      fields: [
        {
          name: 'line',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'registration',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      type: 'email',
      required: true,
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
    },
    hrefField({
      name: 'phoneHref',
      label: 'Phone link (tel:)',
      required: true,
      telOnly: true,
    }),
    {
      name: 'social',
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
          httpsOnly: true,
        }),
      ],
    },
    hrefField({
      name: 'demoHref',
      label: 'Demo CTA href',
      required: true,
    }),
    {
      type: 'collapsible',
      label: 'Search and sharing defaults',
      fields: [
        {
          name: 'defaultDescription',
          type: 'textarea',
          maxLength: 200,
          admin: {
            description: 'Used when a page has no description of its own. About 150 characters.',
          },
        },
        {
          name: 'defaultShareImage',
          type: 'upload',
          relationTo: 'media',
          filterOptions: {
            mimeType: { contains: 'image' },
          },
          admin: {
            description: 'Shown in link previews when a page has no image. 1200 × 630.',
          },
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateSiteShellGlobalAfterChange],
  },
}
