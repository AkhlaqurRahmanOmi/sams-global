import type { CollectionConfig } from 'payload'

import { hasPermission, never } from '../access/guards'

export const CALCULATOR_ASKED_FOR = ['none', 'business-case', 'demo'] as const
export type CalculatorAskedFor = (typeof CALCULATOR_ASKED_FOR)[number]

/**
 * Qualified calculator enquiries (spec 19 E4, CA-9, CA-A1).
 * Written only server-side after email verification (or dev demo mode);
 * read requires `calculatorEnquiries.view`.
 */
export const CalculatorEnquiries: CollectionConfig = {
  slug: 'calculator-enquiries',
  labels: { singular: 'Calculator enquiry', plural: 'Calculator enquiries' },
  access: {
    read: hasPermission('calculatorEnquiries.view'),
    create: never,
    update: never,
    delete: never,
  },
  admin: {
    hidden: true,
    useAsTitle: 'email',
    group: 'Website content',
  },
  defaultSort: '-createdAt',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'text', required: true, index: true },
    { name: 'emailVerified', type: 'checkbox', defaultValue: true, required: true },
    { name: 'verifiedAt', type: 'date' },
    { name: 'institution', type: 'text', required: true, index: true },
    { name: 'jobTitle', type: 'text', required: true },
    { name: 'country', type: 'text', required: true, index: true },
    { name: 'currency', type: 'text', required: true },
    { name: 'inputs', type: 'json', required: true },
    { name: 'results', type: 'json', required: true },
    { name: 'settingsSnapshot', type: 'json', required: true },
    {
      name: 'askedFor',
      type: 'select',
      required: true,
      defaultValue: 'none',
      options: CALCULATOR_ASKED_FOR.map((value) => ({ label: value, value })),
    },
    { name: 'ipHash', type: 'text', index: true },
  ],
}
