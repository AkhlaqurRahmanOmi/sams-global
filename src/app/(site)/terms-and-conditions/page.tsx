import type { Metadata } from 'next'

import { policyMetadata, renderPolicy } from '../_legal/policy-page'

export const dynamic = 'force-static'

export function generateMetadata(): Promise<Metadata> {
  return policyMetadata('terms')
}

export default function TermsAndConditionsPage() {
  return renderPolicy('terms')
}
