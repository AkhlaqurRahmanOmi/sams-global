import { describe, expect, it } from 'vitest'

import { COUNTRY_OPTIONS, countryName } from '@/lib/crm-trial/countries'
import { CRM_TRIAL_FIELD_ORDER, EMPTY_CRM_TRIAL_VALUES, type CrmTrialValues } from '@/lib/crm-trial/fields'
import { CRM_TRIAL_MESSAGES, validateCrmTrial } from '@/lib/crm-trial/validate'

// Spec 18, CT-6: the design's messages word for word (CrmTrial.dc.html:190–197).
const valid: CrmTrialValues = {
  agency: 'Sample Agency',
  city: 'Dhaka',
  country: 'BD',
  size: '11-20',
  website: '',
  first: 'Asha',
  last: 'Rahman',
  title: 'Director',
  email: 'asha@sample.agency',
  phone: '+880 1700 000000',
  terms: true,
}

function errorsFor(values: Partial<CrmTrialValues>) {
  const result = validateCrmTrial({ ...valid, ...values })
  return result.ok ? {} : result.errors
}

describe('validateCrmTrial', () => {
  it('empty form gives 10 errors in field order, with the design messages', () => {
    const result = validateCrmTrial(EMPTY_CRM_TRIAL_VALUES)
    expect(result.ok).toBe(false)
    if (result.ok) return
    const keys = CRM_TRIAL_FIELD_ORDER.filter((k) => result.errors[k])
    expect(keys).toEqual(['agency', 'city', 'country', 'size', 'first', 'last', 'title', 'email', 'phone', 'terms'])
    expect(result.errors).toEqual({
      agency: 'Enter your agency or business name',
      city: 'Enter your city',
      country: 'Choose your country',
      size: 'Choose the number of staff',
      first: 'Enter your first name',
      last: 'Enter your last name',
      title: 'Enter your job title',
      email: 'Enter your work email',
      phone: 'Enter your phone number',
      terms: 'Agree to the Terms and Conditions to start your trial',
    })
  })

  it('accepts a valid request and trims values; website is optional', () => {
    const result = validateCrmTrial({ ...valid, agency: '  Sample Agency  ' })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.data.agency).toBe('Sample Agency')
    expect(result.data.website).toBeNull()
    expect(result.data.countryName).toBe('Bangladesh')
    expect(result.data.staffSize).toBe('11-20')
  })

  it('email format', () => {
    expect(errorsFor({ email: 'asha@agency' }).email).toBe(CRM_TRIAL_MESSAGES.email)
    expect(errorsFor({ email: 'asha agency.com' }).email).toBe(CRM_TRIAL_MESSAGES.email)
  })

  it('phone: digits, spaces, brackets and dashes, 7 or more, optional +', () => {
    expect(errorsFor({ phone: '12345' }).phone).toBe(CRM_TRIAL_MESSAGES.phone)
    expect(errorsFor({ phone: '+44 (0)20 7946-0000' }).phone).toBeUndefined()
    expect(errorsFor({ phone: 'call me' }).phone).toBe(CRM_TRIAL_MESSAGES.phone)
  })

  it('website must start https:// when given', () => {
    expect(errorsFor({ website: 'http://agency.com' }).website).toBe(CRM_TRIAL_MESSAGES.website)
    expect(errorsFor({ website: 'agency.com' }).website).toBe(CRM_TRIAL_MESSAGES.website)
    expect(errorsFor({ website: 'https://agency.com' }).website).toBeUndefined()
  })

  it('rejects an unknown country code or staff size', () => {
    expect(errorsFor({ country: 'ZZ' }).country).toBe('Choose your country')
    expect(errorsFor({ size: '1000' }).size).toBe('Choose the number of staff')
  })
})

describe('country list', () => {
  it('English names, sorted, Kosovo included', () => {
    const labels = COUNTRY_OPTIONS.map((c) => c.label)
    expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b, 'en-GB')))
    expect(countryName('GB')).toBe('United Kingdom')
    expect(countryName('XK')).toBe('Kosovo')
  })
})
