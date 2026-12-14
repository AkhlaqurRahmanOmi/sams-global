import type { GlobalConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { hrefField } from '../fields/href'
import { revalidateSiteShellGlobalAfterChange } from '../hooks/revalidateSiteShell'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  access: {
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: 'Site',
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
  ],
  hooks: {
    afterChange: [revalidateSiteShellGlobalAfterChange],
  },
}
