import type { CollectionConfig, Field, FieldAccess } from 'payload'

import { CRM_TRIAL_STAFF_SIZES } from '@/lib/crm-trial/fields'

import { hasPermission, hiddenUnless, never } from '../access/guards'
import { crmTrialsExport } from '../endpoints/exportCsv'

/**
 * SAMS CRM free-trial requests (spec 18, CT-8, CT-11; Q-CRM-1: stored here, the team sets up the account by hand).
 * Public writes happen only through the free-trial Server Action (`overrideAccess: true`).
 * Read with `crmTrials.view`, delete with `crmTrials.delete`, export with `crmTrials.export`.
 * Never created in the admin; `status` is the only field staff can change.
 */
const noUpdate: FieldAccess = () => false

const readOnlyText = (name: string, label: string, required = true): Field => ({
  name,
  label,
  type: 'text',
  required,
  access: { update: noUpdate },
  admin: { readOnly: true },
})

export const CrmTrials: CollectionConfig = {
  slug: 'crm-trials',
  labels: { singular: 'CRM trial', plural: 'CRM trials' },
  access: {
    read: hasPermission('crmTrials.view'),
    create: never,
    update: hasPermission('crmTrials.view'),
    delete: hasPermission('crmTrials.delete'),
  },
  admin: {
    components: {
      beforeListTable: [
        {
          path: '/payload/views/ExportButton/ExportButton#ExportButton',
          serverProps: { collection: 'crm-trials', permission: 'crmTrials.export' },
        },
      ],
    },
    hidden: hiddenUnless('crmTrials.view'),
    defaultColumns: ['createdAt', 'agency', 'firstName', 'email', 'countryName', 'status'],
    group: 'Enquiries',
    useAsTitle: 'agency',
    listSearchableFields: ['agency', 'email', 'firstName', 'lastName'],
  },
  defaultSort: '-createdAt',
  endpoints: [crmTrialsExport],
  fields: [
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Set up', value: 'set-up' },
        { label: 'Declined', value: 'declined' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Change to "Set up" once the account exists in SAMS CRM.',
      },
    },
    {
      type: 'collapsible',
      label: 'Agency',
      fields: [
        readOnlyText('agency', 'Agency or business name'),
        {
          type: 'row',
          fields: [
            readOnlyText('city', 'City'),
            readOnlyText('country', 'Country code'),
            readOnlyText('countryName', 'Country'),
          ],
        },
        {
          name: 'staffSize',
          label: 'Number of staff',
          type: 'select',
          required: true,
          options: CRM_TRIAL_STAFF_SIZES.map((o) => ({ label: o.label, value: o.value })),
          access: { update: noUpdate },
          admin: { readOnly: true },
        },
        readOnlyText('website', 'Website', false),
      ],
    },
    {
      type: 'collapsible',
      label: 'Contact',
      fields: [
        {
          type: 'row',
          fields: [readOnlyText('firstName', 'First name'), readOnlyText('lastName', 'Last name')],
        },
        readOnlyText('jobTitle', 'Job title'),
        {
          type: 'row',
          fields: [
            {
              name: 'email',
              label: 'Work email',
              type: 'email',
              required: true,
              access: { update: noUpdate },
              admin: { readOnly: true },
            },
            readOnlyText('phone', 'Phone number'),
          ],
        },
      ],
    },
    {
      name: 'termsAcceptedAt',
      label: 'Terms accepted',
      type: 'date',
      required: true,
      access: { update: noUpdate },
      admin: { readOnly: true, position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'source',
      label: 'Source',
      type: 'text',
      access: { update: noUpdate },
      admin: { readOnly: true, position: 'sidebar', description: 'The ?src= value of the link, if any.' },
    },
    {
      name: 'ipHash',
      type: 'text',
      index: true,
      access: { update: noUpdate },
      admin: { hidden: true, readOnly: true },
    },
  ],
  indexes: [
    {
      fields: ['ipHash', 'createdAt'],
    },
  ],
  timestamps: true,
}
