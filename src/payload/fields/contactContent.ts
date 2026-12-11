import type { GroupField, NamedTab } from 'payload'

import { validateNoBracketHint } from './noBracketHint'

function createTypeGroup(
  name: 'demo' | 'brochure' | 'enquiry' | 'programme',
  label: string,
  successHint?: string,
): GroupField {
  return {
    name,
    label,
    type: 'group',
    fields: [
      {
        name: 'tabLabel',
        type: 'text',
        validate: (value: unknown) => validateNoBracketHint(value),
      },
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
        name: 'formIntro',
        type: 'textarea',
        validate: (value: unknown) => validateNoBracketHint(value),
      },
      {
        name: 'submitLabel',
        type: 'text',
        validate: (value: unknown) => validateNoBracketHint(value),
      },
      {
        name: 'next',
        label: 'What happens next steps',
        type: 'array',
        maxRows: 5,
        fields: [
          {
            name: 'text',
            type: 'textarea',
            required: true,
            validate: (value: unknown) => validateNoBracketHint(value, { required: true }),
          },
        ],
      },
      {
        name: 'successText',
        type: 'textarea',
        ...(successHint
          ? {
              admin: {
                description: successHint,
              },
            }
          : {}),
        validate: (value: unknown) => validateNoBracketHint(value),
      },
    ],
  }
}

export const contactContentTab: NamedTab = {
  name: 'contact',
  label: 'Contact content',
  admin: {
    condition: (data) => data?.key === 'contact',
  },
  fields: [
    createTypeGroup('demo', 'Book a demo', 'Supports {products} placeholder.'),
    createTypeGroup('brochure', 'Request the brochure', 'Supports {email} placeholder.'),
    createTypeGroup('enquiry', 'Ask a question'),
    createTypeGroup('programme', 'Agent Maturity Programme'),
    {
      name: 'nextHeading',
      type: 'text',
      validate: (value: unknown) => validateNoBracketHint(value),
    },
    {
      name: 'directHeading',
      type: 'text',
      validate: (value: unknown) => validateNoBracketHint(value),
    },
    {
      name: 'privacyNote',
      type: 'textarea',
      validate: (value: unknown) => validateNoBracketHint(value),
    },
  ],
}
