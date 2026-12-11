export const CONTACT_TYPES = ['demo', 'brochure', 'enquiry', 'programme'] as const

export type ContactType = (typeof CONTACT_TYPES)[number]

export const CONTACT_ROUTES = ['contact', 'book-a-demo'] as const

export type ContactRoute = (typeof CONTACT_ROUTES)[number]

export const ORG_TYPES = ['institution', 'agency', 'other'] as const

export type OrgType = (typeof ORG_TYPES)[number]

export const ORG_TYPE_OPTIONS: ReadonlyArray<{ value: '' | OrgType; label: string }> = [
  { value: '', label: 'Choose one' },
  { value: 'institution', label: 'University or college' },
  { value: 'agency', label: 'Recruitment agency' },
  { value: 'other', label: 'Other organisation' },
]

export const FIELD_LIMITS = {
  name: 120,
  email: 254,
  organisation: 160,
  role: 120,
  message: 5000,
} as const

export type ContactFieldKey =
  | 'name'
  | 'email'
  | 'organisation'
  | 'orgType'
  | 'role'
  | 'products'
  | 'product'
  | 'message'

export interface ContactFormValues {
  name: string
  email: string
  organisation: string
  orgType: string
  role: string
  products: string[]
  product: string
  message: string
}

export type ContactActionState =
  | { status: 'idle' }
  | {
      status: 'invalid'
      errors: Partial<Record<ContactFieldKey, string>>
      values: ContactFormValues
    }
  | {
      status: 'limited'
      message: string
      values: ContactFormValues
    }
  | {
      status: 'error'
      message: string
      values: ContactFormValues
    }
  | {
      status: 'sent'
      firstName: string
      products: string[]
      email: string
    }

export interface ContactProductOption {
  id: string
  key: string
  slug: string
  name: string
}
