import type { Metadata } from 'next'

import { JsonLd } from '@/components/atoms/JsonLd'
import { CtaBand } from '@/components/organisms/CtaBand'
import { PartnersSay } from '@/components/organisms/PartnersSay'
import { breadcrumbList } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/page-metadata'
import { getPublishedTestimonials } from '@/lib/testimonials'
import { PARTNERS_SAY_PATH } from '@/lib/testimonials/routes'

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({
    path: PARTNERS_SAY_PATH,
    title: 'What our Partners Say',
    description:
      'Universities using SAMS, in their own words: video testimonials and quotes from the teams using SAMS Pay and SAMS CRM.',
  })
}

/** Spec 19 Stage G (`Testimonials.dc.html`). Same published rows as About (FR-TS-1). */
export default async function WhatOurPartnersSayPage() {
  const testimonials = await getPublishedTestimonials()

  const breadcrumbSchema = breadcrumbList([
    { name: 'Home', url: '/' },
    { name: 'About', url: '/about/' },
    { name: 'What our Partners Say', url: PARTNERS_SAY_PATH },
  ])

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <PartnersSay testimonials={testimonials} />
      <CtaBand
        button={{ href: '/book-a-demo/', label: 'Book a demo' }}
        heading="Want to talk to one of our partners?"
        headingId="partners-say-closing-title"
        text="We’re happy to put you in touch with an institution already using SAMS."
        variant="teal"
      />
    </>
  )
}
