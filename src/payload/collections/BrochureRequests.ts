import type { CollectionConfig } from 'payload'

import { dataAccess, hiddenUnless } from '../access/guards'
import { brochureRequestsExport } from '../endpoints/exportCsv'

/**
 * Brochure download requests written exclusively by the brochure page Server Action (`overrideAccess: true`).
 * Read with `brochureRequests.view`, delete with `brochureRequests.delete`, export with `brochureRequests.export`; never created or edited in the admin.
 */
export const BrochureRequests: CollectionConfig = {
  slug: 'brochure-requests',
  access: dataAccess('brochureRequests'),
  admin: {
    components: {
      beforeListTable: [
        {
          path: '/payload/views/ExportButton/ExportButton#ExportButton',
          serverProps: { collection: 'brochure-requests', permission: 'brochureRequests.export' },
        },
      ],
    },
    hidden: hiddenUnless('brochureRequests.view'),
    defaultColumns: ['createdAt', 'brochure', 'name', 'organisation', 'email'],
    group: 'Brochures',
    useAsTitle: 'name',
  },
  defaultSort: '-createdAt',
  endpoints: [brochureRequestsExport],
  fields: [
    {
      name: 'brochure',
      type: 'relationship',
      relationTo: 'brochures',
      required: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'version',
      type: 'number',
      defaultValue: 1,
      required: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'email',
      type: 'email',
      required: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'organisation',
      type: 'text',
      required: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'ipHash',
      type: 'text',
      index: true,
      admin: {
        hidden: true,
        readOnly: true,
      },
    },
  ],
  indexes: [
    {
      fields: ['ipHash', 'createdAt'],
    },
  ],
  timestamps: true,
}
