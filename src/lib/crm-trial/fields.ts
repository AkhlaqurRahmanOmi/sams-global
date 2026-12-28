/**
 * SAMS CRM free-trial form model (spec 18, CT-5, CT-6). Pure: shared by the form, the Server Action,
 * the collection and the tests. Labels and messages are the design's words (`CrmTrial.dc.html:177–196`).
 */

export const CRM_TRIAL_STAFF_SIZES = [
  { value: '1-10', label: '1 to 10' },
  { value: '11-20', label: '11 to 20' },
  { value: '21-40', label: '21 to 40' },
  { value: '40+', label: 'More than 40' },
] as const

export type CrmTrialStaffSize = (typeof CRM_TRIAL_STAFF_SIZES)[number]['value']

/** Field keys in form order; the error summary follows this order. */
export const CRM_TRIAL_FIELD_ORDER = [
  'agency',
  'city',
  'country',
  'size',
  'website',
  'first',
  'last',
  'title',
  'email',
  'phone',
  'terms',
] as const

export type CrmTrialField = (typeof CRM_TRIAL_FIELD_ORDER)[number]

export type CrmTrialValues = Record<Exclude<CrmTrialField, 'terms'>, string> & { terms: boolean }

export type CrmTrialErrors = Partial<Record<CrmTrialField, string>>

export const EMPTY_CRM_TRIAL_VALUES: CrmTrialValues = {
  agency: '',
  city: '',
  country: '',
  size: '',
  website: '',
  first: '',
  last: '',
  title: '',
  email: '',
  phone: '',
  terms: false,
}

/** Honeypot input name. Not `website`: the trial form has a real Website field (CT-7). */
export const CRM_TRIAL_HONEYPOT = 'company_url'

/** HTML id of each field's control, used by the error summary links. */
export function crmTrialFieldId(field: CrmTrialField): string {
  return `ct-${field}`
}

export const CRM_TRIAL_SAVE_ERROR =
  'We couldn’t start your trial just now. Nothing was set up. Please try again; your details are still filled in.'

export const CRM_TRIAL_LIMIT_MESSAGE =
  'You have sent several requests recently. Please wait a few minutes or contact us directly.'

export type CrmTrialActionState =
  | { status: 'idle' }
  | { status: 'invalid'; errors: CrmTrialErrors; values: CrmTrialValues }
  | { status: 'error' | 'limited'; message: string; values: CrmTrialValues }
  | { status: 'sent'; firstName: string; agency: string; email: string }
