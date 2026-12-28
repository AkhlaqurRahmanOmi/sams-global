export const BROCHURE_REQUEST_LIMITS = {
  name: 120,
  email: 254,
  organisation: 160,
} as const

export type BrochureFieldKey = 'name' | 'email' | 'organisation'

export interface BrochureFormValues {
  name: string
  email: string
  organisation: string
}

export type BrochureValidationResult =
  | { ok: true; data: BrochureFormValues }
  | { ok: false; errors: Partial<Record<BrochureFieldKey, string>> }

export type BrochureActionState =
  | { status: 'idle' }
  | {
      status: 'invalid'
      errors: Partial<Record<BrochureFieldKey, string>>
      values: BrochureFormValues
    }
  | {
      status: 'limited' | 'unavailable' | 'error'
      message: string
      values: BrochureFormValues
    }
  | {
      status: 'sent'
      firstName: string
      downloadUrl: string
      sizeLabel: string
    }

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export function validateBrochureRequest(
  input: Partial<BrochureFormValues>,
): BrochureValidationResult {
  const errors: Partial<Record<BrochureFieldKey, string>> = {}

  const name = typeof input.name === 'string' ? input.name.trim() : ''
  const email = typeof input.email === 'string' ? input.email.trim() : ''
  const organisation = typeof input.organisation === 'string' ? input.organisation.trim() : ''

  if (!name) {
    errors.name = 'Enter your name.'
  } else if (name.length > BROCHURE_REQUEST_LIMITS.name) {
    errors.name = `Name must be ${BROCHURE_REQUEST_LIMITS.name} characters or fewer.`
  }

  if (!email) {
    errors.email = 'Enter your work email.'
  } else if (email.length > BROCHURE_REQUEST_LIMITS.email) {
    errors.email = `Work email must be ${BROCHURE_REQUEST_LIMITS.email} characters or fewer.`
  } else if (!EMAIL_RE.test(email)) {
    errors.email = 'Enter an email address like name@university.ac.uk.'
  }

  if (!organisation) {
    errors.organisation = 'Enter your organisation.'
  } else if (organisation.length > BROCHURE_REQUEST_LIMITS.organisation) {
    errors.organisation = `Organisation must be ${BROCHURE_REQUEST_LIMITS.organisation} characters or fewer.`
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
