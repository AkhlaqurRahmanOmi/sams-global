import type { Payload, PayloadRequest } from 'payload'

// Seed data moved out of migration 20261211_082947_contact (Local API must run after all schema migrations).
export async function contact(payload: Payload, req: PayloadRequest): Promise<void> {
  const prevDisableRevalidate = req.context?.disableRevalidate
  if (req.context) {
    req.context.disableRevalidate = true
  }

  try {
    const contactRes = await payload.find({
      collection: 'site-pages',
      depth: 0,
      limit: 1,
      where: {
        key: {
          equals: 'contact',
        },
      },
      req,
    })

    const contactDoc = contactRes.docs[0]
    if (contactDoc) {
      await payload.update({
        collection: 'site-pages',
        id: contactDoc.id,
        data: {
          contact: {
            demo: {
              tabLabel: 'Book a demo',
              heading: 'Book a demo',
              intro:
                'See the SAMS platforms that matter to your team, shown against your own processes.',
              formIntro: 'Tell us a little about you and we’ll arrange a time.',
              submitLabel: 'Request a demo',
              next: [
                { text: 'We reply within two working days to arrange a time.' },
                { text: 'A short call to understand your process.' },
                { text: 'A walkthrough tailored to your team.' },
              ],
              successText:
                'We’ve received your request for a demo of {products} and will be in touch to arrange a time.',
            },
            brochure: {
              tabLabel: 'Request the brochure',
              heading: 'Request the brochure',
              intro: 'Our company, approach, services and products in one place.',
              formIntro: 'We’ll email you the SAMS Global Business Brochure 2025.',
              submitLabel: 'Send me the brochure',
              next: [
                { text: 'We email the brochure to the address you give.' },
                { text: 'If you’d like, we can follow up with a short call.' },
              ],
              successText: 'We’ll email the brochure to {email}.',
            },
            enquiry: {
              tabLabel: 'Ask a question',
              heading: 'Contact us',
              intro:
                'Questions about SAMS, partnerships or support. We’ll make sure it reaches the right person.',
              formIntro: 'Tell us how we can help.',
              submitLabel: 'Send your question',
              next: [
                { text: 'Your message goes to the right team.' },
                { text: 'We reply within two working days.' },
              ],
              successText: 'We’ve received your message and will reply soon.',
            },
            programme: {
              tabLabel: 'Agent Maturity Programme',
              heading: 'Agent Maturity Programme',
              intro:
                'Register your agency for the free assessment, or ask about inviting the agencies you work with.',
              formIntro: 'Tell us whether you’re an agency or an institution.',
              submitLabel: 'Register interest',
              next: [
                { text: 'Agencies receive the assessment link.' },
                { text: 'Institutions hear how to invite their agencies.' },
              ],
              successText: 'We’ve received your message and will reply soon.',
            },
            nextHeading: 'What happens next',
            directHeading: 'Contact us directly',
            privacyNote: 'We’ll use these details only to respond to your request.',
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
