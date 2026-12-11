import {
  FIELD_LIMITS,
  ORG_TYPES,
  type ContactFieldKey,
  type ContactFormValues,
  type ContactType,
  type OrgType,
} from './types'

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export interface ValidatedContactSubmission {
  type: ContactType
  name: string
  email: string
  organisation: string
  orgType?: OrgType
  role?: string
  products: string[]
  message?: string
}

export type ContactValidationResult =
  | { ok: true; data: ValidatedContactSubmission }
  | { ok: false; errors: Partial<Record<ContactFieldKey, string>> }

function cleanText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function cleanArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return []
  }
  const seen = new Set<string>()
  const result: string[] = []
  for (const item of value) {
    if (typeof item !== 'string') continue
    const trimmed = item.trim()
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed)
      result.push(trimmed)
    }
  }
  return result
}

export function validateContact(
  type: ContactType,
  input: Partial<ContactFormValues>,
  productKeys: readonly string[],
): ContactValidationResult {
  const errors: Partial<Record<ContactFieldKey, string>> = {}
  const knownKeys = new Set(productKeys)

  const name = cleanText(input.name)
  const email = cleanText(input.email)
  const organisation = cleanText(input.organisation)
  const orgTypeRaw = cleanText(input.orgType)
  const role = cleanText(input.role)
  const message = cleanText(input.message)
  const selectedProducts = cleanArray(input.products)
  const selectedProduct = cleanText(input.product)

  if (!name) {
    errors.name = 'Please enter your full name.'
  } else if (name.length > FIELD_LIMITS.name) {
    errors.name = `Full name must be ${FIELD_LIMITS.name} characters or fewer.`
  }

  if (!email) {
    errors.email = 'Please enter your work email.'
  } else if (email.length > FIELD_LIMITS.email) {
    errors.email = `Work email must be ${FIELD_LIMITS.email} characters or fewer.`
  } else if (!EMAIL_RE.test(email)) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!organisation) {
    errors.organisation = 'Please enter your organisation.'
  } else if (organisation.length > FIELD_LIMITS.organisation) {
    errors.organisation = `Organisation must be ${FIELD_LIMITS.organisation} characters or fewer.`
  }

  let orgType: OrgType | undefined
  if (orgTypeRaw) {
    if ((ORG_TYPES as readonly string[]).includes(orgTypeRaw)) {
      orgType = orgTypeRaw as OrgType
    } else {
      errors.orgType = 'Please choose a valid organisation type.'
    }
  }

  if (type === 'demo' && role.length > FIELD_LIMITS.role) {
    errors.role = `Job title must be ${FIELD_LIMITS.role} characters or fewer.`
  }

  if (type === 'enquiry' && !message) {
    errors.message = 'Please enter your question.'
  } else if (
    (type === 'demo' || type === 'enquiry' || type === 'programme') &&
    message.length > FIELD_LIMITS.message
  ) {
    errors.message = `Message must be ${FIELD_LIMITS.message} characters or fewer.`
  }

  let products: string[] = []
  if (type === 'demo') {
    const unknown = selectedProducts.find((key) => !knownKeys.has(key))
    if (unknown) {
      errors.products = 'Please choose valid products.'
    } else {
      products = selectedProducts
    }
  } else if (type === 'brochure' && selectedProduct) {
    if (!knownKeys.has(selectedProduct)) {
      errors.product = 'Please choose a valid product.'
    } else {
      products = [selectedProduct]
    }
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors }
  }

  return {
    ok: true,
    data: {
      type,
      name,
      email,
      organisation,
      ...(orgType ? { orgType } : {}),
      ...(type === 'demo' && role ? { role } : {}),
      products,
      ...(type !== 'brochure' && message ? { message } : {}),
    },
  }
}
