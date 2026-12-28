import type { CollectionConfig } from 'payload'

import { never } from '../access/guards'

/**
 * Ephemeral verification codes for SAMS Pay savings calculator Step 1 (spec 19 E4, CA-2/3).
 * Never readable or writable through the admin/API; managed solely by `/api/calculator/*` endpoints.
 */
export const CalculatorCodes: CollectionConfig = {
  slug: 'calculator-codes',
  labels: { singular: 'Calculator code', plural: 'Calculator codes' },
  access: {
    read: never,
    create: never,
    update: never,
    delete: never,
  },
  admin: {
    hidden: true,
    useAsTitle: 'email',
  },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'email',
      type: 'text',
      required: true,
      index: true,
    },
    {
      name: 'codeHash',
      type: 'text',
      required: true,
    },
    {
      name: 'details',
      type: 'json',
      required: true,
    },
    {
      name: 'expiresAt',
      type: 'date',
      required: true,
      index: true,
    },
    {
      name: 'attemptsLeft',
      type: 'number',
      required: true,
      defaultValue: 5,
    },
    {
      name: 'resendAfter',
      type: 'date',
      required: true,
    },
    {
      name: 'verifiedAt',
      type: 'date',
    },
    {
      name: 'ipHash',
      type: 'text',
      index: true,
    },
  ],
}
