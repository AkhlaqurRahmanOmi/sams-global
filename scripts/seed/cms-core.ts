import type { Payload, PayloadRequest } from 'payload'

// Seed data moved out of migration 20261213_063300_cms_core (Local API must run after all schema migrations).
export async function cmsCore(payload: Payload, req: PayloadRequest): Promise<void> {
  // Spec 15: seed the four homepage previews from the prototype (Admin-ProductPreviews.dc.html panelSeed,
  // site-data.js payPreviewDefault), published. Inline so later code changes never alter this migration.
  await payload.updateGlobal({
    slug: 'product-previews',
    context: { disableRevalidate: true },
    req,
    data: {
      _status: 'published',
      pay: {
        title: 'Commission claims · Sample Agency',
        text: 'Claims checked against enrolment data before payment.',
        linkLabel: 'Explore SAMS Pay',
        claims: [
          { claimId: 'SP-24017', studentRef: 'STU-3381', amount: '£1,250.00', status: 'Matched' },
          { claimId: 'SP-24018', studentRef: 'STU-3394', amount: '£1,250.00', status: 'In review' },
          { claimId: 'SP-24019', studentRef: 'STU-3402', amount: '£980.00', status: 'Matched' },
          { claimId: 'SP-24020', studentRef: 'STU-3417', amount: '£1,500.00', status: 'Matched' },
          { claimId: 'SP-24021', studentRef: 'STU-3436', amount: '£2,100.00', status: 'Dispute' },
        ],
      },
      manage: {
        title: 'Agency network · Sample University',
        text: 'Contract and review status across your agencies.',
        linkLabel: 'Explore SAMS Manage',
        figures: [
          { value: '124', label: 'agency records' },
          { value: '8', label: 'contracts due for renewal' },
          { value: '4', label: 'reviews due' },
        ],
        agencies: [
          { name: 'Sample Agency A', region: 'Nigeria', contract: 'Active', review: 'Up to date' },
          { name: 'Sample Agency B', region: 'India', contract: 'Renewal due', review: 'Review due' },
          { name: 'Sample Agency C', region: 'Vietnam', contract: 'Active', review: 'Review due' },
          { name: 'Sample Agency D', region: 'Pakistan', contract: 'Renewal due', review: 'Up to date' },
          { name: 'Sample Agency E', region: 'Ghana', contract: 'Active', review: 'Up to date' },
        ],
      },
      planner: {
        title: 'Recruitment trip · West Africa',
        text: 'Planned activity, budget and approval in one place.',
        linkLabel: 'Explore SAMS Planner',
        figures: [
          { value: '2', label: 'events' },
          { value: '6', label: 'agency meetings' },
          { value: '£4,850', label: 'estimated cost' },
        ],
        trip: {
          name: 'Lagos and Accra spring recruitment',
          dates: '10–17 March 2027',
          approval: 'Awaiting approval',
        },
        activities: [
          { date: '10 Mar', activity: 'Agency meetings, Lagos (3)', type: 'Meetings', cost: '£620' },
          { date: '11 Mar', activity: 'Education fair, Lagos', type: 'Event', cost: '£1,450' },
          { date: '13 Mar', activity: 'Agency meetings, Accra (3)', type: 'Meetings', cost: '£540' },
          { date: '14 Mar', activity: 'Offer-holder event, Accra', type: 'Event', cost: '£1,190' },
          { date: '—', activity: 'Flights and hotels', type: 'Travel', cost: '£1,050' },
        ],
      },
      crm: {
        title: 'Student pipeline · Sample Agency',
        text: 'Every enquiry and application, with its current stage.',
        linkLabel: 'Explore SAMS CRM',
        figures: [
          { value: '24', label: 'new enquiries' },
          { value: '12', label: 'applications in progress' },
          { value: '5', label: 'offers received' },
        ],
        students: [
          { name: 'Amara O.', course: 'MSc Data Science · Sheffield', stage: 'Offer received' },
          { name: 'Rohan P.', course: 'BEng Mechanical · Leeds', stage: 'Application in progress' },
          { name: 'Lin W.', course: 'MBA · Bath', stage: 'Application in progress' },
          { name: 'Fatima H.', course: 'LLM International Law · Essex', stage: 'New enquiry' },
          { name: 'Kwame A.', course: 'MSc Public Health · Southampton', stage: 'New enquiry' },
        ],
      },
    },
  })
}
