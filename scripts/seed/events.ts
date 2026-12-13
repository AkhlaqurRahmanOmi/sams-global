import type { Payload, PayloadRequest } from 'payload'

// Seed data moved out of migration 20261211_094422_events (Local API must run after all schema migrations).
export async function events(payload: Payload, req: PayloadRequest): Promise<void> {
  req.context = req.context || {}
  const prevDisableRevalidate = req.context.disableRevalidate
  req.context.disableRevalidate = true

  try {
    const existingEvents = await payload.find({
      collection: 'events',
      depth: 0,
      draft: true,
      limit: 1,
      req,
    })

    if (existingEvents.totalDocs === 0) {
      const seedRecords = [
        {
          slug: 'live-labs-london-2026',
          type: 'event' as const,
          kind: 'in-person' as const,
          organiser: 'SAMS Global',
          title: 'SAMS Global Live Labs: London',
          startDate: '2026-09-15',
          endDate: '2026-09-15',
          dateLabel: '15 September 2026',
          location: 'Park Plaza Victoria, London',
          summary: 'A free regional session to see the SAMS platforms with peers.',
          registration: 'interest' as const,
        },
        {
          slug: 'live-labs-midlands-2026',
          type: 'event' as const,
          kind: 'in-person' as const,
          organiser: 'SAMS Global',
          title: 'SAMS Global Live Labs: Midlands',
          startDate: '2026-07-15',
          endDate: '2026-07-15',
          dateLabel: '15 July 2026',
          location: 'Keele University',
          summary: 'A free regional session to see the SAMS platforms with peers.',
          registration: 'interest' as const,
        },
        {
          slug: 'live-labs-north-west-2026',
          type: 'event' as const,
          kind: 'in-person' as const,
          organiser: 'SAMS Global',
          title: 'SAMS Global Live Labs: North West',
          startDate: '2026-06-05',
          endDate: '2026-06-05',
          dateLabel: '5 June 2026',
          location: 'Liverpool John Moores University',
          summary: 'A free regional session to see the SAMS platforms with peers.',
          registration: 'interest' as const,
        },
        {
          type: 'event' as const,
          slug: 'beyond-compliance-2025',
          kind: 'in-person' as const,
          title: 'Beyond Compliance: driving agent quality impact through digital transformation',
          startDate: '2025-09-15',
          endDate: '2025-09-16',
          dateLabel: '15–16 September 2025',
          location: 'The Wave, University of Sheffield',
          organiser: 'SAMS Global',
          featured: true,
          featureLabel: 'Inaugural SAMS Global Conference',
          summary:
            'Our first conference: two days in Sheffield on compliance, agent quality, digital transformation and commission management.',
          about:
            'An invitation-only, two-day event for 50 international office leaders, compliance specialists and sector innovators, hosted by SAMS Global.\n\n- 15 September: networking dinner at The Wave\n- 16 September: full-day main conference\n- Delegate accommodation included, with a contribution towards UK travel\n\nThe programme was built around three themes, compliance, innovation and quality, with keynote sessions, expert panels, peer-led workshops and technology spotlights on SAMS CRM, SAMS360 and SAMS Pay.\n\nSessions included:\n- Translating the AQF into institutional strategy\n- Turning agent data into action\n- Global trends in agent management technology and data\n- From gut feeling to ground truth: reinventing agent reviews',
          recap:
            'Our inaugural conference brought UK higher education leaders, international recruitment professionals and sector partners to Sheffield to talk about where international student recruitment goes next. More than 50 delegates took part.\n\nSessions covered compliance, agent quality, digital transformation and commission management, with the discussion framed around the Agent Quality Framework (AQF).\n\nThe conversations showed us the practical challenges institutions face day to day, and they shaped how we position SAMS360 and SAMS Pay.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'icef-berlin-2025',
          kind: 'attending' as const,
          title: 'ICEF Berlin',
          startDate: '2025-11-01',
          endDate: '2025-11-30',
          dateLabel: 'November 2025',
          location: 'Berlin',
          organiser: 'ICEF',
          summary: 'Meeting recruitment agents and educators from around the world.',
          recap:
            'At ICEF Berlin we met international student recruitment agents and educators from around the world. We showed our platforms, heard about recruitment trends in different regions and used what we learned to sharpen how we describe our products.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'pie-high-2025',
          kind: 'attending' as const,
          title: 'The PIE High',
          startDate: '2025-07-01',
          endDate: '2025-07-31',
          dateLabel: 'July 2025',
          location: 'London',
          organiser: 'The PIE News',
          summary: 'Talking compliance and digital systems with UK higher education teams.',
          recap:
            'The PIE High gave us time with UK higher education professionals. Our conversations made institutions’ priorities on compliance and digital systems clearer, which fed into our product development and the support we give UK partners.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'pie-live-boston-2024',
          kind: 'attending' as const,
          title: 'The PIE Live North America',
          startDate: '2024-12-01',
          endDate: '2024-12-31',
          dateLabel: 'December 2024',
          location: 'Boston',
          organiser: 'The PIE News',
          summary: 'Extending our network into North America.',
          recap:
            'We joined PIE Live in Boston to build our network in North America and talk to recruiters about shared challenges. It showed us how universities and agents there think about recruitment technology, and let us test our products outside the UK and Europe.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'icef-berlin-2024',
          kind: 'attending' as const,
          title: 'ICEF Digital and ICEF Berlin',
          startDate: '2024-11-01',
          endDate: '2024-11-30',
          dateLabel: 'November 2024',
          location: 'Berlin',
          organiser: 'ICEF',
          summary: 'Two ICEF events on international recruitment and digital transformation.',
          recap:
            'Taking part in both ICEF Digital and ICEF Berlin gave us two places to discuss international recruitment and digital transformation. We met global partners and showed how our products help recruitment networks stay transparent, consistent and compliant.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'pie-hosted-lunch-2024',
          kind: 'attending' as const,
          title: 'The PIE hosted lunch: agent commission',
          startDate: '2024-10-01',
          endDate: '2024-10-31',
          dateLabel: 'October 2024',
          location: 'London',
          organiser: 'The PIE News',
          summary: 'A sector lunch with The PIE News on agent commission.',
          recap:
            'Together with The PIE News, we hosted a sector lunch on the complexity of agent commission. Our client the University of Sheffield shared its experience, and the discussion showed why finance teams value the control and transparency SAMS Pay gives them.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'buila-conference-2024',
          kind: 'attending' as const,
          title: 'BUILA 19th Annual Conference',
          startDate: '2024-07-01',
          endDate: '2024-07-31',
          dateLabel: 'July 2024',
          location: '',
          organiser: 'BUILA',
          role: 'Silver sponsor',
          summary: 'Silver sponsor, meeting UK recruitment and partnerships teams.',
          recap:
            'As a silver sponsor of BUILA’s 19th annual conference, we met international recruitment and partnerships professionals from across the UK. Those conversations deepened our understanding of what the sector needs and informed our products and strategy.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'sams360-roundtable-2024',
          kind: 'in-person' as const,
          title: 'Collaborative roundtable with UK universities',
          startDate: '2024-06-01',
          endDate: '2024-06-30',
          dateLabel: 'June 2024',
          location: 'Sheffield',
          organiser: 'SAMS Global',
          summary: 'A working group on how institutions measure agent recruitment.',
          recap:
            'Representatives from several UK universities joined us in Sheffield to help shape SAMS360. The working group gave us practical insight into how institutions want to measure agent recruitment.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'net24-istanbul-2024',
          kind: 'attending' as const,
          title: 'NET24 Istanbul',
          startDate: '2024-03-01',
          endDate: '2024-03-31',
          dateLabel: 'March 2024',
          location: 'Istanbul',
          organiser: 'NET24',
          summary: 'Showing SAMS CRM to education agents and regional partners.',
          recap:
            'At NET24 we spent most of our time with education agents and regional partners. We demonstrated SAMS CRM, gathered feedback on recruitment workflows and saw strong demand in key overseas markets for structured, transparent systems.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'icef-south-asia-2024',
          kind: 'attending' as const,
          title: 'ICEF South Asia',
          startDate: '2024-02-01',
          endDate: '2024-02-29',
          dateLabel: 'February 2024',
          location: 'Delhi',
          organiser: 'ICEF',
          summary: 'Meeting agencies and universities from across South Asia.',
          recap:
            'This regional forum connected us with agencies and universities across South Asia. It confirmed demand for digital tools that handle high-volume student pipelines, keep records accurate and help agents and institutions work together.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'icef-berlin-2023',
          kind: 'attending' as const,
          title: 'ICEF Digital and ICEF Berlin',
          startDate: '2023-11-01',
          endDate: '2023-11-30',
          dateLabel: 'November 2023',
          location: 'Berlin',
          organiser: 'ICEF',
          summary: 'Our first major ICEF events and the start of our global engagement.',
          recap:
            'This was our first major appearance in the ICEF calendar and the starting point for our global engagement. It established our presence in the sector, opened new partnerships and gave us insight that still shapes our product strategy.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'pie-webinar-sams-crm-2023',
          kind: 'webinar' as const,
          title: 'The PIE Live webinar: SAMS CRM',
          startDate: '2023-07-01',
          endDate: '2023-07-31',
          dateLabel: 'July 2023',
          location: 'Online',
          organiser: 'The PIE News',
          articleUrl: 'https://thepienews.com/crm-systems-do-agents-really-need-them/',
          summary: 'An early public showcase of SAMS CRM for agent-led recruitment.',
          recap:
            'One of the first public showcases of SAMS CRM. We showed how a structured CRM gives agencies clearer pipelines, better communication and less duplicated work, and positioned SAMS as a technology partner for modern recruitment teams.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'pie-webinar-sams-pay-2023',
          kind: 'webinar' as const,
          title: 'The PIE Live webinar: SAMS Pay',
          startDate: '2023-06-01',
          endDate: '2023-06-30',
          dateLabel: 'June 2023',
          location: 'Online',
          organiser: 'The PIE News',
          articleUrl: 'https://thepienews.com/agent-commission-is-there-another-way/',
          summary: 'One of our first public introductions to SAMS Pay.',
          recap:
            'Run with The PIE News, this was one of our first chances to introduce SAMS Pay to the sector. We looked at why agent commission is getting harder to manage and how digital systems bring transparency and control, which started conversations with universities wanting a more structured approach.',
          registration: 'none' as const,
        },
        {
          slug: 'pie-article-agent-pay-2024',
          type: 'article' as const,
          title: 'SAMS Pay roundtable: four things we learned about agent pay',
          startDate: '2024-10-30',
          endDate: '2024-10-30',
          dateLabel: '30 October 2024',
          location: 'The PIE News',
          summary:
            'What senior figures from UK institutions said about paying recruitment partners.',
          externalUrl:
            'https://thepienews.com/sams-pay-roundtable-four-things-we-learned-about-agent-pay/',
        },
        {
          slug: 'pie-article-commission',
          type: 'article' as const,
          title: 'Agent commission: is there another way?',
          startDate: '2023-06-21',
          endDate: '2023-06-21',
          dateLabel: '21 June 2023',
          location: 'The PIE News',
          summary:
            'A university perspective on making commission processing transparent, fast and accurate.',
          externalUrl: 'https://thepienews.com/agent-commission-is-there-another-way/',
        },
      ]

      for (const record of seedRecords) {
        await payload.create({
          collection: 'events',
          data: {
            ...record,
            _status: 'published',
          },
          context: { disableRevalidate: true },
          req,
        })
      }
    }
  } finally {
    if (req.context) {
      req.context.disableRevalidate = prevDisableRevalidate
    }
  }
}
