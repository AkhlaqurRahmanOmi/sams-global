import type { TextField } from 'payload'

export interface ValidateHrefOptions {
  trailingSlash?: boolean
  telOnly?: boolean
  httpsOnly?: boolean
  required?: boolean
}

const INTERNAL_PATH_RE = /^\/(?!\/|\\)[^\s]*$/
const ANCHOR_RE = /^#[^\s]+$/
const MAILTO_RE = /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i
const TEL_RE = /^tel:\+?[0-9][0-9().-]*$/

function hasTrailingSlash(href: string): boolean {
  if (href.startsWith('/')) {
    const pathname = href.split(/[?#]/)[0]
    return pathname.endsWith('/')
  }
  if (href.startsWith('https://')) {
    try {
      const url = new URL(href)
      return url.pathname.endsWith('/')
    } catch {
      return false
    }
  }
  return false
}

/**
 * Validates href values against FR-PB-12 (https, mailto, tel, #anchor, /internal)
 * and optionally enforces a trailing slash (FR-SE-4) or tel:-only links.
 */
export function validateHref(
  value: unknown,
  options: ValidateHrefOptions = {},
): true | string {
  // A custom validate replaces Payload's built-in one, so `required` must be checked here.
  if (value === undefined || value === null || value === '') {
    return options.required ? 'This field is required.' : true
  }

  if (typeof value !== 'string') {
    return 'Href must be a string'
  }

  const trimmed = value.trim()
  if (trimmed !== value || /\s/.test(value)) {
    return 'Href cannot contain whitespace'
  }

  if (options.httpsOnly && !value.startsWith('https://')) {
    return 'This link must start with https://'
  }

  if (options.telOnly) {
    return TEL_RE.test(value) ? true : 'Phone href must start with tel: followed by a phone number'
  }

  let isValidProtocolOrPath = false

  if (value.startsWith('https://')) {
    try {
      const url = new URL(value)
      isValidProtocolOrPath = url.protocol === 'https:' && url.hostname.length > 0
    } catch {
      isValidProtocolOrPath = false
    }
  } else if (value.startsWith('mailto:')) {
    isValidProtocolOrPath = MAILTO_RE.test(value)
  } else if (value.startsWith('tel:')) {
    isValidProtocolOrPath = TEL_RE.test(value)
  } else if (value.startsWith('#')) {
    isValidProtocolOrPath = ANCHOR_RE.test(value)
  } else if (value.startsWith('/')) {
    isValidProtocolOrPath = INTERNAL_PATH_RE.test(value)
  }

  if (!isValidProtocolOrPath) {
    return 'Only https://, mailto:, tel:, #anchor, or /internal paths are allowed'
  }

  if (options.trailingSlash && !hasTrailingSlash(value)) {
    return 'Legal hrefs must end with a trailing /'
  }

  return true
}

export interface HrefFieldOptions {
  name?: string
  label?: string
  required?: boolean
  trailingSlash?: boolean
  telOnly?: boolean
  httpsOnly?: boolean
  admin?: TextField['admin']
}

export function hrefField(options: HrefFieldOptions = {}): TextField {
  const {
    name = 'href',
    label,
    required = false,
    trailingSlash = false,
    telOnly = false,
    httpsOnly = false,
    admin,
  } = options

  return {
    name,
    ...(label ? { label } : {}),
    type: 'text',
    required,
    ...(admin ? { admin } : {}),
    validate: (value) => validateHref(value, { trailingSlash, telOnly, httpsOnly, required }),
  }
}
