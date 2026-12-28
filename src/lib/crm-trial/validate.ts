import { CRM_TRIAL_STAFF_SIZES, type CrmTrialErrors, type CrmTrialValues } from './fields'
import { countryName } from './countries'

/**
 * Server validation for the trial form (spec 18, CT-6): the source of truth, with the design's messages
 * word for word (`CrmTrial.dc.html:190–197`). Pure, so the action and the tests share it.
 */

const REQUIRED: ReadonlyArray<[Exclude<keyof CrmTrialValues, 'terms' | 'website'>, string]> = [
  ['agency', 'Enter your agency or business name'],
  ['city', 'Enter your city'],
  ['country', 'Choose your country'],
  ['size', 'Choose the number of staff'],
  ['first', 'Enter your first name'],
  ['last', 'Enter your last name'],
  ['title', 'Enter your job title'],
  ['email', 'Enter your work email'],
  ['phone', 'Enter your phone number'],
]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[\d\s()-]{7,}$/
const WEBSITE_RE = /^https:\/\/[^\s.]+\.[^\s]+$/

/** Longest accepted value per text field (storage guard; the design sets none). */
export const CRM_TRIAL_MAX_LENGTH = 200
const EMAIL_MAX = 254

export const CRM_TRIAL_MESSAGES = {
  email: 'Enter an email address in the correct format, like name@agency.com',
  phone: 'Enter a phone number using digits, starting with your country code',
  website: 'Enter a website starting https://, or leave it blank',
  terms: 'Agree to the Terms and Conditions to start your trial',
  tooLong: `Use ${CRM_TRIAL_MAX_LENGTH} characters or fewer`,
} as const

export interface ValidCrmTrial {
  agency: string
  city: string
  country: string
  countryName: string
  staffSize: (typeof CRM_TRIAL_STAFF_SIZES)[number]['value']
  website: string | null
  firstName: string
  lastName: string
  jobTitle: string
  email: string
  phone: string
}

export type CrmTrialValidation =
  | { ok: true; data: ValidCrmTrial }
  | { ok: false; errors: CrmTrialErrors }

export function validateCrmTrial(values: CrmTrialValues): CrmTrialValidation {
  const v = {
    agency: values.agency.trim(),
    city: values.city.trim(),
    country: values.country.trim(),
    size: values.size.trim(),
    website: values.website.trim(),
    first: values.first.trim(),
    last: values.last.trim(),
    title: values.title.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
  }
  const errors: CrmTrialErrors = {}

  for (const [key, message] of REQUIRED) {
    if (!v[key]) errors[key] = message
  }

  for (const key of ['agency', 'city', 'first', 'last', 'title', 'phone', 'website'] as const) {
    if (!errors[key] && v[key].length > CRM_TRIAL_MAX_LENGTH) errors[key] = CRM_TRIAL_MESSAGES.tooLong
  }

  const name = v.country ? countryName(v.country) : null
  if (!errors.country && !name) errors.country = 'Choose your country'

  const size = CRM_TRIAL_STAFF_SIZES.find((s) => s.value === v.size)
  if (!errors.size && !size) errors.size = 'Choose the number of staff'

  if (!errors.email && (!EMAIL_RE.test(v.email) || v.email.length > EMAIL_MAX)) {
    errors.email = CRM_TRIAL_MESSAGES.email
  }
  if (!errors.phone && !PHONE_RE.test(v.phone)) errors.phone = CRM_TRIAL_MESSAGES.phone
  if (!errors.website && v.website && !WEBSITE_RE.test(v.website)) {
    errors.website = CRM_TRIAL_MESSAGES.website
  }
  if (!values.terms) errors.terms = CRM_TRIAL_MESSAGES.terms

  if (Object.keys(errors).length || !name || !size) return { ok: false, errors }

  return {
    ok: true,
    data: {
      agency: v.agency,
      city: v.city,
      country: v.country,
      countryName: name,
      staffSize: size.value,
      website: v.website || null,
      firstName: v.first,
      lastName: v.last,
      jobTitle: v.title,
      email: v.email,
      phone: v.phone,
    },
  }
}
