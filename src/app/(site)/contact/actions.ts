'use server'

import { headers } from 'next/headers'

import { resolveType } from '@/lib/contact/params'
import {
  extractClientIp,
  hashIp,
  isOverLimit,
  rateLimitWindowStart,
} from '@/lib/contact/rate-limit'
import type { ContactActionState, ContactFormValues, ContactRoute } from '@/lib/contact/types'
import { validateContact } from '@/lib/contact/validate'
import { getPayloadClient } from '@/lib/payload'
import { getSiteShell } from '@/lib/site-shell'

function readString(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

function readProducts(formData: FormData): string[] {
  return formData
    .getAll('products')
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)
}

function firstNameFrom(name: string): string {
  const first = name.trim().split(/\s+/)[0]
  return first ?? ''
}

function resolvePage(raw: string): ContactRoute {
  return raw === 'book-a-demo' ? 'book-a-demo' : 'contact'
}

export async function submitContact(
  _prevState: ContactActionState,
  formData: FormData,
): Promise<ContactActionState> {
  const page = resolvePage(readString(formData, 'page'))
  const routeDefault = page === 'book-a-demo' ? 'demo' : 'enquiry'
  const type = resolveType(readString(formData, 'type'), routeDefault)

  const values: ContactFormValues = {
    name: readString(formData, 'name'),
    email: readString(formData, 'email'),
    organisation: readString(formData, 'organisation'),
    orgType: readString(formData, 'orgType'),
    role: readString(formData, 'role'),
    products: readProducts(formData),
    product: readString(formData, 'product'),
    message: readString(formData, 'message'),
  }

  const honeypot = readString(formData, 'website').trim()
  if (honeypot.length > 0) {
    return {
      status: 'sent',
      firstName: firstNameFrom(values.name),
      products: [],
      email: values.email.trim(),
    }
  }

  try {
    const shell = await getSiteShell()
    const allProducts = [
      ...shell.productsByAudience.institutions,
      ...shell.productsByAudience.agencies,
    ]
    const productByKey = new Map(allProducts.map((product) => [product.key, product]))

    const validated = validateContact(type, values, Array.from(productByKey.keys()))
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
      collection: 'submissions',
      overrideAccess: true,
      where: {
        and: [
          {
            ipHash: {
              equals: ipHash,
            },
          },
          {
            createdAt: {
              greater_than_equal: rateLimitWindowStart(),
            },
          },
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

    const productDocs = validated.data.products
      .map((key) => productByKey.get(key))
      .filter((product): product is NonNullable<typeof product> => Boolean(product))

    await payload.create({
      collection: 'submissions',
      overrideAccess: true,
      data: {
        type: validated.data.type,
        name: validated.data.name,
        email: validated.data.email,
        organisation: validated.data.organisation,
        orgType: validated.data.orgType ?? null,
        role: validated.data.role ?? null,
        products: productDocs.map((product) => product.id),
        message: validated.data.message ?? null,
        page,
        ipHash,
      },
    })

    return {
      status: 'sent',
      firstName: firstNameFrom(validated.data.name),
      products: productDocs.map((product) => product.name),
      email: validated.data.email,
    }
  } catch (error) {
    console.error('Contact submission failed', error)
    return {
      status: 'error',
      message:
        'Something went wrong sending your request. Please try again or contact us directly.',
      values,
    }
  }
}
