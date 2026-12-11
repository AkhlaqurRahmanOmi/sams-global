import type { Metadata } from 'next'

import {
  buildContactMetadata,
  ContactRouteView,
  type ContactSearchParams,
} from '../contact/ContactRoute'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<ContactSearchParams>
}): Promise<Metadata> {
  return buildContactMetadata('book-a-demo', await searchParams)
}

export default async function BookADemoPage({
  searchParams,
}: {
  searchParams: Promise<ContactSearchParams>
}) {
  return <ContactRouteView route="book-a-demo" searchParams={await searchParams} />
}
