import type { Payload, PayloadRequest } from 'payload'

// Seed data moved out of migration 20261210_085619_site_pages (Local API must run after all schema migrations).
export async function sitePages(payload: Payload, req: PayloadRequest): Promise<void> {
  const prevDisableRevalidate = req.context?.disableRevalidate
  if (req.context) {
    req.context.disableRevalidate = true
  }

  try {
    const pagesSeed = [
      {
        key: 'home' as const,
        name: 'Homepage',
        route: '/',
        hero: {
          headline: 'Software for the people who run international recruitment.',
          intro:
            'Practical tools that help universities and recruitment agencies work together with clarity, control and compliance.',
          layout: 'wide' as const,
        },
      },
      {
        key: 'institutions' as const,
        name: 'For institutions',
        route: '/institutions',
        hero: {
          headline: 'Manage the work behind international recruitment',
          intro:
            'Keep track of your agency network, plan recruitment activity and verify commission claims. Start with the part of your operation you want to improve.',
          primary: {
            label: 'Book a demo',
            href: '#book-demo',
          },
          layout: 'narrow' as const,
        },
      },
      {
        key: 'agencies' as const,
        name: 'For agencies',
        route: '/agencies',
        hero: {
          headline: 'Keep track of every student enquiry and application',
          intro:
            'SAMS CRM gives your team one place to see who needs a follow-up, where each application stands and what to do next.',
          primary: {
            label: 'Explore SAMS CRM',
            href: '/products/sams-crm',
          },
          secondary: {
            label: 'Book a CRM demo',
            href: '/contact?type=demo&product=sams-crm',
          },
          layout: 'narrow' as const,
        },
      },
      {
        key: 'pay' as const,
        name: 'SAMS Pay',
        route: '/products/sams-pay',
        hero: {
          headline: 'Verify agent commission with confidence',
          intro:
            'SAMS Pay matches agents’ commission claims against your enrolment data, flags anything that doesn’t match and keeps a record of every decision.',
          layout: 'narrow' as const,
        },
      },
      {
        key: 'manage' as const,
        name: 'SAMS Manage',
        route: '/products/sams-manage',
        hero: {
          headline: 'Manage your agency network',
          intro:
            'SAMS Manage brings agent records, contracts, documents and reviews into one place, so your team can see what’s current and what needs attention.',
          layout: 'narrow' as const,
        },
      },
      {
        key: 'planner' as const,
        name: 'SAMS Planner',
        route: '/products/sams-planner',
        hero: {
          headline: 'Plan recruitment trips and events',
          intro:
            'SAMS Planner helps your team plan trips and events, track costs against budgets and get activity approved before anything is booked.',
          layout: 'narrow' as const,
        },
      },
      {
        key: 'crm' as const,
        name: 'SAMS CRM',
        route: '/products/sams-crm',
        hero: {
          headline: 'Keep track of every student enquiry and application',
          intro:
            'SAMS CRM gives your team one place to see who needs a follow-up, where each application stands and what to do next.',
          layout: 'narrow' as const,
        },
      },
      {
        key: 'programme' as const,
        name: 'Agent Maturity Programme',
        route: '/agent-maturity-programme',
        hero: {
          eyebrow: 'A SAMS Global initiative',
          headline: 'Agent Maturity Programme',
          intro:
            'A structured self-assessment for international student recruitment agencies. It looks at how an agency works across three areas: Visibility, Governance and Digital.',
          primary: {
            label: 'Explore the Agent Maturity Programme',
            href: 'https://agent-maturity-programme.lovable.app/',
          },
          note: 'Opens the programme’s own site in a new tab.',
          layout: 'wide' as const,
        },
      },
      {
        key: 'about' as const,
        name: 'About us',
        route: '/about',
        hero: {
          headline: 'Technology built by people who know international recruitment',
          intro:
            'We connect universities, colleges and education agents through software that makes recruitment more transparent, efficient and compliant. Our products are shaped with the institutions that use them every day.',
          layout: 'wide' as const,
        },
      },
      {
        key: 'events' as const,
        name: 'Events and Insights',
        route: '/events-and-insights',
        hero: {
          headline: 'Events and Insights',
          intro:
            'Upcoming events, write-ups from past events, webinar recordings and articles on international recruitment.',
          layout: 'wide' as const,
        },
      },
      {
        key: 'brochures' as const,
        name: 'Brochures',
        route: '/brochures',
        hero: {
          headline: 'Read more about SAMS',
          intro:
            'Download our brochures to share with colleagues. Tell us who you are and the PDF is yours straight away.',
          layout: 'wide' as const,
        },
      },
      {
        key: 'contact' as const,
        name: 'Contact and Book a demo',
        route: '/contact',
        hero: {
          headline: 'Contact and Book a demo',
          layout: 'wide' as const,
        },
      },
    ]

    for (const page of pagesSeed) {
      const found = await payload.count({
        collection: 'site-pages',
        where: { key: { equals: page.key } },
        req,
      })
      if (found.totalDocs > 0) continue
      await payload.create({
        collection: 'site-pages',
        data: {
          ...page,
          _status: 'published',
        },
        context: { disableRevalidate: true },
        req,
      })
    }
  } finally {
    if (req.context) {
      req.context.disableRevalidate = prevDisableRevalidate
    }
  }
}
