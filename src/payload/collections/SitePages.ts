import type { CollectionConfig } from 'payload'

import { authenticated } from '../access/authenticated'
import { authenticatedOrPublished } from '../access/authenticatedOrPublished'
import { agenciesContentTab } from '../fields/agenciesContent'
import { contactContentTab } from '../fields/contactContent'
import { heroField, SITE_PAGE_KEY_OPTIONS } from '../fields/hero'
import { homeContentTab } from '../fields/homeContent'
import { institutionsContentTab } from '../fields/institutionsContent'
import { revalidatePageAfterChange } from '../hooks/revalidatePage'

export const SitePages: CollectionConfig = {
  slug: 'site-pages',
  access: {
    create: authenticated,
    delete: () => false,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    defaultColumns: ['name', 'key', 'route', '_status'],
    group: 'Pages',
    useAsTitle: 'name',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Page',
          fields: [
            {
              name: 'key',
              type: 'select',
              access: {
                update: () => false,
              },
              index: true,
              options: SITE_PAGE_KEY_OPTIONS,
              required: true,
              unique: true,
            },
            {
              name: 'name',
              type: 'text',
              required: true,
            },
            {
              name: 'route',
              type: 'text',
              access: {
                update: () => false,
              },
              admin: {
                readOnly: true,
              },
              required: true,
            },
            heroField,
          ],
        },
        homeContentTab,
        institutionsContentTab,
        agenciesContentTab,
        contactContentTab,
      ],
    },
  ],
  hooks: {
    afterChange: [revalidatePageAfterChange],
  },
  versions: {
    drafts: true,
  },
}
