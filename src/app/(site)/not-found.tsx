import type { Metadata } from 'next'

import { ErrorState } from '@/components/organisms/ErrorState'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <ErrorState
      code="404"
      eyebrow="Error 404"
      heading="We can't find that page"
      links={[
        { label: 'Back to home', href: '/' },
        { label: 'Contact us', href: '/contact/' },
      ]}
      suggestions={[
        {
          title: 'For institutions',
          text: 'Agent management, commission and partner tools for universities and colleges.',
          href: '/institutions/',
          linkLabel: 'See products',
        },
        {
          title: 'For agencies',
          text: 'Software that helps recruitment agencies manage students and applications.',
          href: '/agencies/',
          linkLabel: 'See products',
        },
        {
          title: 'Events and insights',
          text: 'Upcoming events, webinars, write-ups and articles.',
          href: '/events-and-insights/',
          linkLabel: 'View events',
        },
        {
          title: 'Brochures',
          text: 'Download a brochure for any SAMS product.',
          href: '/brochures/',
          linkLabel: 'Get a brochure',
        },
      ]}
      suggestionsHeading="Popular pages"
      text="The page may have moved, or the link may be wrong. Try one of the pages below, or get in touch."
    />
  )
}
