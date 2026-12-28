'use server'

import { headers } from 'next/headers'

import { BROCHURE_TOKEN_TTL_MS, signDownloadToken } from '@/lib/brochures/token'
import {
  type BrochureActionState,
  type BrochureFormValues,
  validateBrochureRequest,
} from '@/lib/brochures/validate'
import { getBrochureBySlug } from '@/lib/brochures-data'
import {
  extractClientIp,
  hashIp,
  isOverLimit,
  rateLimitWindowStart,
} from '@/lib/contact/rate-limit'
import { getPayloadClient } from '@/lib/payload'

function readString(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

function firstNameFrom(name: string): string {
  return name.trim().split(/\s+/)[0] ?? ''
}

export async function requestBrochure(
  _prevState: BrochureActionState,
  formData: FormData,
): Promise<BrochureActionState> {
  const slug = readString(formData, 'slug').trim().toLowerCase()

  const values: BrochureFormValues = {
    name: readString(formData, 'name'),
    email: readString(formData, 'email'),
    organisation: readString(formData, 'organisation'),
  }

  const honeypot = readString(formData, 'website').trim()
  if (honeypot.length > 0) {
    return {
      status: 'sent',
      firstName: firstNameFrom(values.name),
      downloadUrl: '',
      sizeLabel: '',
    }
  }

  try {
    const brochure = slug ? await getBrochureBySlug(slug) : null
    if (!brochure || !brochure.hasFile) {
      return {
        status: 'unavailable',
        message: 'This brochure PDF is not available for download right now.',
        values,
      }
    }

    const validated = validateBrochureRequest(values)
    if (!validated.ok) {
      return {
        status: 'invalid',
        errors: validated.errors,
        values,
      }
    }

    const requestHeaders = await headers()
    const ip = extractClientIp(requestHeaders)
    const secret = process.env.PAYLOAD_SECRET ?? ''
    const ipHash = hashIp(ip, secret)

    const payload = await getPayloadClient()
    const { totalDocs } = await payload.count({
      collection: 'brochure-requests',
      overrideAccess: true,
      where: {
        and: [
          { ipHash: { equals: ipHash } },
          { createdAt: { greater_than_equal: rateLimitWindowStart() } },
        ],
      },
    })

    if (isOverLimit(totalDocs)) {
      return {
        status: 'limited',
        message:
          'You have sent several requests recently. Please wait a few minutes or contact us directly.',
        values,
      }
    }

    const created = await payload.create({
      collection: 'brochure-requests',
      overrideAccess: true,
      data: {
        brochure: brochure.id,
        slug: brochure.slug,
        version: brochure.version,
        name: validated.data.name,
        email: validated.data.email.toLowerCase(),
        organisation: validated.data.organisation,
        ipHash,
      },
    })

    const token = signDownloadToken(
      {
        requestId: created.id,
        slug: brochure.slug,
        expiresAt: Date.now() + BROCHURE_TOKEN_TTL_MS,
      },
      secret,
    )

    return {
      status: 'sent',
      firstName: firstNameFrom(validated.data.name),
      downloadUrl: `/brochures/${brochure.slug}/download/?token=${encodeURIComponent(token)}`,
      sizeLabel: brochure.fileSizeLabel,
    }
  } catch (error) {
    console.error('Brochure request failed', error)
    return {
      status: 'error',
      message: 'Something went wrong preparing your brochure. Please try again.',
      values,
    }
  }
}
