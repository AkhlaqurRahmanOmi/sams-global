import type { Metadata } from 'next'

import { buildContactMetadata, ContactRouteView, type ContactSearchParams } from './ContactRoute'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<ContactSearchParams>
}): Promise<Metadata> {
  return buildContactMetadata('contact', await searchParams)
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<ContactSearchParams>
}) {
  return <ContactRouteView route="contact" searchParams={await searchParams} />
}
