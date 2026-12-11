import type { GroupField, Validate } from 'payload'

import { hrefField } from './href'

export const SITE_PAGE_KEYS = [
  'home',
  'institutions',
  'agencies',
  'pay',
  'manage',
  'planner',
  'crm',
  'programme',
  'about',
  'events',
  'brochures',
  'contact',
] as const

export type SitePageKey = (typeof SITE_PAGE_KEYS)[number]

export const SITE_PAGE_KEY_OPTIONS: Array<{ label: string; value: SitePageKey }> = [
  { label: 'Homepage', value: 'home' },
  { label: 'For institutions', value: 'institutions' },
  { label: 'For agencies', value: 'agencies' },
  { label: 'SAMS Pay', value: 'pay' },
  { label: 'SAMS Manage', value: 'manage' },
  { label: 'SAMS Planner', value: 'planner' },
  { label: 'SAMS CRM', value: 'crm' },
  { label: 'Agent Maturity Programme', value: 'programme' },
  { label: 'About us', value: 'about' },
  { label: 'Events and Insights', value: 'events' },
  { label: 'Brochures', value: 'brochures' },
  { label: 'Contact and Book a demo', value: 'contact' },
]

export interface HeroButtonValue {
  label?: string | null
  href?: string | null
}

/**
 * Ensures a hero button either has both label and href or leaves both blank.
 */
export function validateHeroButtonPair(value: unknown, buttonName: string): true | string {
  if (value === undefined || value === null) {
    return true
  }

  if (typeof value !== 'object') {
    return `${buttonName} must be an object`
  }

  const { label, href } = value as HeroButtonValue
  const hasLabel = typeof label === 'string' && label.trim().length > 0
  const hasHref = typeof href === 'string' && href.trim().length > 0

  if (hasLabel !== hasHref) {
    return `${buttonName} must have both a label and a link`
  }

  return true
}

/**
 * Validates that a label/href pair on a group object is either complete or blank.
 */
export function validateLabelHrefPair(
  value: unknown,
  labelKey: string,
  hrefKey: string,
  pairName: string,
): true | string {
  if (value === undefined || value === null || typeof value !== 'object') {
    return true
  }

  const record = value as Record<string, unknown>
  return validateHeroButtonPair(
    {
      label: typeof record[labelKey] === 'string' ? record[labelKey] : null,
      href: typeof record[hrefKey] === 'string' ? record[hrefKey] : null,
    },
    pairName,
  )
}

/**
 * Validates a crop coordinate percentage (0–100) or zoom factor (1–2).
 */
export function validateCropNumber(
  value: unknown,
  min: number,
  max: number,
  fieldLabel: string,
): true | string {
  if (value === undefined || value === null) {
    return true
  }

  if (typeof value !== 'number' || Number.isNaN(value)) {
    return `${fieldLabel} must be a number`
  }

  if (value < min || value > max) {
    return `${fieldLabel} must be between ${min} and ${max}`
  }

  return true
}

function createButtonGroup(name: 'primary' | 'secondary', label: string): GroupField {
  const validateButtonGroup: Validate<unknown, unknown, unknown, GroupField> = (value) =>
    validateHeroButtonPair(value, label)

  return {
    name,
    label,
    type: 'group',
    validate: validateButtonGroup,
    fields: [
      {
        name: 'label',
        type: 'text',
      },
      hrefField({
        name: 'href',
        label: 'Link (href)',
      }),
    ],
  }
}

export const heroField: GroupField = {
  name: 'hero',
  label: 'Hero',
  type: 'group',
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
    },
    {
      name: 'headline',
      type: 'text',
      required: true,
    },
    {
      name: 'intro',
      type: 'textarea',
    },
    createButtonGroup('primary', 'Primary button'),
    createButtonGroup('secondary', 'Secondary button'),
    {
      name: 'image',
      label: 'Desktop image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'phoneImage',
      label: 'Phone image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: '16:10 crop; falls back to the main image',
      },
    },
    {
      name: 'crop',
      label: 'Image crop',
      type: 'group',
      fields: [
        {
          name: 'x',
          label: 'Focal X (%)',
          type: 'number',
          min: 0,
          max: 100,
          defaultValue: 50,
          validate: (value: unknown) => validateCropNumber(value, 0, 100, 'Crop X'),
        },
        {
          name: 'y',
          label: 'Focal Y (%)',
          type: 'number',
          min: 0,
          max: 100,
          defaultValue: 50,
          validate: (value: unknown) => validateCropNumber(value, 0, 100, 'Crop Y'),
        },
        {
          name: 'zoom',
          label: 'Zoom',
          type: 'number',
          min: 1,
          max: 2,
          defaultValue: 1,
          admin: {
            step: 0.05,
          },
          validate: (value: unknown) => validateCropNumber(value, 1, 2, 'Zoom'),
        },
      ],
    },
    {
      name: 'note',
      type: 'text',
    },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'wide',
      required: true,
      options: [
        { label: 'Wide (70% photo)', value: 'wide' },
        { label: 'Narrow (64% photo)', value: 'narrow' },
      ],
    },
  ],
}
