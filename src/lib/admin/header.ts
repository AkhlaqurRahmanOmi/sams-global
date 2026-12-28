/**
 * Admin header metadata (spec 19, AD-S1, AD-S6, Q-AD-1). Pure: no Payload imports.
 */

export const DEMO_BANNER_TEXT = 'Development build: sign-in is still required.'

export type ViewLink = {
  label: string
  href: string
}

export type HeaderInput = {
  collectionSlug?: string | null
  globalSlug?: string | null
  segments?: readonly string[] | null
  nodeEnv?: string | undefined
}

export type HeaderState = {
  showDemo: boolean
  viewLink: ViewLink
}

const VIEW_BY_TARGET: Record<string, ViewLink> = {
  'product-previews': { label: 'View live site', href: '/' },
  'preview-cards': { label: 'View live site', href: '/' },
  statistics: { label: 'View website', href: '/' },
  'placement-slots': { label: 'View live site', href: '/' },
  'homepage-feature': { label: 'View live site', href: '/' },
  'about-partners': { label: 'View About page', href: '/about/' },
  organisations: { label: 'View About page', href: '/about/' },
  testimonials: { label: 'View What our Partners Say', href: '/what-our-partners-say/' },
  'testimonial-order': { label: 'View What our Partners Say', href: '/what-our-partners-say/' },
  'calculator-enquiries': {
    label: 'View the calculator',
    href: '/products/sams-pay/savings-calculator/',
  },
  'calculator-settings': {
    label: 'View the calculator',
    href: '/products/sams-pay/savings-calculator/',
  },
  events: { label: 'View website', href: '/events-and-insights/' },
  brochures: { label: 'View website', href: '/brochures/' },
  'brochure-files': { label: 'View website', href: '/brochures/' },
  'brochure-requests': { label: 'View website', href: '/brochures/' },
  'crm-pricing': { label: 'View website', href: '/products/sams-crm/pricing/' },
}

const DEFAULT_VIEW_LINK: ViewLink = { label: 'View website', href: '/' }

export function buildHeaderState({
  collectionSlug,
  globalSlug,
  segments,
  nodeEnv = process.env.NODE_ENV,
}: HeaderInput = {}): HeaderState {
  const firstSegment = segments?.[0] ?? null
  const key = collectionSlug || globalSlug || firstSegment || ''
  return {
    showDemo: nodeEnv !== 'production',
    viewLink: VIEW_BY_TARGET[key] ?? DEFAULT_VIEW_LINK,
  }
}
