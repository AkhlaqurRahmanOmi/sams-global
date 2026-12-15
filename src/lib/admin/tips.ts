/**
 * One-line screen tips (spec 16, R6): shown at the top of each content screen with a link to the
 * matching help guide. Keyed by collection/global slug.
 */
export type Tip = { text: string; guide: string }

export const TIPS: Record<string, Tip> = {
  'site-pages': { text: 'Edit the text on the main pages. Changes stay a draft until you publish.', guide: 'pages-edit' },
  products: { text: 'Each product has its own page. Edit it like any other page.', guide: 'pages-edit' },
  organisations: { text: 'Partners appear on About and in logo strips. Logos show only when rights are confirmed.', guide: 'partners' },
  testimonials: { text: 'Quotes appear once approved and published.', guide: 'testimonials' },
  events: { text: 'Create webinars, fairs and your own events. Archived events leave the website list.', guide: 'events-create' },
  registrations: { text: 'Sign-ups from event pages. Personal data: export only what you need.', guide: 'trouble-registration' },
  brochures: { text: 'Replace a PDF here; the download link stays the same.', guide: 'brochures-replace' },
  'brochure-files': { text: 'The PDF files behind each brochure. Change them from the brochure itself.', guide: 'brochures-replace' },
  'brochure-requests': { text: 'People who asked for a brochure. Personal data: export only what you need.', guide: 'trouble-downloads' },
  submissions: { text: 'Demo requests and enquiries from the website forms.', guide: 'enquiries-export' },
  'preview-cards': { text: 'A card shows a photo, text and one button above the footer.', guide: 'cards-create' },
  statistics: { text: 'Approved figures, kept in one place. Placeholders never show on the website.', guide: 'stats' },
  'placement-slots': { text: 'Choose which statistics appear in each section of the website.', guide: 'stats' },
  media: { text: 'Photos and logos. Always add alt text.', guide: 'pages-hero-image' },
  users: { text: 'Who can sign in and what they can do.', guide: 'users-roles' },
  roles: { text: 'Roles set what people can edit and publish in each area.', guide: 'users-roles' },
  'crm-pricing': { text: 'Prices and plans on the SAMS CRM pricing and free-trial pages. Changes stay a draft until you publish.', guide: 'pages-edit' },
  'crm-trials': { text: 'Free-trial requests for SAMS CRM. Set up the account, then mark the request "Set up". Personal data: export only what you need.', guide: 'enquiries-export' },
  'product-previews': { text: 'The “See SAMS in action” samples on the homepage.', guide: 'previews' },
}

export const SCREEN_TIP_COMPONENT = '/payload/admin/ScreenTip/ScreenTip#ScreenTip'

/** Payload `admin.components.Description` entry for a slug. */
export function screenTip(slug: string): { path: string; clientProps: { tipKey: string } } {
  return { path: SCREEN_TIP_COMPONENT, clientProps: { tipKey: slug } }
}
