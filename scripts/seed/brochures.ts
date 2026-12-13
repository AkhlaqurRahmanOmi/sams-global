import type { Payload, PayloadRequest } from 'payload'

// Seed data moved out of migration 20261211_094540_brochures (Local API must run after all schema migrations).
export async function brochures(payload: Payload, req: PayloadRequest): Promise<void> {
  req.context = req.context || {}
  const prevDisableRevalidate = req.context.disableRevalidate
  req.context.disableRevalidate = true

  try {
    const productsRes = await payload.find({
      collection: 'products',
      depth: 0,
      limit: 20,
      req,
    })
    const productIdByKey = new Map<string, string>()
    for (const product of productsRes.docs) {
      if (product.key) {
        productIdByKey.set(product.key, product.id)
      }
    }

    const existingBrochures = await payload.find({
      collection: 'brochures',
      depth: 0,
      draft: true,
      limit: 1,
      req,
    })

    if (existingBrochures.totalDocs === 0) {
      const brochuresSeed: Array<{
        slug: string
        productKey?: string
        featured: boolean
        title: string
        description: string
        contents: string[]
        pageCount: number
        edition: string
        sortOrder: number
      }> = [
        {
          slug: 'sams-global',
          featured: true,
          title: 'SAMS Global Business Brochure',
          description:
            'Who we are, how we work and what each of our four products does, with examples from universities and agencies using them.',
          contents: [
            'Our company, vision and credibility',
            'Our approach, services and promise',
            'Our team and development partners',
            'Our products: SAMS Pay, SAMS Manage, SAMS Planner and SAMS CRM',
          ],
          pageCount: 15,
          edition: '2025 edition',
          sortOrder: 10,
        },
        {
          slug: 'sams-pay',
          productKey: 'pay',
          featured: false,
          title: 'SAMS Pay brochure',
          description:
            'How SAMS Pay collects agent claims, checks them against enrolment data and routes them for approval, with the agent portal, security, implementation timeline and FAQs.',
          contents: [
            'How a claim moves through SAMS Pay, from intake to purchase order',
            'Verification and common exceptions',
            'The institution-branded agent portal',
            'Data security, implementation and commercial terms',
            'Frequently asked questions',
          ],
          pageCount: 15,
          edition: 'Product brochure',
          sortOrder: 20,
        },
        {
          slug: 'sams-manage',
          productKey: 'manage',
          featured: false,
          title: 'SAMS Manage 2.0 brochure',
          description:
            'Agent management and governance for institutions: agency records, due diligence, agreements and reviews in one workspace, with an invited Agent Portal. Version 2.0, anticipated release February 2027.',
          contents: [
            'The agency lifecycle, from prospective agency to renewal',
            'Due diligence: from evidence to decision',
            'Contracts, reviews and the Agent Portal',
            'Oversight across teams, and getting started',
          ],
          pageCount: 12,
          edition: 'Version 2.0',
          sortOrder: 30,
        },
        {
          slug: 'sams-planner',
          productKey: 'planner',
          featured: false,
          title: 'SAMS Planner brochure',
          description:
            'Plan recruitment trips, events and agent visits, manage approvals and budgets, and capture market intelligence so you can see what recruitment activity costs and delivers.',
          contents: [
            'The challenge, and what SAMS Planner delivers',
            'Activity planning, approvals and travel risk',
            'Budgets, cost of acquisition and post-activity reporting',
            'Platform, security and who uses it',
          ],
          pageCount: 14,
          edition: 'Product brochure',
          sortOrder: 40,
        },
        {
          slug: 'sams-crm',
          productKey: 'crm',
          featured: false,
          title: 'SAMS CRM brochure',
          description:
            'Lead and application management, sub-agent and student portals, events, visa tracking and email campaigns for recruitment agencies, with support, onboarding and pricing.',
          contents: [
            'Key features and benefits',
            'Data security and support',
            'How onboarding works',
            'Plans and pricing',
          ],
          pageCount: 16,
          edition: '2025 edition',
          sortOrder: 50,
        },
      ]

      for (const item of brochuresSeed) {
        const productId = item.productKey ? productIdByKey.get(item.productKey) : undefined
        await payload.create({
          collection: 'brochures',
          data: {
            slug: item.slug,
            ...(productId ? { product: productId } : {}),
            featured: item.featured,
            title: item.title,
            description: item.description,
            contents: item.contents.map((text) => ({ text })),
            pageCount: item.pageCount,
            edition: item.edition,
            version: 1,
            sortOrder: item.sortOrder,
            _status: 'published',
          },
          context: { disableRevalidate: true, clearingFeatured: true },
          req,
        })
      }
    }

    const eventsPageRes = await payload.find({
      collection: 'site-pages',
      depth: 0,
      limit: 1,
      where: {
        key: {
          equals: 'events',
        },
      },
      req,
    })

    const eventsDoc = eventsPageRes.docs[0]
    if (eventsDoc) {
      await payload.update({
        collection: 'site-pages',
        id: eventsDoc.id,
        data: {
          events: {
            tabs: {
              upcoming: {
                label: 'Upcoming events',
                shortLabel: 'Upcoming',
                heading: 'Upcoming events',
                intro: '',
                empty:
                  'No events are scheduled right now. New dates, including webinars, appear here as soon as they are confirmed.',
              },
              past: {
                label: 'Past events',
                shortLabel: 'Past events',
                heading: 'Past events',
                intro:
                  'Conferences, Live Labs, roundtables and events we attended, with write-ups.',
                empty: 'No past events yet.',
              },
              webinars: {
                label: 'Webinars',
                shortLabel: 'Webinars',
                heading: 'Webinars',
                intro:
                  'Past webinars, newest first, with write-ups and recordings where available.',
                empty:
                  'No past webinars yet. Upcoming webinars are listed under Upcoming events.',
              },
              articles: {
                label: 'Articles',
                shortLabel: 'Articles',
                heading: 'Articles',
                intro: 'Articles on international recruitment and agent management.',
                empty: 'No articles yet.',
              },
            },
            emptyCta: 'Ask about upcoming events',
          },
          _status: 'published',
        },
        context: { disableRevalidate: true },
        req,
      })
    }

    const brochuresPageRes = await payload.find({
      collection: 'site-pages',
      depth: 0,
      limit: 1,
      where: {
        key: {
          equals: 'brochures',
        },
      },
      req,
    })

    const brochuresDoc = brochuresPageRes.docs[0]
    if (brochuresDoc) {
      await payload.update({
        collection: 'site-pages',
        id: brochuresDoc.id,
        data: {
          brochures: {
            featuredLabel: 'Featured',
            groups: {
              institutions: {
                heading: 'For institutions',
                intro: 'SAMS Pay, SAMS Manage and SAMS Planner for universities and colleges.',
              },
              agencies: {
                heading: 'For agencies',
                intro: 'SAMS CRM for education agencies and their counsellors.',
              },
            },
            emptyOne:
              'The {name} brochure is on its way. In the meantime, the SAMS Global brochure covers it.',
            emptyMany:
              'Brochures for {names} are on their way. In the meantime, the SAMS Global brochure covers all of them.',
            formHeading: 'Download the brochure',
            formIntro: 'Tell us who you are and the PDF is yours straight away. All fields are required.',
            submitLabel: 'Get the brochure',
            privacyNote:
              'We’ll use these details to record your download and may follow up about SAMS. You can opt out at any time.',
            successHeading: 'Your brochure is ready',
            successText:
              'Download it below. We’ve also noted your request so the team can follow up if you’d like a demo.',
            noFileText:
              'This brochure PDF is currently being finalised. Tell us what you need and our team will send it directly.',
          },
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
