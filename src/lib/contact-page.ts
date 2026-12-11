import { unstable_cache } from 'next/cache'

import type { ContactType } from '@/lib/contact/types'
import { pageCacheTag } from '@/payload/hooks/revalidatePage'
import type { SitePage } from '@/payload-types'

import { getPayloadClient } from './payload'

export interface ContactTypeCopy {
  tabLabel: string
  heading: string
  intro: string
  formIntro: string
  submitLabel: string
  next: string[]
  successText: string
}

export interface ContactPageContent {
  types: Record<ContactType, ContactTypeCopy>
  nextHeading: string
  directHeading: string
  privacyNote: string
}

const DEFAULT_CONTACT_COPY: ContactPageContent = {
  types: {
    demo: {
      tabLabel: 'Book a demo',
      heading: 'Book a demo',
      intro:
        'See the SAMS platforms that matter to your team, shown against your own processes.',
      formIntro: 'Tell us a little about you and we’ll arrange a time.',
      submitLabel: 'Request a demo',
      next: [
        'We reply within two working days to arrange a time.',
        'A short call to understand your process.',
        'A walkthrough tailored to your team.',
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
        'We email the brochure to the address you give.',
        'If you’d like, we can follow up with a short call.',
      ],
      successText: 'We’ve received your request and will send the brochure to {email}.',
    },
    enquiry: {
      tabLabel: 'Ask a question',
      heading: 'Contact us',
      intro:
        'Questions about SAMS, partnerships or support. We’ll make sure it reaches the right person.',
      formIntro: 'Tell us how we can help.',
      submitLabel: 'Send your question',
      next: ['Your message goes to the right team.', 'We reply within two working days.'],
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
        'Agencies receive the assessment link.',
        'Institutions hear how to invite their agencies.',
      ],
      successText: 'We’ve received your message and will reply soon.',
    },
  },
  nextHeading: 'What happens next',
  directHeading: 'Contact us directly',
  privacyNote: 'We’ll use these details only to respond to your request.',
}

function trimOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

type RawContactGroup = NonNullable<SitePage['contact']>['demo']

function serializeTypeCopy(
  raw: RawContactGroup | undefined,
  fallback: ContactTypeCopy,
): ContactTypeCopy {
  const next = (raw?.next ?? [])
    .map((step) => trimOrNull(step.text))
    .filter((step): step is string => Boolean(step))

  return {
    tabLabel: trimOrNull(raw?.tabLabel) ?? fallback.tabLabel,
    heading: trimOrNull(raw?.heading) ?? fallback.heading,
    intro: trimOrNull(raw?.intro) ?? fallback.intro,
    formIntro: trimOrNull(raw?.formIntro) ?? fallback.formIntro,
    submitLabel: trimOrNull(raw?.submitLabel) ?? fallback.submitLabel,
    next: next.length > 0 ? next : fallback.next,
    successText: trimOrNull(raw?.successText) ?? fallback.successText,
  }
}

async function fetchContactContent(): Promise<ContactPageContent | null> {
  const payload = await getPayloadClient()

  const result = await payload.find({
    collection: 'site-pages',
    depth: 0,
    draft: false,
    limit: 1,
    where: {
      and: [
        {
          key: {
            equals: 'contact',
          },
        },
        {
          _status: {
            equals: 'published',
          },
        },
      ],
    },
  })

  const doc = result.docs[0]
  if (!doc) {
    return null
  }

  const contact = doc.contact ?? {}

  return {
    types: {
      demo: serializeTypeCopy(contact.demo, DEFAULT_CONTACT_COPY.types.demo),
      brochure: serializeTypeCopy(contact.brochure, DEFAULT_CONTACT_COPY.types.brochure),
      enquiry: serializeTypeCopy(contact.enquiry, DEFAULT_CONTACT_COPY.types.enquiry),
      programme: serializeTypeCopy(contact.programme, DEFAULT_CONTACT_COPY.types.programme),
    },
    nextHeading: trimOrNull(contact.nextHeading) ?? DEFAULT_CONTACT_COPY.nextHeading,
    directHeading: trimOrNull(contact.directHeading) ?? DEFAULT_CONTACT_COPY.directHeading,
    privacyNote: trimOrNull(contact.privacyNote) ?? DEFAULT_CONTACT_COPY.privacyNote,
  }
}

export const getContactContent = unstable_cache(fetchContactContent, ['contact-content', 'v1'], {
  tags: [pageCacheTag('contact')],
})
