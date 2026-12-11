import { describe, expect, it } from 'vitest'

import { resolveProduct, resolveType } from '@/lib/contact/params'
import {
  extractClientIp,
  hashIp,
  isOverLimit,
  RATE_LIMIT_MAX,
  RATE_LIMIT_WINDOW_MS,
  rateLimitWindowStart,
} from '@/lib/contact/rate-limit'
import { FIELD_LIMITS } from '@/lib/contact/types'
import { validateContact } from '@/lib/contact/validate'

const PRODUCT_OPTIONS = [
  { key: 'pay', slug: 'sams-pay' },
  { key: 'manage', slug: 'sams-manage' },
  { key: 'planner', slug: 'sams-planner' },
  { key: 'crm', slug: 'sams-crm' },
]

const PRODUCT_KEYS = PRODUCT_OPTIONS.map((p) => p.key)

describe('contact params helpers', () => {
  it('resolves valid contact types and falls back to route default on unknown values', () => {
    expect(resolveType('demo', 'enquiry')).toBe('demo')
    expect(resolveType('brochure', 'enquiry')).toBe('brochure')
    expect(resolveType('enquiry', 'demo')).toBe('enquiry')
    expect(resolveType('programme', 'demo')).toBe('programme')
    expect(resolveType('nope', 'enquiry')).toBe('enquiry')
    expect(resolveType('nope', 'demo')).toBe('demo')
    expect(resolveType(undefined, 'demo')).toBe('demo')
    expect(resolveType(['brochure', 'demo'], 'enquiry')).toBe('brochure')
  })

  it('resolves known product slugs to keys and ignores unknown slugs', () => {
    expect(resolveProduct('sams-pay', PRODUCT_OPTIONS)).toBe('pay')
    expect(resolveProduct('sams-crm', PRODUCT_OPTIONS)).toBe('crm')
    expect(resolveProduct('unknown-product', PRODUCT_OPTIONS)).toBeNull()
    expect(resolveProduct('', PRODUCT_OPTIONS)).toBeNull()
    expect(resolveProduct(undefined, PRODUCT_OPTIONS)).toBeNull()
  })
})

describe('contact rate-limit helpers', () => {
  it('hashes IP deterministically with secret and does not leak raw IP', () => {
    const hashA = hashIp('203.0.113.10', 'secret-1')
    const hashB = hashIp('203.0.113.10', 'secret-1')
    const hashOtherSecret = hashIp('203.0.113.10', 'secret-2')

    expect(hashA).toBe(hashB)
    expect(hashA).not.toBe(hashOtherSecret)
    expect(hashA).not.toContain('203.0.113.10')
    expect(hashA).toHaveLength(64)
  })

  it('allows up to 5 submissions and blocks the 6th within 10 minutes', () => {
    expect(RATE_LIMIT_MAX).toBe(5)
    expect(RATE_LIMIT_WINDOW_MS).toBe(600_000)
    expect(isOverLimit(0)).toBe(false)
    expect(isOverLimit(4)).toBe(false)
    expect(isOverLimit(5)).toBe(true)
    expect(isOverLimit(6)).toBe(true)
  })

  it('extracts first x-forwarded-for IP or falls back to x-real-ip', () => {
    const h1 = new Headers({ 'x-forwarded-for': '198.51.100.1, 10.0.0.1', 'x-real-ip': '10.0.0.2' })
    expect(extractClientIp(h1)).toBe('198.51.100.1')

    const h2 = new Headers({ 'x-real-ip': '198.51.100.9' })
    expect(extractClientIp(h2)).toBe('198.51.100.9')

    expect(extractClientIp(new Headers())).toBe('unknown')
    expect(rateLimitWindowStart(1_000_000)).toBe(new Date(400_000).toISOString())
  })
})

