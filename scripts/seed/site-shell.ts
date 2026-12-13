import type { Payload, PayloadRequest } from 'payload'

// Seed data moved out of migration 20261210_081712_site_shell (Local API must run after all schema migrations).
export async function siteShell(payload: Payload, req: PayloadRequest): Promise<void> {
  const prevDisableRevalidate = req.context?.disableRevalidate
  req.context = { ...req.context, disableRevalidate: true }
  try {
    const productsSeed = [
      {
        key: 'manage',
        slug: 'sams-manage',
        name: 'SAMS Manage',
        audience: 'institutions' as const,
        task: 'Manage your agency network',
        navOrder: 1,
        accent: {
          main: '#1F70B7',
          text: '#1F70B7',
          tint: '#EDF4FB',
          line: '#C4DAEF',
          on: '#FFFFFF',
        },
      },
      {
        key: 'planner',
        slug: 'sams-planner',
        name: 'SAMS Planner',
        audience: 'institutions' as const,
        task: 'Plan trips and events',
        navOrder: 2,
        accent: {
          main: '#E89300',
          text: '#8A5300',
          tint: '#FDF5E6',
          line: '#F2D8A6',
          on: '#162C35',
        },
      },
      {
        key: 'pay',
        slug: 'sams-pay',
        name: 'SAMS Pay',
        audience: 'institutions' as const,
        task: 'Verify agent commission',
        navOrder: 3,
        accent: {
          main: '#6C4DAB',
          text: '#6C4DAB',
          tint: '#F3EFF9',
          line: '#D9CEEE',
          on: '#FFFFFF',
        },
      },
      {
        key: 'crm',
        slug: 'sams-crm',
        name: 'SAMS CRM',
        audience: 'agencies' as const,
        task: 'Keep track of every student enquiry and application',
        navOrder: 4,
        accent: {
          main: '#F88000',
          text: '#9C4C00',
          tint: '#FEF2E6',
          line: '#F6D2AC',
          on: '#162C35',
        },
      },
    ]

    for (const product of productsSeed) {
      const found = await payload.count({
        collection: 'products',
        where: { key: { equals: product.key } },
        req,
      })
      if (found.totalDocs > 0) continue
      await payload.create({
        collection: 'products',
        // Draft: later required fields (06-product-pages) are filled and published by the product-pages step.
        draft: true,
        data: {
          ...product,
          _status: 'draft',
        } as never,
        context: { disableRevalidate: true },
        req,
      })
    }

    await payload.updateGlobal({
      slug: 'site-settings',
      data: {
        companyName: 'SAMS Global Solutions Ltd',
        addressLines: [
          { line: 'The Work Station, 15 Paternoster Row' },
          { line: 'Sheffield S1 2BX' },
        ],
        registration: 'Registered in England & Wales',
        email: 'contact@samsglobal.co.uk',
        phone: '+44 (0) 114 272 5444',
        phoneHref: 'tel:+441142725444',
        social: [
          { label: 'LinkedIn', href: 'https://www.linkedin.com/company/sams-global/' },
          { label: 'Facebook', href: 'https://www.facebook.com/samsglobal.co.uk' },
          { label: 'YouTube', href: 'https://www.youtube.com/@SAMSGlobalSolutions' },
        ],
        demoHref: '/book-a-demo',
      },
      context: { disableRevalidate: true },
      req,
    })

    await payload.updateGlobal({
      slug: 'navigation',
      data: {
        main: [
          { label: 'Home', href: '/', productMenu: 'none' },
          {
            label: 'For institutions',
            href: '/institutions',
            productMenu: 'institutions',
            menuHeading: 'Products for institutions',
          },
          {
            label: 'For agencies',
            href: '/agencies',
            productMenu: 'agencies',
            menuHeading: 'Products for agencies',
          },
          { label: 'About', href: '/about', productMenu: 'none' },
          { label: 'Events & Insights', href: '/events-and-insights', productMenu: 'none' },
          { label: 'Brochures', href: '/brochures', productMenu: 'none' },
          { label: 'Contact', href: '/contact?type=enquiry', productMenu: 'none' },
        ],
        footerColumns: [
          {
            heading: 'For institutions',
            headingHref: '/institutions',
            productAudience: 'institutions',
            links: [],
          },
          {
            heading: 'For agencies',
            headingHref: '/agencies',
            productAudience: 'agencies',
            links: [
              {
                label: 'Agent Maturity Programme',
                href: '/agent-maturity-programme#for-agencies',
              },
            ],
          },
          {
            heading: 'Company',
            productAudience: 'none',
            links: [
              { label: 'About us', href: '/about' },
              { label: 'Our partners', href: '/about#our-partners' },
              { label: 'Events & Insights', href: '/events-and-insights' },
              { label: 'Webinars', href: '/events-and-insights?tab=webinars' },
              { label: 'Articles', href: '/events-and-insights?tab=articles' },
              { label: 'Brochures', href: '/brochures' },
              { label: 'Contact', href: '/contact?type=enquiry' },
            ],
          },
        ],
        legal: [
          { label: 'Terms & Conditions', href: '/terms-and-conditions/' },
          { label: 'Privacy Policy', href: '/privacy-policy/' },
          { label: 'Data Processing Agreement', href: '/data-processing-agreement/' },
          { label: 'Data Security', href: '/data-security/' },
        ],
      },
      context: { disableRevalidate: true },
      req,
    })
  } finally {
    if (req.context) {
      req.context.disableRevalidate = prevDisableRevalidate
    }
  }
}
