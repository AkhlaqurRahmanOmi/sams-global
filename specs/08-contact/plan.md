# 08-contact — plan

Gate 5 (verified 2026-12-11). Implements `spec.md`. Starts after 07's migration is applied (both change SitePages; `migrate:create` diffs against the latest snapshot). Builds on 03's Site settings, 04's `Hero`, 05's `noBracketHint` and SitePages tabs, and the site-shell products.

## Phone layout (mobile-first, decided before any CSS)

Page background `--section-white-*`.

| Part | base (phone) | `--bp-sm` 480 | `--bp-md` 768 | `--bp-lg` 1024 / `--bp-xl` 1440 |
| --- | --- | --- | --- | --- |
| Hero | 04 `Hero` (wide, no buttons). | — | — | As drawn (copy max 600px). |
| Body | Padding `--space-10`/`--gutter`/`--space-16`. Column: tabs, form (or success), then side panel. | — | — | Two columns: main `flex 1 1 600px`, aside `flex 1 1 300px`, `gap --space-10`, padding 40/32/72. |
| Tabs | `nav` with a list of pill links, wrapping (`flex-wrap`), `gap --space-2`, min-height 44px, `--fs-ui` 600. Selected: `--brand-strong` fill, white text; others white with `--border-hairline`. | — | — | As drawn. |
| Form | White card, `--border-hairline`, `--radius-xl`, padding `--space-5`. One column: intro, fields, product checkboxes (grid `auto-fill, minmax(9.375rem, 1fr)`), submit (`Button` accent, full width), privacy line. Field: label (`--fs-caption` 600), control (min-height 44px), error below (`--alert-fg`, `--fs-small` 600). | Submit auto width, privacy line beside it. | Fields in 2 columns; message, checkboxes and intro span both. Padding `--space-7`. | As drawn. |
| Success | Same card with a 4px `--ok-fg` top rule, `role="status"`: h2, text, "Send another request" (`Button` secondary). | — | — | — |
| Side panel | "What happens next": `--surface-muted` card, `--radius-xl`, ordered list (muted). "Contact us directly": white card, email and phone links, company + address (muted, `--fs-caption`). | — | — | Stacked in the aside column. |

## Approach
1. **Collection** `src/payload/collections/Submissions.ts` (slug `submissions`):
   - Fields per spec; `type` and `orgType` selects, `products` relationship (`hasMany`, → products), `page` select, `ipHash` text (`admin.hidden`), every field `admin.readOnly`.
   - Access: `create: () => false`, `update: () => false`, `read` and `delete`: `authenticated`. The server action writes with the Local API and `overrideAccess: true`.
   - `admin`: `useAsTitle: 'name'`, `defaultColumns: ['createdAt', 'type', 'name', 'organisation', 'email']`, default sort `-createdAt`. Index on `ipHash` and `createdAt`.
   - Register in `payload.config.ts`.
2. **Fields** `src/payload/fields/contactContent.ts` exports `contactContentTab` (named tab `contact`, condition `key === 'contact'`): groups `demo`, `brochure`, `enquiry`, `programme`, each `{tabLabel, heading, intro, formIntro, submitLabel, next[] {text}, successText}`; plus `nextHeading`, `directHeading`, `privacyNote`. Text fields use `noBracketHint`.
3. **SitePages**: add the tab after `agencies`. `pnpm generate:types`, `pnpm generate:importmap`.
4. **Migration** `pnpm payload migrate:create contact`; confirm the SQL only creates `submissions` (+ rels) and adds `contact_*` columns/tables; seed the `contact` record's tab (`_status: published`, `context.disableRevalidate`) from the artboard `cfg`:
   - demo: tab "Book a demo", heading "Book a demo", intro, formIntro "Tell us a little about you and we'll arrange a time.", submit "Request a demo", three next steps, success "We've received your request for a demo of {products} and will be in touch to arrange a time."
   - brochure: tab "Request the brochure", heading, intro "Our company, approach, services and products in one place.", formIntro "We'll email you the SAMS Global Business Brochure 2025.", submit "Send me the brochure", two steps, success "We'll email the brochure to {email}."
   - enquiry: tab "Ask a question", heading "Contact us", intro, formIntro, submit "Send your question", two steps, success "We've received your message and will reply soon."
   - programme: tab "Agent Maturity Programme", heading, intro, formIntro, submit "Register interest", two steps, success as enquiry.
   - shared: "What happens next", "Contact us directly", "We'll use these details only to respond to your request."
   - `down()` drops only what `up()` added. **Not applied by an agent.**
5. **Logic** `src/lib/contact/`:
   - `types.ts`: `CONTACT_TYPES`, `ContactType`, `ORG_TYPES`, field limits.
   - `validate.ts`: `validateContact(type, input, productKeys)` → `{ ok: true, data } | { ok: false, errors: Record<field, message> }`. Messages as drawn ("Please enter your full name.", "Please enter a valid email address."). Pure; unit-tested.
   - `rate-limit.ts`: `hashIp(ip, secret)` and `isOverLimit(count)` (limit 5, window 10 min). Pure; unit-tested.
   - `params.ts`: `resolveType(raw, routeDefault)`, `resolveProduct(slug, products)` → key or null.
