import type { Payload, PayloadRequest } from 'payload'

// Seed data moved out of migration 20261210_121813_audience_content (Local API must run after all schema migrations).
export async function audienceContent(payload: Payload, req: PayloadRequest): Promise<void> {
  const prevDisableRevalidate = req.context?.disableRevalidate
  if (req.context) {
    req.context.disableRevalidate = true
  }

  try {
    const productsRes = await payload.find({
      collection: 'products',
      depth: 0,
      limit: 50,
      where: {
        key: {
          in: ['manage', 'planner', 'pay'],
        },
      },
      req,
    })

    const productIdByKey = new Map<string, string>()
    for (const product of productsRes.docs) {
      if (product.key) {
        productIdByKey.set(product.key, product.id)
      }
    }

    const manageId = productIdByKey.get('manage')
    const plannerId = productIdByKey.get('planner')
    const payId = productIdByKey.get('pay')

    const institutionsRes = await payload.find({
      collection: 'site-pages',
      depth: 0,
      limit: 1,
      where: {
        key: {
          equals: 'institutions',
        },
      },
      req,
    })

    const institutionsDoc = institutionsRes.docs[0]
    if (institutionsDoc) {
      const productItems = [
        manageId
          ? {
              product: manageId,
              heading: 'Manage your agency network',
              text: 'Bring agent records, contracts, documents and reviews into one place, so your team can see what’s current and what needs attention.',
              linkLabel: 'Explore SAMS Manage',
            }
          : null,
        plannerId
          ? {
              product: plannerId,
              heading: 'Plan trips and events',
              text: 'Plan recruitment activity, track costs against budgets and route plans for approval.',
              linkLabel: 'Explore SAMS Planner',
            }
          : null,
        payId
          ? {
              product: payId,
              heading: 'Verify agent commission',
              text: 'Match commission claims against enrolment data, flag exceptions for review and keep a record of the decisions made.',
              linkLabel: 'Explore SAMS Pay',
            }
          : null,
      ].filter((item): item is NonNullable<typeof item> => item !== null)

      const usesItems = [
        manageId
          ? {
              product: manageId,
              illustration: 'manage-records' as const,
              heading: 'Review agency records and contract dates',
              text: 'See every agency’s contract, documents and review date in one record, and pick up the reviews that are coming due.',
              linkLabel: 'Explore SAMS Manage',
            }
          : null,
        plannerId
          ? {
              product: plannerId,
              illustration: 'planner-trip' as const,
              heading: 'Budget a recruitment trip and submit it for approval',
              text: 'Cost flights, fairs and agency meetings against the trip budget, then send the plan for approval before anything is booked.',
              linkLabel: 'Explore SAMS Planner',
            }
          : null,
        payId
          ? {
              product: payId,
              illustration: 'pay-match' as const,
              heading: 'Match claims to enrolments and review exceptions',
              text: 'Check agents’ commission claims against enrolment records, review anything that doesn’t match, then approve payment.',
              linkLabel: 'Explore SAMS Pay',
            }
          : null,
      ].filter((item): item is NonNullable<typeof item> => item !== null)

      await payload.update({
        collection: 'site-pages',
        id: institutionsDoc.id,
        data: {
          institutions: {
            products: {
              heading: 'Products for institutions',
              independence: 'Each platform can be adopted on its own, with no integration required.',
              items: productItems,
            },
            uses: {
              heading: 'How universities use SAMS',
              intro: 'Three everyday examples from international recruitment teams.',
              items: usesItems,
            },
            programme: {
              eyebrow: 'A SAMS Global initiative',
              heading: 'Agent Maturity Programme',
              text: 'Understand how the agencies you work with operate. Invite them to take a free assessment, track participation and see the results they choose to share with you.',
              linkLabel: 'Explore the Agent Maturity Programme',
              href: '/agent-maturity-programme/',
            },
            demo: {
              heading: 'Book a demo',
              text: 'See the platforms that matter to your team, shown against your own recruitment processes.',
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

    const agenciesRes = await payload.find({
      collection: 'site-pages',
      depth: 0,
      limit: 1,
      where: {
        key: {
          equals: 'agencies',
        },
      },
      req,
    })

    const agenciesDoc = agenciesRes.docs[0]
    if (agenciesDoc) {
      await payload.update({
        collection: 'site-pages',
        id: agenciesDoc.id,
        data: {
          agencies: {
            workflow: {
              heading: 'From first enquiry to enrolment',
              intro: 'Every student has one record, so you can see what has happened and what comes next.',
              badge: 'Example student',
              stages: [
                {
                  name: 'Enquiry',
                  text: 'Amara asks about MSc Data Science programmes in the UK.',
                },
                {
                  name: 'Follow-up',
                  text: 'Call booked for Thursday to shortlist three universities.',
                },
                {
                  name: 'Application',
                  text: 'Documents uploaded and two applications submitted.',
                },
                {
                  name: 'Offer',
                  text: 'Conditional offer received from her first choice.',
                },
                {
                  name: 'Enrolment',
                  text: 'Conditions met. Enrolled for September 2027.',
                },
              ],
              primaryLabel: 'Explore SAMS CRM',
              primaryHref: '/products/sams-crm/',
              secondaryLabel: 'Book a CRM demo',
              secondaryHref: '/contact/?type=demo&product=sams-crm',
            },
            tiles: {
              heading: 'What SAMS CRM does for your team',
              items: [
                {
                  illustration: 'crm-capture' as const,
                  heading: 'Capture enquiries',
                  text: 'Bring enquiries from your website, email and events into one place, so every student starts with a record.',
                },
                {
                  illustration: 'crm-followups' as const,
                  heading: 'Keep follow-ups on track',
                  text: 'See which students need a call, a message or a document next, and who on your team is handling it.',
                },
                {
                  illustration: 'crm-applications' as const,
                  heading: 'See where applications stand',
                  text: 'Track each application from submission to offer and enrolment, with every update on the student’s record.',
                },
              ],
              linkLabel: 'Explore SAMS CRM',
              href: '/products/sams-crm/',
            },
            programme: {
              eyebrow: 'Agent Maturity Programme',
              heading: 'See where your agency is doing well and where it can improve',
              text: 'Take a free assessment of how your agency operates. You’ll get feedback on your stronger areas and practical priorities for development.',
              label: 'Explore the programme',
              href: '/agent-maturity-programme/',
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
