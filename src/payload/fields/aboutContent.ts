import type { Field, NamedTab } from 'payload'

import { hrefField } from './href'
import { validateNoBracketHint } from './noBracketHint'

function textField(name: string, label?: string): Field {
  return {
    name,
    ...(label ? { label } : {}),
    type: 'text',
    validate: (value: unknown) => validateNoBracketHint(value),
  }
}

function textareaField(name: string, label?: string): Field {
  return {
    name,
    ...(label ? { label } : {}),
    type: 'textarea',
    validate: (value: unknown) => validateNoBracketHint(value),
  }
}

function paragraphArrayField(maxRows: number): Field {
  return {
    name: 'paragraphs',
    type: 'array',
    maxRows,
    fields: [
      {
        name: 'text',
        type: 'textarea',
        required: true,
        validate: (value: unknown) => validateNoBracketHint(value, { required: true }),
      },
    ],
  }
}

export const aboutContentTab: NamedTab = {
  name: 'about',
  label: 'About content',
  admin: {
    condition: (data) => data?.key === 'about',
  },
  fields: [
    textField('heroButtonLabel', 'Hero jump button label'),
    {
      name: 'story',
      label: 'Our story',
      type: 'group',
      fields: [
        textField('heading'),
        textareaField('lead'),
        paragraphArrayField(4),
        {
          name: 'milestones',
          type: 'array',
          fields: [
            {
              name: 'year',
              type: 'text',
              required: true,
              validate: (value: unknown) => validateNoBracketHint(value, { required: true }),
            },
            {
              name: 'text',
              type: 'text',
              required: true,
              validate: (value: unknown) => validateNoBracketHint(value, { required: true }),
            },
            {
              name: 'product',
              type: 'relationship',
              relationTo: 'products',
            },
          ],
        },
      ],
    },
    {
      name: 'how',
      label: 'How we work',
      type: 'group',
      fields: [
        textField('heading'),
        textareaField('lead'),
        {
          name: 'items',
          type: 'array',
          maxRows: 4,
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              validate: (value: unknown) => validateNoBracketHint(value, { required: true }),
            },
            {
              name: 'text',
              type: 'textarea',
              required: true,
              validate: (value: unknown) => validateNoBracketHint(value, { required: true }),
            },
          ],
        },
      ],
    },
    {
      name: 'partners',
      label: 'Our partners intro',
      type: 'group',
      fields: [textField('eyebrow'), textField('heading'), textareaField('lead')],
    },
    {
      name: 'quotes',
      label: 'What our customers say',
      type: 'group',
      fields: [textField('heading'), textareaField('intro')],
    },
    {
      name: 'devPartners',
      label: 'Development partners',
      type: 'group',
      fields: [
        textField('heading'),
        paragraphArrayField(3),
        {
          name: 'organisations',
          type: 'relationship',
          relationTo: 'organisations',
          hasMany: true,
        },
      ],
    },
    {
      name: 'collaborations',
      label: 'Strategic collaborations',
      type: 'group',
      fields: [
        textField('heading'),
        textareaField('intro'),
        {
          name: 'organisations',
          type: 'relationship',
          relationTo: 'organisations',
          hasMany: true,
        },
      ],
    },
    {
      name: 'team',
      label: 'Meet Our Core Team',
      type: 'group',
      fields: [
        textField('heading'),
        textareaField('lead'),
        {
          name: 'people',
          type: 'array',
          maxRows: 12,
          fields: [
            {
              name: 'name',
              type: 'text',
              required: true,
              validate: (value: unknown) => validateNoBracketHint(value, { required: true }),
            },
            {
              name: 'role',
              type: 'text',
              required: true,
              validate: (value: unknown) => validateNoBracketHint(value, { required: true }),
            },
            hrefField({
              name: 'linkedin',
              label: 'LinkedIn URL',
              httpsOnly: true,
              required: true,
            }),
          ],
        },
      ],
    },
    {
      name: 'closing',
      label: 'Closing band',
      type: 'group',
      fields: [textField('heading'), textareaField('text')],
    },
  ],
}
