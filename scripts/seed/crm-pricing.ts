import type { Payload, PayloadRequest } from 'payload'

/**
 * Spec 18 (CP-8): SAMS CRM pricing from the prototype, published. Values copied from
 * `site-data.js` `S.crmPricing` and `CrmPricing.dc.html` (plan points 211–212, "Need more?" card 114–126).
 * Inline so later code changes never alter what was seeded.
 */
const row = (feature: string, micro: boolean | string, enterprise: boolean | string) => ({
  feature,
  cells: [
    typeof micro === 'string'
      ? { plan: 'micro', included: false, value: micro }
      : { plan: 'micro', included: micro },
    typeof enterprise === 'string'
      ? { plan: 'enterprise', included: false, value: enterprise }
      : { plan: 'enterprise', included: enterprise },
  ],
})

const points = (items: string[]) => items.map((text) => ({ text }))

export async function crmPricing(payload: Payload, req: PayloadRequest): Promise<void> {
  await payload.updateGlobal({
    slug: 'crm-pricing',
    context: { disableRevalidate: true },
    req,
    data: {
      _status: 'published',
      currency: '£',
      billingLine: 'Prices per user, per month, billed annually.',
      heroIntro:
        'Manage enquiries, applications and offers in one place from {from} per user a month. Choose Enterprise to add student and sub-agent portals, email campaigns and events. No setup or maintenance fees.',
      // Q-CRM-1 (2026-12-15): trials are requested on this site, not app.samscrm.co.uk/sign-up.
      trialUrl: '/products/sams-crm/free-trial/',
      loginUrl: 'https://app.samscrm.co.uk/',
      plans: [
        {
          key: 'micro',
          name: 'Micro',
          price: 12.5,
          minUsers: 1,
          emailsPerUser: 500,
          featured: false,
          fit: 'For individual counsellors and small teams who mainly need to manage leads, applications and offers.',
          points: points([
            'Lead management with Q-Forms',
            'Applications, offers and status dashboard',
            'Comms, remarks, tasks and reminders',
            'Reports and analytics',
            '500 emails per user',
          ]),
        },
        {
          key: 'enterprise',
          name: 'Enterprise',
          price: 15,
          minUsers: 4,
          emailsPerUser: 1000,
          featured: true,
          badge: 'Adds portals and campaigns',
          fit: 'For agencies that also work with students and sub-agents online and run their own marketing.',
          points: points([
            'Everything in Micro',
            'Student web portal and sub-agent portal',
            'Email campaigns and bulk offer notifications',
            'Event management, college and university alerts',
            '1,000 emails per user',
          ]),
        },
      ],
      customCard: {
        heading: 'Need more?',
        text: 'For larger and multi-office agencies, or anything set up around how you work.',
        priceLabel: 'Tailored quote',
        points: points([
          'Everything in Enterprise',
          'Configured to your offices, roles and process',
          'A walkthrough with our team before you decide',
        ]),
        buttonLabel: 'Talk to us about a quote',
      },
      // Micro's crosses follow the current samscrm.co.uk page and need confirming (Q-CRM-2).
      groups: [
        {
          name: 'Students and applications',
          rows: [
            row('Lead management, including Q-Forms for student registration', true, true),
            row('Application management and status dashboard', true, true),
            row('Offer letter management', true, true),
            row('Bulk offer notifications', false, true),
          ],
        },
        {
          name: 'Communication',
          rows: [
            row('Comms and remarks on each student', true, true),
            row('Quick communications (Q-Contacts)', true, true),
            row('Email campaigns', false, true),
            row('Email allocation, per user', '500', '1,000'),
          ],
        },
        {
          name: 'Portals',
          rows: [
            row('Student web portal: status, updates and document uploads', false, true),
            row('Sub-agent management portal', false, true),
          ],
        },
        {
          name: 'Marketing and events',
          rows: [
            row('Facebook ad campaign integration', false, true),
            row('Event management', false, true),
            row('College and university alerts', false, true),
          ],
        },
        {
          name: 'Team and reporting',
          rows: [
            row('Task management and reminders', true, true),
            row('Reports and analytics', true, true),
            row('Role-based access: Director, Country Manager, Office Manager, Counsellor', true, true),
          ],
        },
      ],
      faqs: [
        {
          question: 'How is SAMS CRM billed?',
          answer: 'Each plan is priced per user, per month, and billed annually.',
        },
        {
          question: 'Is there a minimum number of users?',
          answer: 'Micro starts from one user. Enterprise starts from four users.',
        },
        {
          question: 'Can we add users later?',
          answer:
            'Yes. Each additional user costs the same as your plan’s per-user price: £12.50 a month on Micro or £15 a month on Enterprise.',
        },
        {
          question: 'Are there setup or maintenance fees?',
          answer: 'No. There is no charge for setup or maintenance.',
        },
        {
          question: 'Can we try it first?',
          answer:
            'Yes. Start a free 14-day trial with no payment details, or book a demo and we’ll walk your team through it.',
        },
        {
          question: 'We need something different. Can SAMS CRM be configured?',
          answer:
            'Yes. SAMS CRM can be configured to how your agency works, including larger multi-office set-ups. Tell us what you need and we’ll put together a quote.',
        },
      ],
    },
  })
}
