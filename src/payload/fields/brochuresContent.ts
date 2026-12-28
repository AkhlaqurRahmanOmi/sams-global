import type { Field, GroupField, NamedTab } from 'payload'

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

function audienceGroup(name: 'institutions' | 'agencies', label: string): GroupField {
  return {
    name,
    label,
    type: 'group',
    fields: [textField('heading'), textareaField('intro')],
  }
}

export const brochuresContentTab: NamedTab = {
  name: 'brochures',
  label: 'Brochures content',
  admin: {
    condition: (data) => data?.key === 'brochures',
  },
  fields: [
    textField('featuredLabel', 'Featured eyebrow label'),
    {
      name: 'groups',
      type: 'group',
      fields: [
        audienceGroup('institutions', 'For institutions'),
        audienceGroup('agencies', 'For agencies'),
      ],
    },
    textField('emptyOne', 'Empty state (one product, supports {name})'),
    textField('emptyMany', 'Empty state (multiple products, supports {names})'),
    textField('formHeading'),
    textareaField('formIntro'),
    textField('submitLabel'),
    textareaField('privacyNote'),
    textField('successHeading'),
    textareaField('successText'),
    textareaField('noFileText'),
  ],
}
