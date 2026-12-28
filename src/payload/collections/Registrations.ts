import type { CollectionConfig } from 'payload'

import { dataAccess, hiddenUnless } from '../access/guards'
import { registrationsExport } from '../endpoints/exportCsv'

/**
 * Event registrations written exclusively by the event page Server Action (`overrideAccess: true`).
 * Read with `registrations.view`, delete with `registrations.delete`, export with `registrations.export`; never created or edited in the admin.
 */
export const Registrations: CollectionConfig = {
  slug: 'registrations',
  access: dataAccess('registrations'),
  admin: {
    components: {
      beforeListTable: [
        {
          path: '/payload/views/ExportButton/ExportButton#ExportButton',
          serverProps: {
            collection: 'registrations',
            permission: 'registrations.export',
            eventPicker: true,
          },
        },
      ],
    },
    hidden: hiddenUnless('registrations.view'),
    defaultColumns: ['createdAt', 'event', 'name', 'organisation', 'email', 'source'],
    group: 'Events & Insights',
    useAsTitle: 'name',
  },
  defaultSort: '-createdAt',
  endpoints: [registrationsExport],
  fields: [
    {
      name: 'event',
      type: 'relationship',
      relationTo: 'events',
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
      name: 'source',
      type: 'text',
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
    {
      fields: ['event', 'email'],
    },
  ],
  timestamps: true,
}
