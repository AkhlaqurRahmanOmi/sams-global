'use server'

import { headers } from 'next/headers'

import {
  extractClientIp,
  hashIp,
  isOverLimit,
  rateLimitWindowStart,
} from '@/lib/contact/rate-limit'
import {
  CRM_TRIAL_HONEYPOT,
  CRM_TRIAL_LIMIT_MESSAGE,
  CRM_TRIAL_SAVE_ERROR,
  type CrmTrialActionState,
  type CrmTrialValues,
} from '@/lib/crm-trial/fields'
import { cleanSource } from '@/lib/crm-trial/source'
import { validateCrmTrial } from '@/lib/crm-trial/validate'
import { getPayloadClient } from '@/lib/payload'

/**
 * SAMS CRM free-trial request (spec 18, CT-6 to CT-10). Stores one `crm-trials` row; sends nothing and
 * creates no account (Q-CRM-1). The confirmation is returned only after the row is stored.
 */

function read(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

function readValues(formData: FormData): CrmTrialValues {
  return {
    agency: read(formData, 'agency'),
    city: read(formData, 'city'),
    country: read(formData, 'country'),
    size: read(formData, 'size'),
    website: read(formData, 'website'),
    first: read(formData, 'first'),
    last: read(formData, 'last'),
    title: read(formData, 'title'),
    email: read(formData, 'email'),
    phone: read(formData, 'phone'),
    terms: formData.get('terms') === 'on',
  }
}

export async function submitCrmTrial(
  _prev: CrmTrialActionState,
  formData: FormData,
): Promise<CrmTrialActionState> {
  const values = readValues(formData)

  // Honeypot (CT-7): a bot gets the normal confirmation and nothing is stored.
  if (read(formData, CRM_TRIAL_HONEYPOT).trim()) {
    return {
      status: 'sent',
      firstName: values.first.trim(),
      agency: values.agency.trim(),
      email: values.email.trim(),
    }
  }

  const validated = validateCrmTrial(values)
  if (!validated.ok) {
    return { status: 'invalid', errors: validated.errors, values }
  }

  try {
    const ipHash = hashIp(extractClientIp(await headers()), process.env.PAYLOAD_SECRET ?? '')
    const payload = await getPayloadClient()

    const { totalDocs } = await payload.count({
      collection: 'crm-trials',
      overrideAccess: true,
      where: {
        and: [
          { ipHash: { equals: ipHash } },
          { createdAt: { greater_than_equal: rateLimitWindowStart() } },
        ],
      },
    })
    if (isOverLimit(totalDocs)) {
      return { status: 'limited', message: CRM_TRIAL_LIMIT_MESSAGE, values }
    }

    const data = validated.data
    await payload.create({
      collection: 'crm-trials',
      overrideAccess: true,
      data: {
        status: 'new',
        agency: data.agency,
        city: data.city,
        country: data.country,
        countryName: data.countryName,
        staffSize: data.staffSize,
        website: data.website,
        firstName: data.firstName,
        lastName: data.lastName,
        jobTitle: data.jobTitle,
        email: data.email,
        phone: data.phone,
        termsAcceptedAt: new Date().toISOString(),
        source: cleanSource(read(formData, 'src')),
        ipHash,
      },
    })

    return { status: 'sent', firstName: data.firstName, agency: data.agency, email: data.email }
  } catch (error) {
    console.error('CRM trial request failed', error)
    return { status: 'error', message: CRM_TRIAL_SAVE_ERROR, values }
  }
}