6. **Data** `src/lib/contact-page.ts`: `getContactContent()` → `unstable_cache` key `['contact-content', 'v1']`, tag `pageCacheTag('contact')`, published only; typed per-type content.
7. **Server Action** `src/app/(site)/contact/actions.ts` (`'use server'`) `submitContact(prevState, formData)`:
   1. read `type` and `page` from hidden inputs; resolve type;
   2. honeypot filled → return `{ status: 'sent', firstName }` without storing;
   3. validate (product keys from `getSiteShell()`); errors → return `{ status: 'invalid', errors, values }`;
   4. IP from `headers()`; `ipHash`; count `submissions` with that hash and `createdAt` within 10 minutes (Local API `count`); over the limit → `{ status: 'limited', values }`;
   5. `payload.create({ collection: 'submissions', overrideAccess: true, data })`, product keys mapped to ids;
   6. return `{ status: 'sent', firstName, products, email }`. Any thrown error → `{ status: 'error', values }` with a generic message; log the error server-side.
8. **Atoms:** `Input`, `Textarea`, `Select`, `Checkbox`, `FieldError` (Frontend Conventions inventory). Plain elements with BEM classes; `aria-invalid` and `aria-describedby` passed through.
9. **Molecules:** `FormField` (label, control slot, error with id), `CheckboxGroup` (fieldset, legend, help, options), `TypeTabs` (link pills, `aria-current="page"`).
10. **Organisms:**
    - `ContactForm` (`'use client'`): props `type`, `page`, field config, content text, product options, preselected product. `useActionState(submitContact)`; renders the form or the success panel; hidden `type`, `page`, honeypot; submit disabled while pending. Success text substitutes `{products}` ("SAMS" when none) and `{email}`. "Send another request" is a link to the current URL.
    - `ContactAside` (server): next steps + direct contact from Site settings.
11. **Pages:** `app/(site)/contact/page.tsx` exports a shared `ContactPage({ searchParams, route })` (server) and its default export with route `contact`; `app/(site)/book-a-demo/page.tsx` re-exports it with route `book-a-demo`. Hero from `getPageHero('contact')` with headline/intro replaced by the type's heading (+ ": {product}" for demo) and intro. `generateMetadata`: title `{type heading} — SAMS Global`, description = type intro, canonical `/contact/` or `/book-a-demo/`, Open Graph. Per-request (reads `searchParams`).
12. **Tests:** `tests/int/contact.int.spec.ts` for `validateContact`, `resolveType`, `resolveProduct`, `hashIp`, `isOverLimit`.

## Files
| Path | Change |
| --- | --- |
| `src/payload/collections/Submissions.ts`, `src/payload.config.ts` | New collection, registered |
| `src/payload/fields/contactContent.ts`, `src/payload/collections/SitePages.ts` | New tab |
| `migrations/<ts>_contact.{ts,json}`, `migrations/index.ts` | Generated + seed |
| `src/lib/contact/{types,validate,rate-limit,params}.ts`, `src/lib/contact-page.ts` | New |
| `src/app/(site)/contact/{page.tsx,actions.ts}`, `src/app/(site)/book-a-demo/page.tsx` | New |
| `src/components/atoms/{Input,Textarea,Select,Checkbox,FieldError}/` | New |
| `src/components/molecules/{FormField,CheckboxGroup,TypeTabs}/` | New |
| `src/components/organisms/{ContactForm,ContactAside}/` | New |
| `tests/int/contact.int.spec.ts` | New |
| `src/payload-types.ts`, `importMap.js` | Regenerated |

## Schema
New table `submissions` (+ `submissions_rels` for `products`), indexes on `ip_hash` and `created_at`. New `contact_*` columns on `site_pages` / `_site_pages_v` and `next` array tables per type (+ `_v`). **Data Model change at gate 5:** SUBMISSIONS as in the spec's Decisions; SITE_PAGES gains the contact fields.

## Subagents
- `payload-expert`: steps 1–4.
- `nextjs-expert`: steps 5–7, 11–12.
- `theme-css-expert`: steps 8–10 CSS.
- `spec-reviewer`: before gate 5.

## Risks
- `x-forwarded-for` is only trustworthy behind a proxy that sets it (Q-4, host undecided). Without one, every visitor may share one hash. Record this on #16 (deployment): the proxy must set the header.
- The rate limit counts stored rows, so a flood of invalid posts is not limited. They store nothing and cost one validation each; acceptable for Phase 1.
- Personal data now lands in the database. Any signed-in user can read it until #19/#20 (data permissions). Users are created by an admin only (no public signup, constitution §7).
- Nobody is notified of a new submission until Q-12. The team must check Admin → Submissions; say so at gate 5.
- `useActionState` without JavaScript: the action must return state the server render can show (success panel or errors). Verify with JS disabled.
