import type { NextConfig } from 'next'

export const redirects: NextConfig['redirects'] = async () => {
  const internetExplorerRedirect = {
    destination: '/ie-incompatible.html',
    has: [
      {
        type: 'header' as const,
        key: 'user-agent',
        value: '(.*Trident.*)', // all ie browsers
      },
    ],
    permanent: false,
    source: '/:path((?!ie-incompatible.html$).*)', // all pages except the incompatibility page
  }

  // Spec 20 CF-14: temporary, until our own Agent Maturity Programme pages are ready (Q-10).
  const agentMaturityRedirect = {
    destination: 'https://agent-maturity-programme.lovable.app/',
    permanent: false,
    source: '/agent-maturity-programme/',
  }

  return [internetExplorerRedirect, agentMaturityRedirect]
}
