import type { CollectionConfig } from 'payload'

import { fieldAccess, hasPermission, never } from '../access/guards'

export const EMAIL_LOG_KINDS = [
  'confirmation',
  'reminder',
  'joining-link',
  'update',
  'invitation',
  'code',
  'reset',
] as const

export const EMAIL_LOG_STATUSES = ['logged', 'sent', 'failed'] as const

/**
 * Send log for outbound mail (spec 19 D2, FR-EM-8).
 * Written solely by `samsEmailAdapter` using `overrideAccess: true`; nobody can create,
 * edit, or delete rows through the Payload API. Reading requires `registrations.email`.
 */
export const EmailLog: CollectionConfig = {
  slug: 'email-log',
  labels: { singular: 'Email log entry', plural: 'Email log' },
  access: {
    read: hasPermission('registrations.email'),
    create: never,
    update: never,
    delete: never,
  },
  admin: {
    hidden: true,
    defaultColumns: ['sentAt', 'kind', 'to', 'subject', 'status'],
    group: 'Events & Insights',
    useAsTitle: 'subject',
  },
  defaultSort: '-sentAt',
  fields: [
    {
      name: 'to',
      type: 'text',
      required: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: 'subject',
      type: 'text',
      required: true,
      admin: { readOnly: true },
    },
    {
      name: 'kind',
      type: 'select',
      required: true,
      index: true,
      options: EMAIL_LOG_KINDS.map((value) => ({ label: value, value })),
      admin: { readOnly: true },
    },
    {
      name: 'event',
      type: 'relationship',
      relationTo: 'events',
      index: true,
      admin: { readOnly: true },
    },
    {
      name: 'registration',
      type: 'relationship',
      relationTo: 'registrations',
      index: true,
      admin: { readOnly: true },
    },
    {
      name: 'meetLink',
      label: 'Joining link sent',
      type: 'text',
      access: {
        read: fieldAccess('registrations.email'),
      },
      admin: { readOnly: true },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      index: true,
      options: EMAIL_LOG_STATUSES.map((value) => ({ label: value, value })),
      admin: { readOnly: true },
    },
    {
      name: 'error',
      type: 'textarea',
      admin: { readOnly: true },
    },
    {
      name: 'sentAt',
      type: 'date',
      required: true,
      index: true,
      admin: { readOnly: true },
    },
  ],
}
