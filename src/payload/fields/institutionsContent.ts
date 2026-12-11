import type { GroupField, NamedTab, Validate } from 'payload'

import { validateLabelHrefPair } from './hero'
import { hrefField } from './href'
import { validateNoBracketHint } from './noBracketHint'
import { SCENE_OPTIONS } from './scenes'

const validateProgrammeGroup: Validate<unknown, unknown, unknown, GroupField> = (value) =>
  validateLabelHrefPair(value, 'linkLabel', 'href', 'Programme link')

const validateDemoGroup: Validate<unknown, unknown, unknown, GroupField> = (value) =>
  validateLabelHrefPair(value, 'label', 'href', 'Demo button')

export const institutionsContentTab: NamedTab = {
  name: 'institutions',
  label: 'Institutions content',
  admin: {
    condition: (data) => data?.key === 'institutions',
  },
  fields: [
    {
      name: 'products',
      label: 'Products for institutions',
      type: 'group',
      fields: [
        {
          name: 'heading',
          type: 'text',
          validate: (value: unknown) => validateNoBracketHint(value),
        },
        {
          name: 'independence',
          type: 'text',
          validate: (value: unknown) => validateNoBracketHint(value),
        },
        {
          name: 'items',
          type: 'array',
          maxRows: 3,
          fields: [
            {
              name: 'product',
              type: 'relationship',
              relationTo: 'products',
              required: true,
            },
            {
              name: 'heading',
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
            {
              name: 'linkLabel',
              type: 'text',
              validate: (value: unknown) => validateNoBracketHint(value),
            },
          ],
        },
      ],
    },
    {
      name: 'uses',
      label: 'How universities use SAMS',
      type: 'group',
      fields: [
        {
          name: 'heading',
          type: 'text',
          validate: (value: unknown) => validateNoBracketHint(value),
        },
        {
          name: 'intro',
          type: 'textarea',
          validate: (value: unknown) => validateNoBracketHint(value),
        },
        {
          name: 'items',
          type: 'array',
          maxRows: 3,
          fields: [
            {
              name: 'product',
              type: 'relationship',
              relationTo: 'products',
              required: true,
            },
            {
              name: 'illustration',
              type: 'select',
              options: SCENE_OPTIONS,
              required: true,
            },
            {
              name: 'heading',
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
            {
              name: 'linkLabel',
              type: 'text',
              validate: (value: unknown) => validateNoBracketHint(value),
            },
          ],
        },
      ],
    },
    {
      name: 'programme',
      label: 'Agent Maturity Programme',
      type: 'group',
      validate: validateProgrammeGroup,
      fields: [
        {
          name: 'eyebrow',
          type: 'text',
          validate: (value: unknown) => validateNoBracketHint(value),
        },
        {
          name: 'heading',
          type: 'text',
          validate: (value: unknown) => validateNoBracketHint(value),
        },
        {
          name: 'text',
          type: 'textarea',
          validate: (value: unknown) => validateNoBracketHint(value),
        },
        {
          name: 'linkLabel',
          type: 'text',
          validate: (value: unknown) => validateNoBracketHint(value),
        },
        hrefField({
          label: 'Link (href)',
        }),
      ],
    },
    {
      name: 'demo',
      label: 'Book a demo panel',
      type: 'group',
      validate: validateDemoGroup,
      fields: [
        {
          name: 'heading',
          type: 'text',
          validate: (value: unknown) => validateNoBracketHint(value),
        },
        {
          name: 'text',
          type: 'textarea',
          validate: (value: unknown) => validateNoBracketHint(value),
        },
        {
          name: 'label',
          type: 'text',
          validate: (value: unknown) => validateNoBracketHint(value),
        },
        hrefField({
          label: 'Link (href)',
        }),
      ],
    },
  ],
}
