# 08-contact — Contact and Book a demo (Phase 1 slice)

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 4 — implementing (spec, plan and tasks approved 2026-12-10) | #13 Build Contact and Book a demo; #31 Build the submissions collection and public write endpoint (core only, see Scope) | FR-FM-1, FR-FM-2, FR-FM-3, FR-FM-4 (partial), FR-FM-5, FR-EV-5, FR-PB-8, FR-PB-12, FR-SE-1, FR-SE-7 (deferred), Q-11 (interim), Q-12, Q-17; constitution §2–4, §6, §7 | Q-12: no sender, so nothing is emailed; the team reads submissions in the admin. Contact hero photo missing (text-only hero until an editor uploads it) | 03-site-shell (Site settings), 04-hero, 05-homepage (`noBracketHint`, SitePages tabs), 07-audience-pages (its migration first: both change SitePages) |

## Goal
`/contact/` and `/book-a-demo/` become one working page. A visitor picks what they want (demo, brochure, question, Agent Maturity Programme), fills a short form, and the request is **stored in the CMS** where the team can read it. Errors show next to the field. Every link already pointing at `/contact/?type=demo…` starts working.

## Scope
- **In — public page** (one component, FR-FM-1):
  1. **Hero** (04 `Hero`): headline and intro follow the selected type; photo from the `contact` record.
  2. **Type tabs**: Book a demo, Request the brochure, Ask a question, Agent Maturity Programme. Links to `?type=…` (product kept), server-rendered, `aria-current` on the selected one.
  3. **Form** for the selected type (fields under Decisions), with a "Fields marked * are required" intro, submit button and privacy line.
  4. **Success panel** in place of the form after a stored submission: "Thank you, {first name}", per-type text, "Send another request".
  5. **Side panel**: "What happens next" steps for the type; "Contact us directly" with email, phone, company name and address from Site settings.
