import type { CollectionConfig } from 'payload'

import { dataAccess, hiddenUnless } from '../access/guards'
import { submissionsExport } from '../endpoints/exportCsv'

/**
 * Contact and Book a demo form submissions.
 * Public writes happen exclusively via the contact page Server Action (`overrideAccess: true`).
 * Read with `submissions.view`, delete with `submissions.delete`, export with `submissions.export`; never created or edited in the admin.
 */
export const Submissions: CollectionConfig = {
  slug: 'submissions',
  access: dataAccess('submissions'),
  admin: {
    components: {
      beforeListTable: [
        {
          path: '/payload/views/ExportButton/ExportButton#ExportButton',
          serverProps: { collection: 'submissions', permission: 'submissions.export' },
        },
      ],
    },
    hidden: hiddenUnless('submissions.view'),
    defaultColumns: ['createdAt', 'type', 'name', 'organisation', 'email'],
    group: 'Enquiries',
    useAsTitle: 'name',
  },
  defaultSort: '-createdAt',
  endpoints: [submissionsExport],
  fields: [
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Book a demo', value: 'demo' },
        { label: 'Request the brochure', value: 'brochure' },
        { label: 'Ask a question', value: 'enquiry' },
        { label: 'Agent Maturity Programme', value: 'programme' },
      ],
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
      name: 'orgType',
      label: 'Organisation type',
      type: 'select',
      options: [
        { label: 'University or college', value: 'institution' },
        { label: 'Recruitment agency', value: 'agency' },
        { label: 'Other organisation', value: 'other' },
      ],
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'role',
      label: 'Job title',
      type: 'text',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'products',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'message',
      type: 'textarea',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'page',
      type: 'select',
      required: true,
      options: [
        { label: 'Contact', value: 'contact' },
        { label: 'Book a demo', value: 'book-a-demo' },
      ],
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
