import type { CollectionConfig } from 'payload'

import { REMINDER_OFFSETS } from '@/lib/email/schedule'

import { hasPermission, never } from '../access/guards'

export const EMAIL_REMINDER_STATUSES = ['pending', 'claimed', 'sent', 'failed'] as const

/**
 * Scheduled reminder queue rows (spec 19 D6, FR-EM-2, FR-EM-9, FR-EM-10).
 * Created only for published events; claimed atomically by `sendDueReminders`.
 */
export const EmailReminders: CollectionConfig = {
  slug: 'email-reminders',
  labels: { singular: 'Scheduled reminder', plural: 'Scheduled reminders' },
  access: {
    read: hasPermission('registrations.email'),
    create: never,
    update: never,
    delete: never,
  },
  admin: {
    hidden: true,
    defaultColumns: ['sendAt', 'offset', 'status', 'event', 'registration'],
    group: 'Events & Insights',
    useAsTitle: 'offset',
  },
  defaultSort: 'sendAt',
  fields: [
    {
      name: 'event',
      type: 'relationship',
      relationTo: 'events',
      required: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: 'registration',
      type: 'relationship',
      relationTo: 'registrations',
      required: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: 'offset',
      type: 'select',
      required: true,
      index: true,
      options: REMINDER_OFFSETS.map((value) => ({ label: value, value })),
      admin: { readOnly: true },
    },
    {
      name: 'sendAt',
      type: 'date',
      required: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      options: EMAIL_REMINDER_STATUSES.map((value) => ({ label: value, value })),
      admin: { readOnly: true },
    },
    {
      name: 'claimedAt',
      type: 'date',
      admin: { readOnly: true },
    },
    {
      name: 'sentAt',
      type: 'date',
      admin: { readOnly: true },
    },
    {
      name: 'error',
      type: 'textarea',
      admin: { readOnly: true },
    },
  ],
}
