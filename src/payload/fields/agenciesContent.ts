import type { GroupField, NamedTab, Validate } from 'payload'

import { validateLabelHrefPair } from './hero'
import { hrefField } from './href'
import { validateNoBracketHint } from './noBracketHint'
import { SCENE_OPTIONS } from './scenes'

const validateWorkflowGroup: Validate<unknown, unknown, unknown, GroupField> = (value) => {
  const primaryResult = validateLabelHrefPair(
    value,
    'primaryLabel',
    'primaryHref',
    'Primary button',
  )
  if (primaryResult !== true) {
    return primaryResult
  }
  return validateLabelHrefPair(value, 'secondaryLabel', 'secondaryHref', 'Secondary link')
}

const validateTilesGroup: Validate<unknown, unknown, unknown, GroupField> = (value) =>
  validateLabelHrefPair(value, 'linkLabel', 'href', 'Tiles link')

const validateProgrammeGroup: Validate<unknown, unknown, unknown, GroupField> = (value) =>
  validateLabelHrefPair(value, 'label', 'href', 'Programme button')

export const agenciesContentTab: NamedTab = {
  name: 'agencies',
  label: 'Agencies content',
  admin: {
    condition: (data) => data?.key === 'agencies',
  },
  fields: [
    {
      name: 'workflow',
      label: 'From first enquiry to enrolment',
      type: 'group',
      validate: validateWorkflowGroup,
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
          name: 'badge',
          type: 'text',
          validate: (value: unknown) => validateNoBracketHint(value),
        },
        {
          name: 'stages',
          type: 'array',
          maxRows: 6,
          fields: [
            {
              name: 'name',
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
        {
          name: 'primaryLabel',
          type: 'text',
          validate: (value: unknown) => validateNoBracketHint(value),
        },
        hrefField({
          name: 'primaryHref',
          label: 'Primary link (href)',
        }),
        {
          name: 'secondaryLabel',
          type: 'text',
          validate: (value: unknown) => validateNoBracketHint(value),
        },
        hrefField({
          name: 'secondaryHref',
          label: 'Secondary link (href)',
        }),
      ],
    },
    {
      name: 'tiles',
      label: 'What SAMS CRM does for your team',
      type: 'group',
      validate: validateTilesGroup,
      fields: [
        {
          name: 'heading',
          type: 'text',
          validate: (value: unknown) => validateNoBracketHint(value),
        },
        {
          name: 'items',
          type: 'array',
          maxRows: 6,
          fields: [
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
          ],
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
