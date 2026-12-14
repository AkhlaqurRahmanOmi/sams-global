import type { FieldHook, TextField } from 'payload'

const HEX_COLOUR_RE = /^#[0-9A-F]{6}$/

/** Validates an uppercase 6-digit hex colour (#RRGGBB). */
export function validateHexColour(
  value: unknown,
  options?: { required?: boolean },
): true | string {
  // A custom validate replaces Payload's built-in one, so `required` must be checked here.
  if (value === undefined || value === null || value === '') {
    return options?.required ? 'This field is required.' : true
  }
  if (typeof value !== 'string' || !HEX_COLOUR_RE.test(value)) {
    return 'Colour must be a 6-digit hex value like #1F70B7'
  }
  return true
}

const normalizeHex: FieldHook = ({ value }) => {
  if (typeof value === 'string') {
    return value.trim().toUpperCase()
  }
  return value
}

export interface HexColourFieldOptions {
  name: string
  label?: string
  required?: boolean
  admin?: TextField['admin']
}

export function hexColourField(options: HexColourFieldOptions): TextField {
  const { name, label, required = false, admin } = options

  return {
    name,
    ...(label ? { label } : {}),
    type: 'text',
    required,
    ...(admin ? { admin } : {}),
    hooks: {
      beforeValidate: [normalizeHex],
    },
    validate: (value) => validateHexColour(value, { required }),
  }
}
