/**
 * Admin help guides (spec 16, R5). Written for non-technical staff, British English, sentence case.
 * Based on SAMS-canvas-build-…/project/help-data.js, rewritten to match the admin as built. Guides for
 * features not built yet (page builder, registration emails) are added with their specs.
 */

export type GuideArea = 'homepage' | 'pages' | 'events' | 'brochures' | 'enquiries' | 'admin' | 'trouble'

export type Guide = {
  id: string
  area: GuideArea
  title: string
  summary: string
  /** Where to start, in words. */
  start: string
  steps: readonly string[]
  /** How to check it worked. */
  check: string
  /** The screen this guide is about (must exist; tested). */
  screen: { label: string; href: string }
}

export const AREA_LABELS: Record<GuideArea, string> = {
  homepage: 'Homepage',
  pages: 'Pages',
  events: 'Events & Insights',
  brochures: 'Brochures',
  enquiries: 'Enquiries',
  admin: 'Administration',
  trouble: 'Something not working?',
}

export const GUIDES: readonly Guide[] = [
  {
    id: 'pages-edit',
    area: 'pages',
    title: 'Edit page copy',
    summary: 'Change headings, text and buttons on the main pages of the website.',
    start: 'Sidebar → Pages → Site pages, then pick the page.',
    steps: [
      'Open the page you want to change. Each tab holds one part of the page, in the order visitors see it.',
      'Change the text. Your changes are kept as a draft; visitors still see the published page.',
      'Choose “Save draft” to keep working later, or “Publish changes” when it is ready.',
      'Confirm in the box that asks “Publish …?”. The website updates within a few seconds.',
    ],
    check: 'Open the page on the website (Sidebar → View website) and reload it.',
    screen: { label: 'Site pages', href: '/admin/collections/site-pages' },
  },
  {
    id: 'pages-hero-image',
    area: 'pages',
    title: 'Upload and crop a hero image',
    summary: 'Choose a photo for the top of a page, add alt text and set the crop.',
    start: 'Sidebar → Pages → Site pages → the page → the “Hero” section → “Image”.',
    steps: [
      'Choose an existing photo from Media, or upload a new one.',
      'Write the alt text: one plain sentence describing the photo for people who cannot see it.',
      'Set the crop point so the important part of the photo stays in view on phones.',
      'Publish the page and confirm.',
    ],
    check: 'Look at the page on a phone and on a computer: the headline stays readable and the subject is in view.',
    screen: { label: 'Media', href: '/admin/collections/media' },
  },
  {
    id: 'cards-create',
    area: 'homepage',
    title: 'Create a preview card',
    summary: 'Promote an event, a page or a website with a card above the footer.',
    start: 'Sidebar → Homepage → Preview cards → “Create new”.',
    steps: [
      'Give the card a name you will recognise, then a title, short text and a photo.',
      'Choose where the button goes: a published page or event on this site, or an https:// address.',
      'Tick where the card shows: the homepage, other pages, or both.',
      'Publish and confirm. A card whose button points to a draft cannot be published.',
    ],
    check: 'Open the homepage or page you ticked and scroll to just above the footer.',
    screen: { label: 'Preview cards', href: '/admin/collections/preview-cards' },
  },
  {
    id: 'previews',
    area: 'homepage',
    title: 'Update product previews',
    summary: 'Change the sample rows and figures in “See SAMS in action” on the homepage.',
    start: 'Sidebar → Homepage → Product previews.',
    steps: [
      'Pick the product tab (Pay, Manage, Planner or CRM).',
      'Edit the panel text and the sample rows. Keep names clearly made up: the panel is labelled “Sample data”.',
      'Publish and confirm.',
    ],
    check: 'Open the homepage and choose the product tab in “See SAMS in action”.',
    screen: { label: 'Product previews', href: '/admin/globals/product-previews' },
  },
  {
    id: 'homepage-feature',
    area: 'homepage',
    title: 'Update the homepage feature card',
    summary: 'Choose which upcoming event is featured on the homepage and what shows when none is scheduled.',
    start: 'Sidebar → Website content → Homepage.',
    steps: [
      'Toggle “Featured on homepage” on the upcoming events you want to highlight.',
      'Choose the fallback item (a brochure, event or article) shown when no featured event is upcoming.',
      'Save draft or Publish to update the homepage card.',
    ],
    check: 'Check the live card preview on the right or view the homepage.',
    screen: { label: 'Homepage feature', href: '/admin/homepage-feature' },
  },
  {
    id: 'stats',
    area: 'homepage',
    title: 'Manage website statistics',
    summary: 'Keep approved figures in one place and choose where each appears.',
    start: 'Sidebar → Homepage → Website statistics.',
    steps: [
      'Open a statistic to change its figure, label or source.',
      'A placeholder figure cannot be published and never shows on the website. Replace it with the approved number and untick the placeholder option.',
      'Use Statistic placements to choose which figures appear in each section.',
      'Publish both and confirm.',
    ],
    check: 'Open the page that shows the section (for example the product page) and check the numbers.',
    screen: { label: 'Website statistics', href: '/admin/collections/statistics' },
  },
  {
    id: 'brochures-replace',
    area: 'brochures',
    title: 'Replace a brochure PDF',
    summary: 'Upload a new version at the same link. Visitors keep the old one until you publish.',
    start: 'Sidebar → Brochures → Brochures → the brochure.',
    steps: [
      'Upload the new PDF in the file field. The page count and cover are read from the file.',
      'Check the title and the “What’s inside” list still match the new version.',
      'Publish and confirm. The download link stays the same.',
    ],
    check: 'Open the brochure on the website, fill in the form and open the downloaded file.',
    screen: { label: 'Brochures', href: '/admin/collections/brochures' },
  },
  {
    id: 'events-create',
    area: 'events',
    title: 'Set up an event',
    summary: 'Create an event page for a webinar, a fair or your own event.',
    start: 'Sidebar → Events & Insights → Events → “Create new”.',
    steps: [
      'Fill in “Basics”: title, type, start date and time, and where it happens.',
      'Add speakers and the event description.',
      'Publish and confirm. Past events can be archived later; archived events leave the list on the website.',
    ],
    check: 'Open Events and insights on the website and find the event.',
    screen: { label: 'Events', href: '/admin/collections/events' },
  },
  {
    id: 'testimonials',
    area: 'pages',
    title: 'Manage testimonials',
    summary: 'Quotes from partners, used on About and product pages.',
    start: 'Sidebar → Pages → Testimonials.',
    steps: [
      'Open a testimonial or choose “Create new”.',
      'Add the quote, the person and their organisation.',
      'Set the review state once the partner has approved the wording, then publish and confirm.',
    ],
    check: 'Open the About page on the website.',
    screen: { label: 'Testimonials', href: '/admin/collections/testimonials' },
  },
  {
    id: 'partners',
    area: 'pages',
    title: 'Our partners and logos',
    summary: 'Add an institution or agency and its logo for the logo strips.',
    start: 'Sidebar → Pages → Our partners.',
    steps: [
      'Choose “Create new”, add the name and the kind of partner.',
      'Upload the logo. Tick “Logo rights confirmed” only when the partner has agreed; until then the name shows instead.',
      'Publish and confirm.',
    ],
    check: 'Open the About page or the homepage and look at the logo strip.',
    screen: { label: 'Our partners', href: '/admin/collections/organisations' },
  },
  {
    id: 'enquiries-export',
    area: 'enquiries',
    title: 'Export enquiries (CSV)',
    summary: 'Download form submissions, registrations or brochure requests as a spreadsheet.',
    start: 'Sidebar → Enquiries → Form submissions (or Registrations, or Brochure requests).',
    steps: [
      'Choose “Export CSV” above the list.',
      'Open the file in Excel. Treat it as personal data: keep it on work systems and delete it when done.',
    ],
    check: 'The file opens with one row per submission. Each export is written to the audit log.',
    screen: { label: 'Form submissions', href: '/admin/collections/submissions' },
  },
  {
    id: 'users-roles',
    area: 'admin',
    title: 'Users and roles',
    summary: 'Who can edit, publish and see contact data. Administrators only.',
    start: 'Sidebar → Administration → Users (or Roles).',
    steps: [
      'Open a user to change their role or add extra permissions.',
      'A role sets what someone can do in each area: edit drafts, or edit and publish.',
      'Suspend an account to stop someone signing in. You cannot change your own access, and the last administrator cannot be removed.',
    ],
    check: 'The users list shows each person’s access in one line.',
    screen: { label: 'Users', href: '/admin/collections/users' },
  },
  {
    id: 'trouble-draft',
    area: 'trouble',
    title: 'Draft or published: what do visitors see?',
    summary: 'Why your change is not on the website yet.',
    start: 'Look at the status at the top of the editor.',
    steps: [
      '“Draft” means only people in the admin can see your change.',
      '“Published” means visitors see it. If you change a published page, the change stays a draft until you publish again.',
    ],
    check: 'Publish, confirm, then reload the page on the website.',
    screen: { label: 'Site pages', href: '/admin/collections/site-pages' },
  },
  {
    id: 'trouble-publish',
    area: 'trouble',
    title: 'Why can’t I publish?',
    summary: 'Permissions and missing details that block publishing.',
    start: 'Look next to the “Publish changes” button and at any field marked in red.',
    steps: [
      'No publish button: your role can edit drafts in this area but not publish. Ask an administrator.',
      'A field is marked in red: fill it in or correct it, then try again.',
      'The button is greyed out: nothing has changed since the last publish.',
    ],
    check: 'After confirming, the status changes to “Published” and a message appears.',
    screen: { label: 'Overview', href: '/admin' },
  },
  {
    id: 'trouble-downloads',
    area: 'trouble',
    title: 'Brochure downloads not working',
    summary: 'What to check when a visitor cannot get a PDF.',
    start: 'Sidebar → Brochures → Brochures → the brochure.',
    steps: [
      'Check the brochure is published and has a PDF in the file field.',
      'Check the PDF itself opens on your computer.',
      'Look in Brochure requests: if the visitor’s request is there, the form worked.',
    ],
    check: 'Download the brochure yourself from the website and open the file.',
    screen: { label: 'Brochure requests', href: '/admin/collections/brochure-requests' },
  },
  {
    id: 'trouble-registration',
    area: 'trouble',
    title: 'Event registration problems',
    summary: 'What to check when someone says registration did not work.',
    start: 'Sidebar → Events & Insights → Registrations.',
    steps: [
      'Search for the person’s name or email.',
      'If they are not there, check the event is published and its start date is still in the future.',
    ],
    check: 'Register on the event page with a test name, check it appears, then delete the test entry.',
    screen: { label: 'Registrations', href: '/admin/collections/registrations' },
  },
]

export function guideById(id: string | null | undefined): Guide | undefined {
  return id ? GUIDES.find((g) => g.id === id) : undefined
}
