import type { Payload, PayloadRequest } from 'payload'

// Seed data moved out of migration 20261210_110639_home_content (Local API must run after all schema migrations).
export async function homeContent(payload: Payload, req: PayloadRequest): Promise<void> {
  const prevDisableRevalidate = req.context?.disableRevalidate
  if (req.context) {
    req.context.disableRevalidate = true
  }

  try {
    const homeRes = await payload.find({
      collection: 'site-pages',
      limit: 1,
      where: {
        key: {
          equals: 'home',
        },
      },
      req,
    })

    const homeDoc = homeRes.docs[0]
    if (homeDoc) {
      await payload.update({
        collection: 'site-pages',
        id: homeDoc.id,
        data: {
          home: {
            doors: [
              {
                label: 'For institutions',
                text: 'Manage your agency network, plan recruitment activity and verify agent commission.',
                href: '/institutions/',
              },
              {
                label: 'For agencies',
                text: 'Manage student enquiries and applications, and see how your agency can develop.',
                href: '/agencies/',
              },
            ],
            inAction: {
              heading: 'See SAMS in action',
            },
            products: {
              eyebrow: 'Products',
              heading: 'Choose the tools you need.',
              intro:
                'SAMS Pay, SAMS Manage and SAMS Planner can each be adopted on their own. Start with the one you need, with no integration required.',
              institutionsHeading: 'For institutions',
              agenciesHeading: 'For agencies',
            },
            programmeCard: {
              eyebrow: 'Programme',
              title: 'Agent Maturity Programme',
              body: 'A SAMS Global initiative to help universities and their agency partners work more effectively together in international student recruitment.',
              institutionsHref: '/agent-maturity-programme/#for-institutions',
              agenciesHref: '/agent-maturity-programme/#for-agencies',
            },
            expander: {
              intro: 'How SAMS supports compliance and works with you',
              openLabel: 'Find out more',
              closeLabel: 'Show less',
            },
            compliance: {
              heading: 'Built for institutions under scrutiny.',
              intro:
                'Agent-led recruitment faces more regulatory pressure than ever. SAMS embeds structure into every partnership, so decisions can be evidenced at audit.',
              pillars: [
                {
                  title: 'Evidence',
                  body: 'Contracts, decisions and commission records kept where you can find them when regulators or auditors ask.',
                },
                {
                  title: 'Oversight',
                  body: 'See how your agency network is performing, who needs attention and where risk is building.',
                },
                {
                  title: 'Assurance',
                  body: 'Structured workflows and financial controls give leadership confidence that recruitment is compliant by design.',
                },
              ],
            },
            strategy: {
              heading: 'Your digital strategy, implemented at your pace.',
              intro:
                'Built with university and agency development partners and shaped by real operational challenges, from Sheffield, for partners worldwide.',
              values: [
                {
                  title: 'Compliance',
                  body: 'Controls and evidence built into each workflow, not bolted on afterwards.',
                },
                {
                  title: 'Innovation',
                  body: 'Purpose-built cloud tools for student recruitment, developed with sector partners.',
                },
                {
                  title: 'Quality',
                  body: 'Raising standards across agent-led recruitment for institutions and agencies alike.',
                },
              ],
            },
            demo: {
              heading: 'See clarity, control and compliance in action.',
              // Open wording tracked for SAMS: prototype line had trailing "[CONFIRM DEMO FORMAT]" (omitted per FR-PB-8).
              text: 'A walkthrough tailored to your institution or agency.',
              label: 'Book a demo',
              href: '/contact/?type=demo',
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
