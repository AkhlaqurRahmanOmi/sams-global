import type { NamedTab } from 'payload'

import { hrefField } from './href'
import { validateNoBracketHint } from './noBracketHint'

export const homeContentTab: NamedTab = {
  name: 'home',
  label: 'Homepage content',
  admin: {
    condition: (data) => data?.key === 'home',
  },
  fields: [
    {
      name: 'doors',
      label: 'Hero door cards',
      type: 'array',
      minRows: 0,
      maxRows: 2,
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          validate: validateNoBracketHint,
        },
        {
          name: 'text',
          type: 'textarea',
          required: true,
          validate: validateNoBracketHint,
        },
        hrefField({ required: true }),
      ],
    },
    {
      name: 'inAction',
      label: 'See SAMS in action',
      type: 'group',
      fields: [
        {
          name: 'heading',
          type: 'text',
          validate: validateNoBracketHint,
        },
      ],
    },
    {
      name: 'products',
      label: 'Choose the tools you need',
      type: 'group',
      fields: [
        {
          name: 'eyebrow',
          type: 'text',
          validate: validateNoBracketHint,
        },
        {
          name: 'heading',
          type: 'text',
          validate: validateNoBracketHint,
        },
        {
          name: 'intro',
          type: 'textarea',
          validate: validateNoBracketHint,
        },
        {
          name: 'institutionsHeading',
          type: 'text',
          validate: validateNoBracketHint,
        },
        {
          name: 'agenciesHeading',
          type: 'text',
          validate: validateNoBracketHint,
        },
      ],
    },
    {
      name: 'programmeCard',
      label: 'Agent Maturity Programme card',
      type: 'group',
      fields: [
        {
          name: 'eyebrow',
          type: 'text',
          validate: validateNoBracketHint,
        },
        {
          name: 'title',
          type: 'text',
          validate: validateNoBracketHint,
        },
        {
          name: 'body',
          type: 'textarea',
          validate: validateNoBracketHint,
        },
        hrefField({
          name: 'institutionsHref',
          label: 'For institutions link (href)',
        }),
        hrefField({
          name: 'agenciesHref',
          label: 'For agencies link (href)',
        }),
      ],
    },
    {
      name: 'expander',
      label: 'Compliance expander',
      type: 'group',
      fields: [
        {
          name: 'intro',
          type: 'text',
          validate: validateNoBracketHint,
        },
        {
          name: 'openLabel',
          type: 'text',
          validate: validateNoBracketHint,
        },
        {
          name: 'closeLabel',
          type: 'text',
          validate: validateNoBracketHint,
        },
      ],
    },
    {
      name: 'compliance',
      label: 'Compliance pillars',
      type: 'group',
      fields: [
        {
          name: 'heading',
          type: 'text',
          validate: validateNoBracketHint,
        },
        {
          name: 'intro',
          type: 'textarea',
          validate: validateNoBracketHint,
        },
        {
          name: 'pillars',
          type: 'array',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              validate: validateNoBracketHint,
            },
            {
              name: 'body',
              type: 'textarea',
              required: true,
              validate: validateNoBracketHint,
            },
          ],
        },
      ],
    },
    {
      name: 'strategy',
      label: 'Digital strategy values',
      type: 'group',
      fields: [
        {
          name: 'heading',
          type: 'text',
          validate: validateNoBracketHint,
        },
        {
          name: 'intro',
          type: 'textarea',
          validate: validateNoBracketHint,
        },
        {
          name: 'values',
          type: 'array',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              validate: validateNoBracketHint,
            },
            {
              name: 'body',
              type: 'textarea',
              required: true,
              validate: validateNoBracketHint,
            },
          ],
        },
      ],
    },
    {
      name: 'demo',
      label: 'Demo call to action',
      type: 'group',
      fields: [
        {
          name: 'heading',
          type: 'text',
          validate: validateNoBracketHint,
        },
        {
          name: 'text',
          type: 'textarea',
          validate: validateNoBracketHint,
        },
        {
          name: 'label',
          type: 'text',
          validate: validateNoBracketHint,
        },
        hrefField({
          label: 'Link (href)',
        }),
      ],
    },
  ],
}
