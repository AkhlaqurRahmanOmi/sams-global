import type { Field } from 'payload'

/**
 * Page-content fields for Products (unnamed Page tab keeps columns flat).
 * Includes `card` and `preview` groups shared with the homepage (05).
 */
export const productPageFields: Field[] = [
  {
    name: 'card',
    label: 'Homepage & overview card',
    type: 'group',
    fields: [
      {
        name: 'line',
        type: 'text',
      },
      {
        name: 'body',
        type: 'textarea',
      },
    ],
  },
  {
    name: 'preview',
    label: 'Homepage preview',
    type: 'group',
    fields: [
      {
        name: 'heading',
        type: 'text',
      },
      {
        name: 'text',
        type: 'textarea',
      },
      {
        name: 'example',
        type: 'textarea',
      },
    ],
  },
  {
    name: 'how',
    label: 'How it works',
    type: 'group',
    fields: [
      {
        name: 'heading',
        type: 'text',
        required: true,
      },
      {
        name: 'style',
        type: 'select',
        defaultValue: 'steps',
        required: true,
        options: [
          { label: 'Numbered steps', value: 'steps' },
          { label: 'Named flow', value: 'flow' },
        ],
      },
      {
        name: 'steps',
        type: 'array',
        admin: {
          condition: (_data, siblingData) => siblingData?.style !== 'flow',
        },
        fields: [
          {
            name: 'text',
            type: 'textarea',
            required: true,
          },
        ],
      },
      {
        name: 'flow',
        type: 'array',
        admin: {
          condition: (_data, siblingData) => siblingData?.style === 'flow',
        },
        fields: [
          {
            name: 'name',
            type: 'text',
            required: true,
          },
          {
            name: 'text',
            type: 'textarea',
            required: true,
          },
        ],
      },
    ],
  },
  {
    name: 'example',
    label: 'In practice example',
    type: 'group',
    fields: [
      {
        name: 'heading',
        type: 'text',
      },
      {
        name: 'text',
        type: 'textarea',
      },
    ],
  },
  {
    name: 'detail',
    label: 'Detail',
    type: 'group',
    fields: [
      {
        name: 'heading',
        type: 'text',
        required: true,
      },
      {
        name: 'intro',
        type: 'textarea',
      },
      {
        name: 'points',
        type: 'array',
        fields: [
          {
            name: 'title',
            type: 'text',
            required: true,
          },
          {
            name: 'text',
            type: 'textarea',
            required: true,
          },
        ],
      },
    ],
  },
  {
    name: 'start',
    label: 'Getting started',
    type: 'group',
    fields: [
      {
        name: 'heading',
        type: 'text',
        required: true,
      },
      {
        name: 'steps',
        type: 'array',
        minRows: 1,
        maxRows: 3,
        fields: [
          {
            name: 'title',
            type: 'text',
            required: true,
          },
          {
            name: 'text',
            type: 'textarea',
            required: true,
          },
        ],
      },
    ],
  },
]
