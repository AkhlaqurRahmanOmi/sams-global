import type { Payload, PayloadRequest } from 'payload'

// Seed data moved out of migration 20261211_091957_about_partners (Local API must run after all schema migrations).
export async function aboutPartners(payload: Payload, req: PayloadRequest): Promise<void> {
  req.context = req.context || {}
  const prevDisableRevalidate = req.context.disableRevalidate
  req.context.disableRevalidate = true

  try {
    const organisationsSeed: Array<{
      name: string
      kind: 'university' | 'agency' | 'sector-body'
      website?: string
      description?: string
    }> = [
      { name: 'Keele University', kind: 'university' },
      { name: 'University of Essex', kind: 'university' },
      { name: 'University of Lancashire', kind: 'university' },
      { name: 'University of Leeds', kind: 'university' },
      { name: 'University of Sheffield', kind: 'university' },
      { name: 'University of Southampton', kind: 'university' },
      { name: 'University of Westminster', kind: 'university' },
      { name: 'UWE Bristol', kind: 'university' },
      { name: 'University of Dundee', kind: 'university' },
      { name: 'University of York', kind: 'university' },
      { name: 'University of Huddersfield', kind: 'university' },
      {
        name: 'ICEF',
        kind: 'sector-body',
        website: 'https://www.icef.com/',
        description:
          'Through ICEF events and training we meet agents, institutions and sector bodies, show SAMS CRM, SAMS Manage and SAMS Pay, and keep close to the challenges recruitment teams face. Together we encourage more professional, transparent recruitment.',
      },
      {
        name: 'TransferMate',
        kind: 'sector-body',
        website: 'https://www.transfermate.com/',
        description:
          'TransferMate’s cross-border payment network supports secure, transparent and efficient payments between universities and their recruitment partners, strengthening the infrastructure behind international recruitment.',
      },
    ]

    const orgIdByName = new Map<string, string>()

    for (const org of organisationsSeed) {
      const existing = await payload.find({
        collection: 'organisations',
        depth: 0,
        limit: 1,
        where: { name: { equals: org.name } },
        req,
      })

      if (existing.docs[0]) {
        orgIdByName.set(org.name, existing.docs[0].id)
      } else {
        const created = await payload.create({
          collection: 'organisations',
          data: {
            name: org.name,
            kind: org.kind,
            logoRightsConfirmed: false,
            ...(org.website ? { website: org.website } : {}),
            ...(org.description ? { description: org.description } : {}),
            _status: 'published',
          },
          context: { disableRevalidate: true },
          req,
        })
        orgIdByName.set(org.name, created.id)
      }
    }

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

    const existingTestimonials = await payload.find({
      collection: 'testimonials',
      depth: 0,
      draft: true,
      limit: 1,
      req,
    })

    if (existingTestimonials.totalDocs === 0) {
      const testimonialsSeed: Array<{
        organisation: string
        productKey?: string
        reviewState: 'approved' | 'check'
        reviewNote?: string
        quote: string
      }> = [
        {
          organisation: 'University of Lancashire',
          productKey: 'pay',
          reviewState: 'approved',
          quote:
            'Since introducing SAMS Pay, we’ve seen a significant improvement in efficiency, with claims processed more effectively and payments made earlier in the vast majority of cases. Overall, SAMS Pay has delivered clear operational benefits.',
        },
        {
          organisation: 'UWE Bristol',
          productKey: 'pay',
          reviewState: 'approved',
          quote:
            'We chose SAMS Pay to bring structure and transparency to our commission process. The discovery and onboarding stages have been collaborative and practical, helping us map current workflows and prepare for a smoother, more controlled transition away from manual processing.',
        },
        {
          organisation: 'University of Sheffield',
          productKey: 'pay',
          reviewState: 'approved',
          quote:
            'SAMS Pay has made our commission processing quicker and easier. The team are helpful and quick to respond to queries. The system has significantly reduced email traffic between us and our agents.',
        },
        {
          organisation: 'University of Southampton',
          productKey: 'pay',
          reviewState: 'approved',
          quote:
            'SAMS Pay has transformed how we process agent commission. Moving away from manual, Excel-based workflows has reduced processing times by at least three weeks, while built-in communication with agents has made managing disputes simpler',
        },
        {
          organisation: 'University of Westminster',
          productKey: 'manage',
          reviewState: 'approved',
          quote:
            'Ensuring continued high standards in our international recruitment practices is a key priority for the University of Westminster. SAMS Manage provides the structure and visibility we need to support our agent relationships and meet sector expectations.',
        },
        {
          organisation: 'University of Essex',
          productKey: 'pay',
          reviewState: 'approved',
          quote:
            'At Essex, we adopted SAMS Pay to overhaul a commission process that had become too manual, too slow and too opaque. The move delivered an 80% efficiency gain, clear audit trails and transparent financial workflows.',
        },
        {
          organisation: 'Keele University',
          productKey: 'pay',
          reviewState: 'check',
          reviewNote:
            'Wording kept as published, including “but is acts”. Confirm with Keele whether to correct it.',
          quote:
            'SAMS Pay has significantly streamlined our commission processing. It not only acts as a great way to visualise the progress of our commission intake but is acts as a faster way to communicate with agents.',
        },
        {
          organisation: 'University of Leeds',
          productKey: 'pay',
          reviewState: 'check',
          reviewNote:
            'The live page shows this quote with an unlabelled logo. It is the University of Leeds logo, but please confirm the attribution.',
          quote:
            'SAMS Pay has made paying agent commissions much simpler and far less time consuming. Moving away from spreadsheets to a system where claims, communications, and invoices are managed in one place has been a real advantage for both day to day management and audit oversight.',
        },
      ]

      for (const [index, item] of testimonialsSeed.entries()) {
        const organisationId = orgIdByName.get(item.organisation)
        if (!organisationId) continue
        const productId = item.productKey ? productIdByKey.get(item.productKey) : undefined
        const isDraft = item.reviewState === 'check'

        await payload.create({
          collection: 'testimonials',
          draft: isDraft,
          data: {
            type: 'quote',
            organisation: organisationId,
            ...(productId ? { product: productId } : {}),
            quote: item.quote,
            reviewState: item.reviewState,
            ...(item.reviewNote ? { reviewNote: item.reviewNote } : {}),
            sortOrder: (index + 1) * 10,
            archived: false,
            _status: isDraft ? 'draft' : 'published',
          },
          context: { disableRevalidate: true },
          req,
        })
      }
    }

    const aboutRes = await payload.find({
      collection: 'site-pages',
      depth: 0,
      limit: 1,
      where: {
        key: {
          equals: 'about',
        },
      },
      req,
    })

    const aboutDoc = aboutRes.docs[0]
    if (aboutDoc) {
      const devPartnerIds = [
        'University of Leeds',
        'University of Dundee',
        'University of York',
        'University of Huddersfield',
        'University of Southampton',
        'University of Essex',
        'University of Sheffield',
        'University of Lancashire',
      ]
        .map((name) => orgIdByName.get(name))
        .filter((id): id is string => Boolean(id))

      const collabIds = ['ICEF', 'TransferMate']
        .map((name) => orgIdByName.get(name))
        .filter((id): id is string => Boolean(id))

      const crmId = productIdByKey.get('crm')
      const payId = productIdByKey.get('pay')

      await payload.update({
        collection: 'site-pages',
        id: aboutDoc.id,
        data: {
          hero: {
            ...aboutDoc.hero,
            eyebrow: aboutDoc.hero?.eyebrow || 'About SAMS Global',
            headline:
              aboutDoc.hero?.headline ||
              'Technology built by people who know international recruitment',
            intro:
              aboutDoc.hero?.intro ||
              'We connect universities, colleges and education agents through software that makes recruitment more transparent, efficient and compliant. Our products are shaped with the institutions that use them every day.',
          },
          about: {
            heroButtonLabel: 'Our partners',
            story: {
              heading: 'Our story',
              lead: 'SAMS Global Solutions was formed in 2019. Our senior team has worked in international student recruitment since 2001, at the highest levels of the higher education sector.',
              paragraphs: [
                {
                  text: 'We set out to build software that people, institutions and agencies enjoy using, not just software that works. That means greater transparency, efficiency and compliance for everyone involved in recruiting international students.',
                },
                {
                  text: 'SAMS CRM launched in 2020 and SAMS Pay followed in 2023. Our institution platforms, now SAMS Manage and SAMS Planner, went into development in 2024 with the help of our university partners.',
                },
              ],
              milestones: [
                { year: '2019', text: 'SAMS Global Solutions formed' },
                {
                  year: '2020',
                  text: 'SAMS CRM launched',
                  ...(crmId ? { product: crmId } : {}),
                },
                {
                  year: '2023',
                  text: 'SAMS Pay launched',
                  ...(payId ? { product: payId } : {}),
                },
                { year: '2024', text: 'Institution platforms in development' },
              ],
            },
            how: {
              heading: 'How we work',
              lead: 'We design, build and support everything ourselves, and we never build in isolation.',
              items: [
                {
                  title: 'Built with our partners',
                  text: 'University and agency partners help us decide what to build, review designs and test features before release.',
                },
                {
                  title: 'Designed and developed in-house',
                  text: 'Our own data analysts, sector specialists and software developers design, build and support every product.',
                },
                {
                  title: 'Compliance from the start',
                  text: 'Audit trails, approvals and data security are part of the design, not added afterwards.',
                },
              ],
            },
            partners: {
              eyebrow: 'Our partners',
              heading: 'Working with the people who run international recruitment',
              lead: 'Universities, agents and sector organisations help us decide what to build and test it before it reaches anyone else. Our partnerships are long term and focused on solving real recruitment problems.',
            },
            quotes: {
              heading: 'What our customers say',
              intro: 'In their own words, from the teams using SAMS every intake.',
            },
            devPartners: {
              heading: 'Development partners',
              paragraphs: [
                {
                  text: 'These universities help shape our products at every stage. They tell us which problems matter most, review designs and workflows, and test new features with their own data before release.',
                },
                {
                  text: 'In return they get early access to new features and a real say in what we build next.',
                },
              ],
              organisations: devPartnerIds,
            },
            collaborations: {
              heading: 'Strategic collaborations',
              intro: 'Organisations we work with to strengthen recruitment practice across the sector.',
              organisations: collabIds,
            },
            team: {
              heading: 'Meet Our Core Team',
              lead: 'Sector experience and in-house product, development and support, based in Sheffield.',
              people: [
                {
                  name: 'Sham Ghani',
                  role: 'Managing Director',
                  linkedin: 'https://www.linkedin.com/in/shamim-ghani-93b0141b/',
                },
                {
                  name: 'Jen Marsden-Lambert',
                  role: 'Director, Corporate Services',
                  linkedin: 'https://www.linkedin.com/in/jenniferlmarsden/',
                },
                {
                  name: 'Hadi Rahman',
                  role: 'Product Director',
                  linkedin: 'https://www.linkedin.com/in/hadiur/',
                },
                {
                  name: 'Hamid Gharda',
                  role: 'Director, Business Development',
                  linkedin: 'https://www.linkedin.com/in/hamid-gharda-41043339/',
                },
                {
                  name: 'Heather McKinlay',
                  role: 'Operations Manager',
                  linkedin: 'https://www.linkedin.com/in/heather-mckinlay-assoc-cipd-a25001173/',
                },
                {
                  name: 'David Cliffe',
                  role: 'Business Development Manager',
                  linkedin: 'https://www.linkedin.com/in/david-cliffe-022a7488/',
                },
              ],
            },
            closing: {
              heading: 'Want to talk to us or one of our partners?',
              text: 'We’re happy to put you in touch with an institution already using SAMS.',
            },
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