- **In — preselection** (FR-FM-2): `?product=<slug>` ticks that product (demo), selects it (brochure), adds ": {name}" to the demo heading, and sets organisation type to "Recruitment agency" for SAMS CRM. Unknown slugs are ignored.
- **In — storage** (core of #31, human decision 2026-12-10): a `submissions` collection, written only by the page's server action, rate-limited per IP (FR-FM-3), with a honeypot. Readable and deletable by signed-in users in the admin; nobody can create or edit through the API or admin.
- **In — CMS:** a **Contact content** tab on the `site_pages` record with `key = contact`: per-type text and the side-panel headings. Field labels stay in code (they mirror the stored fields).
- **In — SEO:** `generateMetadata` on both routes.
- **Out:**
  - Email to the visitor or the team (Q-12). The success text promises a reply, not an email receipt.
  - Data permissions on submissions and CSV export (FR-FM-4 full, FR-AC-3; #19/#20). Until then any signed-in user can read them.
  - GA4 conversion events `demo_request`, `contact_submit` (FR-SE-7; needs GA4 and the consent banner, Q-17).
  - Automatic brochure sending; the team sends it by hand from the stored request.
  - CAPTCHA.

## Requirements
| ID | Criterion |
| --- | --- |
| Notion #13 | Build Contact and Book a demo. Note: "Phase 1 posts to email only. Submissions collection lands in Phase 2." **Superseded 2026-12-10 (human): Phase 1 stores submissions in the CMS; email follows Q-12.** |
| Notion #31 | Build the submissions collection and public write endpoint. FR-FM-3, FR-FM-4, Q-11. 08 takes the collection and the rate-limited write; permissions and export stay in #31. |
| FR-FM-1 | `/contact` and `/book-a-demo` render the same component, differing by the `type` query parameter: `demo`, `brochure` or `enquiry`. (The design adds `programme`.) |
| FR-FM-2 | A product-specific call to action carries `?product=<slug>` and pre-selects that product. |
| FR-FM-3 | Every public write endpoint is rate-limited per IP. |
| FR-FM-4 | Submissions are retrievable in the admin. Who may view and export them is governed by data permissions. **Partial**: retrievable; permissions later. |
| FR-FM-5 | Validation errors render inline next to the field, not as a page-level banner. |
| FR-EV-5 | Public pages read only published versions. |
| FR-PB-8 / FR-PB-12 | No bracket-only lines; only safe hrefs. |
| FR-SE-1 | Every route sets title, description, canonical and Open Graph metadata. |
| Q-11 | Where do submissions go? **Interim 2026-12-10 (Omi): a CMS list (Submissions); email or CRM push still needs SAMS's answer.** |

## Design sources
- `SAMS-canvas-build-1796807497-796e/project/Contact.dc.html` (17 KB):
  - CSS lines 15–19 (`.cf`).
  - Hero line 24; body lines 40–100: tab list, success panel, form grid (`.cf`), side panel.
  - Logic lines 113–200: `arrival()` (type/product from the query), field config per type (`cfg` in `baseVals()`, line 143 on), validation messages, success text.
- `…/project/site-data.js` (grep only): `contact` (lines 10–15), `brochure` (lines 68–72), `photos.contact` (alt text), `S.contactLink` (line 267).
- Desktop artboard: 1440 wide, about 1670–1810 tall.

## Decisions
| Decision | Why |
| --- | --- |
| Four types: `demo`, `brochure`, `enquiry`, `programme` (human decision 2026-12-10: the three drawn tabs plus brochure). An unknown `type` falls back to the route's default. | FR-FM-1 names brochure; the design's config already has it. |
| `/book-a-demo/` defaults to `demo`; `/contact/` defaults to `enquiry` ("Contact us"). Each canonicalises to its own path without the query. | The URL says what the page is. The prototype defaults everything to demo; existing site links all pass `?type=` explicitly, so none change. |
| Fields. All types: name\*, work email\*, organisation\*, organisation type (University or college / Recruitment agency / Other organisation). Demo: products (checkboxes, any number), job title, message. Brochure: product of most interest (select, "Not sure yet"). Enquiry: message\*. Programme: message. | As drawn (`cfg` in the artboard). |
| Tabs are links, not client state. Switching type reloads the page. | The selected type is a real URL; no JavaScript needed for it. |
| The form is the one client component; it posts to a **Server Action** (not a JSON route) through `useActionState`, so it also works without JavaScript. | Built-in origin check, no public JSON endpoint, progressive enhancement. The Frontend Conventions tree's `api/submissions/route.ts` is not needed. |
| The server re-validates everything: required fields per type, email format, max lengths (name 120, email 254, organisation 160, job title 120, message 5000), known product keys only. Errors come back per field and render under it with `aria-invalid` and `aria-describedby`. Values are kept. | FR-FM-5, FR-AC-5 spirit: the client is never trusted. |
| Rate limit: at most 5 stored submissions per IP hash in 10 minutes. The IP (first `x-forwarded-for`, else `x-real-ip`) is stored only as `sha256(ip + PAYLOAD_SECRET)`. Over the limit, the form shows one message above the button and stores nothing. | FR-FM-3 without a new table or service; survives restarts and more than one instance. No raw IP is kept. |
| Honeypot: a visually hidden "Website" field. If it is filled, the action reports success and stores nothing. | Cheap spam filter; no CAPTCHA. |
| `submissions` fields: `type`, `name`, `email`, `organisation`, `orgType`, `role`, `products` (relationship, many), `message`, `page` (`contact` or `book-a-demo`), `ipHash` (hidden in the admin), `createdAt`. No drafts. Admin: all read-only; list shows date, type, name, organisation, email. | Real columns per the Data Model rule; `products` is a real relation. **The Data Model page is updated at gate 5** (`SUBMISSIONS` gains `org_type`, `role`, `page`, `ip_hash`; `product_id` becomes a many relation; `data` jsonb not needed). |
| Contact content tab fields: per type `{tabLabel, heading, intro, formIntro, submitLabel, next[]{text}, successText}`; shared `nextHeading`, `directHeading`, `privacyNote`. `successText` supports `{products}` (demo) and `{email}` (brochure). | Editors change wording; the form structure stays in code. |
| The hero headline and intro come from the selected type; the `contact` record's hero gives the photo, alt and page name. | As drawn: the hero title changes with the tab. |
| Side panel contact details come from Site settings (03). | Single source. |

## Phone layout (derived, mobile-first; the plan gives the full table)
- Hero: as 04, text only until a photo exists.
- Tabs wrap onto two lines (no horizontal scroll), each at least 44px tall.
- Form in one column; full-width button.
- Side panel below the form.
- From `--bp-md`: form fields in two columns (message and product checkboxes full width). From `--bp-lg`: form and side panel side by side.

## Client boundaries
- `ContactForm` (`"use client"`): submit state, inline errors and the success panel without a full reload (Frontend Conventions: "Contact and registration forms").

## Verify
- [ ] A migration adds the `submissions` table and the contact content fields and seeds the copy. It has not been applied by an agent. It changes no existing column.
- [ ] `/contact/` shows "Contact us" (enquiry); `/book-a-demo/` shows "Book a demo"; `?type=brochure` and `?type=programme` show those forms; `?type=nope` falls back. Canonicals have no query.
- [ ] `/book-a-demo/?product=sams-pay` ticks SAMS Pay and the heading reads "Book a demo: SAMS Pay"; `product=sams-crm` also sets "Recruitment agency".
- [ ] Submitting with empty required fields shows each error under its field (no banner), keeps the typed values and stores nothing.
- [ ] A valid submission of each type shows the success panel and appears in Admin → Submissions with the right type, fields and products. It cannot be edited there; it can be deleted.
- [ ] The REST API refuses `POST /api/submissions` and anonymous `GET /api/submissions`.
- [ ] The 6th valid submission from one IP within 10 minutes is refused with the rate-limit message and not stored. A filled honeypot stores nothing.
- [ ] With JavaScript disabled, a valid submission is stored and the success panel shows.
- [ ] At 375px: no horizontal page scroll; tabs wrap; one-column form. At 1440px the page matches the artboard.
- [ ] View source shows title, description, canonical and Open Graph tags on both routes.
- [ ] `"use client"` only in `ContactForm`. No hex in TSX. `pnpm lint`, `pnpm lint:css`, `pnpm build` and `pnpm test:int` pass.
