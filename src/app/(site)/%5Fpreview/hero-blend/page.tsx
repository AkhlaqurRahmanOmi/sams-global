import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { HeroBlend } from '@/components/organisms/HeroBlend'
import { getPageHero } from '@/lib/hero'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'HeroBlend preview — SAMS Global',
  robots: { index: false, follow: false },
}

export default async function HeroBlendPreviewPage() {
  if (process.env.NODE_ENV === 'production') {
    notFound()
  }

  const hero = (await getPageHero('programme')) ?? {
    key: 'programme',
    name: 'Agent Maturity Programme',
    route: '/agent-maturity-programme',
    eyebrow: 'A SAMS Global initiative',
    headline: 'Agent Maturity Programme',
    intro:
      'A structured self-assessment for international student recruitment agencies. It looks at how an agency works across three areas: Visibility, Governance and Digital.',
    primary: {
      label: 'Explore the Agent Maturity Programme',
      href: 'https://agent-maturity-programme.lovable.app/',
    },
    secondary: null,
    desktopImage: null,
    phoneImage: null,
    crop: { x: 50, y: 50, zoom: 1 },
    note: 'Opens the programme’s own site in a new tab.',
    layout: 'wide',
  }

  return <HeroBlend hero={hero} titleId="preview-hero-blend-title" />
}
