import type { GroupField, NamedTab } from 'payload'

import { validateNoBracketHint } from './noBracketHint'

function createTabCopyGroup(
  name: 'upcoming' | 'past' | 'webinars' | 'articles',
  label: string,
): GroupField {
  return {
    name,
    label,
    type: 'group',
    fields: [
      {
        name: 'label',
        type: 'text',
        validate: (value: unknown) => validateNoBracketHint(value),
      },
      {
        name: 'shortLabel',
        label: 'Short label (phone)',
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
        name: 'empty',
        label: 'Empty state text',
        type: 'textarea',
        validate: (value: unknown) => validateNoBracketHint(value),
      },
    ],
  }
}

export const eventsContentTab: NamedTab = {
  name: 'events',
  label: 'Events content',
  admin: {
    condition: (data) => data?.key === 'events',
  },
  fields: [
    {
      name: 'tabs',
      type: 'group',
      fields: [
        createTabCopyGroup('upcoming', 'Upcoming events'),
        createTabCopyGroup('past', 'Past events'),
        createTabCopyGroup('webinars', 'Webinars'),
        createTabCopyGroup('articles', 'Articles'),
      ],
    },
    {
      name: 'emptyCta',
      label: 'Empty state button label',
      type: 'text',
      validate: (value: unknown) => validateNoBracketHint(value),
    },
  ],
}
