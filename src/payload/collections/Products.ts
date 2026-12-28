import type { CollectionConfig } from 'payload'

import { areaAccess, hiddenUnless, publishGuardHook } from '../access/guards'
import { auditContentAfterChange, auditContentAfterDelete } from '../hooks/audit'

import { hexColourField } from '../fields/hexColour'
import { productPageFields } from '../fields/productPage'
import { seoTab } from '../fields/seo'
import {
  revalidateProductPageAfterChange,
  revalidateProductPageAfterDelete,
} from '../hooks/revalidateProductPage'
import {
  revalidateSiteShellAfterChange,
  revalidateSiteShellAfterDelete,
} from '../hooks/revalidateSiteShell'

export const Products: CollectionConfig = {
  slug: 'products',
  access: areaAccess('pages'),
  admin: {
    hidden: hiddenUnless('pages.edit'),
    defaultColumns: ['name', 'audience', 'navOrder', '_status'],
    group: 'Pages',
    useAsTitle: 'name',
  },
  defaultSort: 'navOrder',
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Product',
          fields: [
            {
              name: 'key',
              type: 'text',
              index: true,
              required: true,
              unique: true,
            },
            {
              name: 'slug',
              type: 'text',
              index: true,
              required: true,
              unique: true,
            },
            {
              name: 'name',
              type: 'text',
              required: true,
            },
            {
              name: 'audience',
              type: 'select',
              options: [
                { label: 'Institutions', value: 'institutions' },
                { label: 'Agencies', value: 'agencies' },
              ],
              required: true,
            },
            {
              name: 'task',
              type: 'text',
              required: true,
            },
            {
              name: 'accent',
              type: 'group',
              fields: [
                hexColourField({ name: 'main', label: 'Main', required: true }),
                hexColourField({ name: 'text', label: 'Text on white', required: true }),
                hexColourField({ name: 'tint', label: 'Tint', required: true }),
                hexColourField({ name: 'line', label: 'Line', required: true }),
                hexColourField({ name: 'on', label: 'Text on main', required: true }),
              ],
            },
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'navOrder',
              type: 'number',
              admin: { description: 'Order in the header product menu.' },
              defaultValue: 0,
              required: true,
            },
            {
              name: 'footerOrder',
              type: 'number',
              admin: {
                description: 'Order in the footer product column. Empty: uses the header order.',
              },
            },
          ],
        },
        {
          label: 'Page',
          fields: productPageFields,
        },
        seoTab,
      ],
    },
  ],
  hooks: {
    beforeChange: [publishGuardHook(() => 'pages')],
    afterChange: [
      revalidateSiteShellAfterChange,
      revalidateProductPageAfterChange,
      auditContentAfterChange,
    ],
    afterDelete: [
      revalidateSiteShellAfterDelete,
      revalidateProductPageAfterDelete,
      auditContentAfterDelete,
    ],
  },
  versions: {
    drafts: true,
  },
}
