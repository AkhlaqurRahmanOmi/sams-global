import { POLICY_SOURCE, type PolicyKey } from '@/content/policies'

export type { PolicyKey }

export interface PolicyInfo {
  key: PolicyKey
  slug: string
  name: string
  route: string
}

export const POLICIES: readonly PolicyInfo[] = [
  {
    key: 'terms',
    slug: 'terms-and-conditions',
    name: 'Terms and Conditions',
    route: '/terms-and-conditions/',
  },
  {
    key: 'privacy',
    slug: 'privacy-policy',
    name: 'Privacy Policy',
    route: '/privacy-policy/',
  },
  {
    key: 'dpa',
    slug: 'data-processing-agreement',
    name: 'Data Processing Agreement',
    route: '/data-processing-agreement/',
  },
  {
    key: 'security',
    slug: 'data-security',
    name: 'Data Security',
    route: '/data-security/',
  },
] as const

export function getPolicyInfo(key: PolicyKey): PolicyInfo {
  const found = POLICIES.find((policy) => policy.key === key)
  if (!found) {
    throw new Error(`Unknown policy key: ${key}`)
  }
  return found
}

export function getPolicySource(key: PolicyKey): string {
  return POLICY_SOURCE[key]
}
