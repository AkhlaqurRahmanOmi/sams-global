import type { Payload, PayloadRequest } from 'payload'

// Seed data moved out of migration 20261210_100727_product_pages (Local API must run after all schema migrations).
export async function productPages(payload: Payload, req: PayloadRequest): Promise<void> {
  const prevDisableRevalidate = req.context?.disableRevalidate
  req.context = { ...req.context, disableRevalidate: true }

  try {
    const productPageSeed = [
      {
        key: 'pay',
        slug: 'sams-pay',
        card: {
          line: 'Verify agent commission with confidence.',
          body: 'Match agent claims to enrolment data, flag exceptions for review and keep an auditable approval trail.',
        },
        preview: {
          heading: 'See which claims need a closer look',
          text: 'Watch SAMS Pay match commission claims against enrolment data and flag an exception for review.',
          example:
            'An agent claims commission for a student who withdrew in week two. SAMS Pay flags the claim against your enrolment data, so finance holds it and asks the agent to explain, in the same thread. The decision is kept for audit.',
        },
        how: {
          heading: 'How claims are verified',
          style: 'steps' as const,
          steps: [
            {
              text: 'Agents submit their claims in SAMS Pay, listing the students and amounts they are claiming for.',
            },
            { text: 'Your team uploads the enrolment report for the intake.' },
            {
              text: 'SAMS Pay matches each claim to enrolment data and marks it matched or for review.',
            },
            {
              text: 'Approvers sign off matched claims through your workflow, ready for payment.',
            },
          ],
        },
        detail: {
          heading: 'When a claim doesn’t match',
          intro:
            'Exceptions are held for review rather than paid, so your team can check them before any money moves.',
          points: [
            {
              title: 'Flagged for review',
              text: 'Claims that don’t match enrolment data are marked for review and kept out of the payment run.',
            },
            {
              title: 'Resolved with a reason',
              text: 'Your team records why each exception was approved, adjusted or rejected.',
            },
            {
              title: 'Kept on record',
              text: 'Every decision stays in the audit trail for finance, compliance and auditors.',
            },
          ],
        },
        start: {
          heading: 'What getting started involves',
          steps: [
            {
              title: 'Map your process',
              text: 'We review your commission rules, approval steps and intake calendar with your team.',
            },
            {
              title: 'Set up and invite agents',
              text: 'We configure SAMS Pay for your institution and invite your agents to submit claims.',
            },
            {
              title: 'Run your first intake',
              text: 'Your team processes a live intake with our support, then carries on independently.',
            },
          ],
        },
      },
      {
        key: 'manage',
        slug: 'sams-manage',
        card: {
          line: 'Your agency network, in one record.',
          body: 'Contract, review and monitor the agencies you work with, with compliance evidence kept alongside each relationship.',
        },
        preview: {
          heading: 'See what needs attention across your agency network',
          text: 'Spot contracts due for renewal and agencies due for review in one view.',
          example:
            'One agency’s contract ends next month and its annual review is overdue. The partnerships manager sees both on the dashboard, sends the renewal for signature and books the review, and colleagues can see what has been agreed.',
        },
        how: {
          heading: 'How your team uses it',
          style: 'steps' as const,
          steps: [
            { text: 'Bring your existing agency records and contracts into SAMS Manage.' },
            { text: 'See which contracts, documents and reviews need attention.' },
            {
              text: 'Run annual reviews with input from regional, academic and compliance colleagues.',
            },
            { text: 'Keep decisions and evidence with each agency’s record.' },
          ],
        },
        detail: {
          heading: 'Contracts, records and reviews in one place',
          intro: 'Everything your team needs to manage the agencies you already work with.',
          points: [
            {
              title: 'Contracts',
              text: 'Track contract terms and renewal dates, and see which agreements are due for renewal.',
            },
            {
              title: 'Records and documents',
              text: 'Keep each agency’s details, contacts and compliance documents in one record.',
            },
            {
              title: 'Reviews',
              text: 'Run annual reviews and partner tiering using conversion, visa success and compliance measures.',
            },
          ],
        },
        start: {
          heading: 'What getting started involves',
          steps: [
            {
              title: 'Map your network',
              text: 'We review how your team records agencies, contracts and reviews today.',
            },
            {
              title: 'Bring in your records',
              text: 'We help you import existing agency records, documents and contract dates.',
            },
            {
              title: 'Start your review cycle',
              text: 'Your team runs its next reviews in SAMS Manage with our support.',
            },
          ],
        },
      },
      {
        key: 'planner',
        slug: 'sams-planner',
        card: {
          line: 'Trips, events, budgets and approvals.',
          body: 'Plan recruitment trips and events, track budgets and costs, and route plans for approval before anything is booked.',
        },
        preview: {
          heading: 'See what goes into a recruitment trip',
          text: 'See how events, agency meetings, costs and approval status come together in one trip plan.',
          example:
            'Priya is planning a trip to Lagos and Accra. She adds a recruitment fair, three agency meetings and her flights, checks the cost against budget and sends the plan for approval. Afterwards, she records what each meeting led to.',
        },
        how: {
          heading: 'From plan to approval',
          style: 'steps' as const,
          steps: [
            { text: 'Build a trip with its events, agency meetings and travel.' },
            { text: 'Estimate costs and see them against your budget.' },
            { text: 'Send the plan for approval.' },
            { text: 'Record actual costs and assign them to the agencies you visit.' },
          ],
        },
        detail: {
          heading: 'Built for recruitment travel',
          intro: 'One place for the trips, events and spending your team plans each year.',
          points: [
            {
              title: 'Trips and events',
              text: 'Plan itineraries around fairs, events and agency meetings, with everyone working from the same plan.',
            },
            {
              title: 'Budgets',
              text: 'See estimated and actual costs against the budget for each trip and for the year.',
            },
            {
              title: 'Approvals',
              text: 'Route plans to the right approver and keep a record of what was agreed.',
            },
          ],
        },
        start: {
          heading: 'What getting started involves',
          steps: [
            {
              title: 'Map your planning',
              text: 'We review how your team plans, budgets and approves recruitment activity today.',
            },
            {
              title: 'Set up budgets and approvers',
              text: 'We configure your budgets, cost categories and approval steps.',
            },
            {
              title: 'Plan your next trip',
              text: 'Your team plans its next trip in SAMS Planner with our support.',
            },
          ],
        },
      },
      {
        key: 'crm',
        slug: 'sams-crm',
        card: {
          line: 'Enquiries, follow-up and applications.',
          body: 'Capture student enquiries, keep follow-up on track and manage every application from first contact to enrolment.',
        },
        preview: {
          heading: 'See where each application stands',
          text: 'Follow a sample agency’s student pipeline and see which enquiries and applications need attention.',
          example:
            'Amara has received an offer. Her counsellor opens her record, checks the offer conditions and sets a reminder to follow up. If a colleague picks up the conversation, they can see what’s happened and what still needs doing.',
        },
        how: {
          heading: 'Follow a student from enquiry to enrolment',
          style: 'flow' as const,
          flow: [
            { name: 'Enquiry', text: 'Capture each enquiry with the student’s course interests.' },
            { name: 'Follow-up', text: 'Set reminders so no student is left waiting.' },
            { name: 'Application', text: 'Upload documents and submit applications.' },
            { name: 'Offer', text: 'Record offers and the conditions to meet.' },
            { name: 'Enrolment', text: 'Confirm enrolment, with the full history kept.' },
          ],
        },
        example: {
          heading: 'See what needs to happen next',
          text: 'Amara has received an offer. Her counsellor opens her record, checks the offer conditions and sets a reminder to follow up. If a colleague picks up the conversation, they can see what’s happened and what still needs doing.',
        },
        detail: {
          heading: 'Built for agency teams',
          intro: 'Work more transparently with students and the institutions you recruit for.',
          points: [
            {
              title: 'Follow-ups',
              text: 'See who needs a call or message today, and who is responsible.',
            },
            {
              title: 'Applications and documents',
              text: 'Keep every application, document and update with the student’s record.',
            },
            {
              title: 'Working with institutions',
              text: 'Share updates and show partner institutions how you support each applicant.',
            },
          ],
        },
        start: {
          heading: 'What getting started involves',
          steps: [
            {
              title: 'Set up your team',
              text: 'We set up SAMS CRM for your offices, counsellors and partner institutions.',
            },
            {
              title: 'Bring in current students',
              text: 'We help you move current enquiries and applications into SAMS CRM.',
            },
            {
              title: 'Work in SAMS CRM',
              text: 'Your team runs its day-to-day pipeline in SAMS CRM with our support.',
            },
          ],
        },
      },
    ]

    for (const item of productPageSeed) {
      await payload.update({
        collection: 'products',
        where: { key: { equals: item.key } },
        data: {
          card: item.card,
          preview: item.preview,
          how: item.how,
          ...('example' in item && item.example ? { example: item.example } : {}),
          detail: item.detail,
          start: item.start,
          _status: 'published',
        },
        context: { disableRevalidate: true },
        req,
      })

      const pageRes = await payload.find({
        collection: 'site-pages',
        depth: 0,
        limit: 1,
        where: { key: { equals: item.key } },
        req,
      })

      const pageDoc = pageRes.docs[0]
      if (pageDoc && !pageDoc.hero?.primary?.label && !pageDoc.hero?.primary?.href) {
        await payload.update({
          collection: 'site-pages',
          id: pageDoc.id,
          data: {
            hero: {
              ...pageDoc.hero,
              primary: {
                label: 'Book a demo',
                href: `/contact/?type=demo&product=${item.slug}`,
              },
            },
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
