export const REGISTRATION_LIMITS = {
  name: 120,
  email: 254,
  organisation: 160,
  source: 40,
} as const

export type RegistrationFieldKey = 'name' | 'email' | 'organisation'

export interface RegistrationFormValues {
  name: string
  email: string
  organisation: string
}

export type RegistrationValidationResult =
  | { ok: true; data: RegistrationFormValues }
  | { ok: false; errors: Partial<Record<RegistrationFieldKey, string>> }

export type RegistrationActionState =
  | { status: 'idle' }
  | {
      status: 'invalid'
      errors: Partial<Record<RegistrationFieldKey, string>>
      values: RegistrationFormValues
    }
  | {
      status: 'limited' | 'closed' | 'error'
      message: string
      values: RegistrationFormValues
    }
  | {
      status: 'sent'
      firstName: string
      title: string
      facts: Array<{ label: string; text: string }>
    }

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const SOURCE_RE = /^[a-z0-9-]+$/

export function cleanSource(raw: string | string[] | undefined): string {
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim().toLowerCase() ?? ''
  if (!value || value.length > REGISTRATION_LIMITS.source || !SOURCE_RE.test(value)) {
    return ''
  }
  return value
}

export function validateRegistration(
  input: Partial<RegistrationFormValues>,
): RegistrationValidationResult {
  const errors: Partial<Record<RegistrationFieldKey, string>> = {}

  const name = typeof input.name === 'string' ? input.name.trim() : ''
  const email = typeof input.email === 'string' ? input.email.trim() : ''
  const organisation = typeof input.organisation === 'string' ? input.organisation.trim() : ''

  if (!name) {
    errors.name = 'Please enter your full name.'
  } else if (name.length > REGISTRATION_LIMITS.name) {
    errors.name = `Full name must be ${REGISTRATION_LIMITS.name} characters or fewer.`
  }

  if (!email) {
    errors.email = 'Please enter your work email.'
  } else if (email.length > REGISTRATION_LIMITS.email) {
    errors.email = `Work email must be ${REGISTRATION_LIMITS.email} characters or fewer.`
  } else if (!EMAIL_RE.test(email)) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!organisation) {
    errors.organisation = 'Please enter your organisation.'
  } else if (organisation.length > REGISTRATION_LIMITS.organisation) {
    errors.organisation = `Organisation must be ${REGISTRATION_LIMITS.organisation} characters or fewer.`
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors }
  }

  return {
    ok: true,
    data: {
      name,
      email,
      organisation,
    },
  }
}
