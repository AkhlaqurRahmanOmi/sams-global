import type { CollectionConfig } from 'payload'

import { hiddenUnless, publishGuardHook, siteKeyArea, sitePagesAccess } from '../access/guards'
import { auditContentAfterChange, auditContentAfterDelete } from '../hooks/audit'

import { aboutContentTab } from '../fields/aboutContent'
import { agenciesContentTab } from '../fields/agenciesContent'
import { brochuresContentTab } from '../fields/brochuresContent'
import { contactContentTab } from '../fields/contactContent'
import { eventsContentTab } from '../fields/eventsContent'
import { heroField, SITE_PAGE_KEY_OPTIONS } from '../fields/hero'
import { homeContentTab } from '../fields/homeContent'
import { institutionsContentTab } from '../fields/institutionsContent'
import { seoTab } from '../fields/seo'
import { revalidatePageAfterChange, revalidatePageAfterDelete } from '../hooks/revalidatePage'

export const SitePages: CollectionConfig = {
  slug: 'site-pages',
  access: sitePagesAccess,
  admin: {
    hidden: hiddenUnless('homepage.edit', 'pages.edit'),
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
        aboutContentTab,
        eventsContentTab,
        brochuresContentTab,
        seoTab,
      ],
    },
  ],
  hooks: {
    beforeChange: [publishGuardHook(siteKeyArea)],
    afterChange: [revalidatePageAfterChange, auditContentAfterChange],
    afterDelete: [revalidatePageAfterDelete, auditContentAfterDelete],
  },
  versions: {
    drafts: true,
  },
}