describe('validateContact', () => {
  it('requires name, email, and organisation on all types and message on enquiry', () => {
    const demoResult = validateContact('demo', {}, PRODUCT_KEYS)
    expect(demoResult.ok).toBe(false)
    if (!demoResult.ok) {
      expect(demoResult.errors).toEqual({
        name: 'Please enter your full name.',
        email: 'Please enter your work email.',
        organisation: 'Please enter your organisation.',
      })
    }

    const enquiryResult = validateContact(
      'enquiry',
      { name: 'Jane Doe', email: 'jane@uni.ac.uk', organisation: 'Leeds Uni' },
      PRODUCT_KEYS,
    )
    expect(enquiryResult.ok).toBe(false)
    if (!enquiryResult.ok) {
      expect(enquiryResult.errors).toEqual({
        message: 'Please enter your question.',
      })
    }
  })

  it('validates email format and field max lengths', () => {
    const badEmail = validateContact(
      'brochure',
      { name: 'Jane', email: 'not-an-email', organisation: 'Uni' },
      PRODUCT_KEYS,
    )
    expect(badEmail.ok).toBe(false)
    if (!badEmail.ok) {
      expect(badEmail.errors.email).toBe('Please enter a valid email address.')
    }

    const tooLong = validateContact(
      'demo',
      {
        name: 'a'.repeat(FIELD_LIMITS.name + 1),
        email: 'a'.repeat(FIELD_LIMITS.email) + '@x.com',
        organisation: 'b'.repeat(FIELD_LIMITS.organisation + 1),
        role: 'c'.repeat(FIELD_LIMITS.role + 1),
        message: 'd'.repeat(FIELD_LIMITS.message + 1),
      },
      PRODUCT_KEYS,
    )
    expect(tooLong.ok).toBe(false)
    if (!tooLong.ok) {
      expect(tooLong.errors.name).toBeDefined()
      expect(tooLong.errors.email).toBeDefined()
      expect(tooLong.errors.organisation).toBeDefined()
      expect(tooLong.errors.role).toBeDefined()
      expect(tooLong.errors.message).toBeDefined()
    }
  })

  it('accepts only known product keys and valid org types', () => {
    const unknownProducts = validateContact(
      'demo',
      {
        name: 'Jane',
        email: 'jane@uni.ac.uk',
        organisation: 'Uni',
        products: ['pay', 'fake'],
        orgType: 'invalid-org' as never,
      },
      PRODUCT_KEYS,
    )
    expect(unknownProducts.ok).toBe(false)
    if (!unknownProducts.ok) {
      expect(unknownProducts.errors.products).toBeDefined()
      expect(unknownProducts.errors.orgType).toBeDefined()
    }

    const unknownBrochureProduct = validateContact(
      'brochure',
      {
        name: 'Jane',
        email: 'jane@uni.ac.uk',
        organisation: 'Uni',
        product: 'fake',
      },
      PRODUCT_KEYS,
    )
    expect(unknownBrochureProduct.ok).toBe(false)
    if (!unknownBrochureProduct.ok) {
      expect(unknownBrochureProduct.errors.product).toBeDefined()
    }
  })

  it('normalizes valid submissions across all four types', () => {
    const demo = validateContact(
      'demo',
      {
        name: '  Jane Doe  ',
        email: ' jane@uni.ac.uk ',
        organisation: ' University of Leeds ',
        orgType: 'institution',
        role: ' Head of Admissions ',
        products: ['pay', 'manage', 'pay'],
        message: 'Interested in commission checks.',
      },
      PRODUCT_KEYS,
    )
    expect(demo).toEqual({
      ok: true,
      data: {
        type: 'demo',
        name: 'Jane Doe',
        email: 'jane@uni.ac.uk',
        organisation: 'University of Leeds',
        orgType: 'institution',
        role: 'Head of Admissions',
        products: ['pay', 'manage'],
        message: 'Interested in commission checks.',
      },
    })

    const brochure = validateContact(
      'brochure',
      {
        name: 'Jane Doe',
        email: 'jane@uni.ac.uk',
        organisation: 'University of Leeds',
        product: 'crm',
      },
      PRODUCT_KEYS,
    )
    expect(brochure).toEqual({
      ok: true,
      data: {
        type: 'brochure',
        name: 'Jane Doe',
        email: 'jane@uni.ac.uk',
        organisation: 'University of Leeds',
        products: ['crm'],
      },
    })
  })
})
