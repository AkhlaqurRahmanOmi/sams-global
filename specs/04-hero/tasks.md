# 04-hero — tasks

Gate 5 (verified, signed off 2026-12-10). Each task is small enough to finish and check in one sitting. Tick it when its check passes.

## CMS
- [x] T1 — Grep `site-data.js` for each of the 12 built-in pages' hero defaults (headline, intro, buttons); record them in Notes, flag pages with none · check: table in Notes
- [x] T2 — `src/payload/fields/hero.ts` (group, crop ranges, layout select, label/href pair validation) · owner: `payload-expert` · check: unit test: label without href rejected, crop out of range rejected
- [x] T3 — `SitePages` collection (key select unique, read-only route, drafts, no delete, revalidate hook `page:<key>`) · check: `tsc --noEmit`
- [x] T4 — Register; `pnpm generate:types`, `pnpm generate:importmap` · check: `tsc --noEmit`
- [x] T5 — `pnpm payload migrate:create site_pages`, then seed the 12 pages from T1 (published, no images) and `down()` · check: file reviewed; **not applied** — ask the human to run `pnpm payload migrate`

## Data and theme
- [x] T6 — `src/lib/hero.ts` (`getPageHero`, `unstable_cache`, tag `page:<key>`, `draft: false`, complete-button filter) · check: `tsc --noEmit`
- [x] T7 — Theme additions: `--hero-fade-x`, `--hero-fade-y`, `--hero-shade`, stop and width tokens (wide + narrow), `--hero-photo-min-h`, `--hero-ratio-phone`, `--ls-eyebrow` · owner: `theme-css-expert` · check: `pnpm lint:css`

## Components
- [x] T8 — Atom `Eyebrow` · check: `pnpm lint`
- [x] T9 — Molecule `HeroPicture` (`getImageProps`, `<picture>` phone default + desktop at 768px, crop via custom properties, LCP priority) · owner: `nextjs-expert` · check: `pnpm lint`
- [x] T10 — Organism `Hero` + CSS, mobile-first per plan table; `--narrow` and `--noimg` modifiers · check: `pnpm lint:css`
- [x] T11 — Organism `HeroBlend` + CSS, mobile-first per plan table · check: `pnpm lint:css`
- [x] T12 — `/` renders `Hero` from `home`; dev-only `_preview/hero-blend` with production `notFound()` · check: `/` 200; preview 404 in `pnpm build && pnpm start`

## Verify
- [x] T13 — Admin: hero group present; bad href and empty headline rejected (spec Verify 2) · check: done in browser
- [x] T14 — Draft vs publish headline on `home` (spec Verify 3) · check: observed
- [x] T15 — Upload a test desktop + phone image: 375px and 1440px layouts, crop moves only the image (spec Verify 4–5) · check: screenshots + devtools
- [x] T16 — HeroBlend with and without image; alt never empty (spec Verify 6–7) · check: observed
- [x] T17 — No `"use client"` in new files; `pnpm lint`, `pnpm build` · check: all pass
- [x] T18 — `spec-reviewer` pass, then ask the human for Gate 5 · check: no failures
- [x] T19 — After Gate 5: add `hero_phone_media_id`, `hero_eyebrow`, `hero_note`, `hero_layout` to Notion Data Model `SITE_PAGES` · check: Notion updated

## Notes

### T1 — Built-in page hero defaults (`site-data.js` `S.sitePages` & `.dc.html`)

| Key | Name | Route | Layout | Eyebrow | Headline | Intro | Primary | Secondary | Note | Photo alt (for editor upload) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `home` | Homepage | `/` | `wide` | — | Software for the people who run international recruitment. | Practical tools that help universities and recruitment agencies work together with clarity, control and compliance. | — | — | — | `fair`: A prospective student speaking with two advisers at an international recruitment fair. |
| `institutions` | For institutions | `/institutions` | `narrow` | — | Manage the work behind international recruitment | Keep track of your agency network, plan recruitment activity and verify commission claims. Start with the part of your operation you want to improve. | Book a demo → `#book-demo` | — | — | `institutions`: Three university colleagues reviewing a recruitment plan together at a table. |
| `agencies` | For agencies | `/agencies` | `narrow` | — | Keep track of every student enquiry and application | SAMS CRM gives your team one place to see who needs a follow-up, where each application stands and what to do next. | Explore SAMS CRM → `/products/sams-crm` | Book a CRM demo → `/contact?type=demo&product=sams-crm` | — | `agencies`: An agency counsellor talking a student through course options in a university brochure. |
| `pay` | SAMS Pay | `/products/sams-pay` | `narrow` | — | Verify agent commission with confidence | SAMS Pay matches agents’ commission claims against your enrolment data, flags anything that doesn’t match and keeps a record of every decision. | — | — | — | `institutions`: Three university colleagues reviewing a recruitment plan together at a table. |
| `manage` | SAMS Manage | `/products/sams-manage` | `narrow` | — | Manage your agency network | SAMS Manage brings agent records, contracts, documents and reviews into one place, so your team can see what’s current and what needs attention. | — | — | — | `institutions`: Three university colleagues reviewing a recruitment plan together at a table. |
| `planner` | SAMS Planner | `/products/sams-planner` | `narrow` | — | Plan recruitment trips and events | SAMS Planner helps your team plan trips and events, track costs against budgets and get activity approved before anything is booked. | — | — | — | `institutions`: Three university colleagues reviewing a recruitment plan together at a table. |
| `crm` | SAMS CRM | `/products/sams-crm` | `narrow` | — | Keep track of every student enquiry and application | SAMS CRM gives your team one place to see who needs a follow-up, where each application stands and what to do next. | — | — | — | `agencies`: An agency counsellor talking a student through course options in a university brochure. |
| `programme` | Agent Maturity Programme | `/agent-maturity-programme` | `wide` | A SAMS Global initiative | Agent Maturity Programme | A structured self-assessment for international student recruitment agencies. It looks at how an agency works across three areas: Visibility, Governance and Digital. | Explore the Agent Maturity Programme → `https://agent-maturity-programme.lovable.app/` | — | Opens the programme’s own site in a new tab. | `defaultImage` / `fair`: Illustration of a fictional university campus: modern teaching buildings around a green lawn with trees and paths. |
| `about` | About us | `/about` | `wide` | — | Technology built by people who know international recruitment | We connect universities, colleges and education agents through software that makes recruitment more transparent, efficient and compliant. Our products are shaped with the institutions that use them every day. | — | — | — | `about`: Four colleagues with lanyards talking as they walk through a bright university atrium. |
| `events` | Events and Insights | `/events-and-insights` | `wide` | — | Events and Insights | Upcoming events, write-ups from past events, webinar recordings and articles on international recruitment. | — | — | — | `events`: A panel of three speakers in conversation in front of an audience at a higher education event. |
| `brochures` | Brochures | `/brochures` | `wide` | — | Read more about SAMS | Download our brochures to share with colleagues. Tell us who you are and the PDF is yours straight away. | — | — | — | `noImage: true` |
| `contact` | Contact and Book a demo | `/contact` | `wide` | — | Contact and Book a demo | — | — | — | — | `contact`: A smiling colleague in conversation with a visitor across a table with a laptop. |

**Flagged (no hero defaults in `sitePages`):**
- `contact` (`imageOnly: true` in `site-data.js`; `Contact.dc.html` swaps headline/intro per tab). Seeded with headline = page name (`Contact and Book a demo`), intro empty, per `plan.md`.

### Implementation notes
- Preview route lives at `src/app/(site)/%5Fpreview/hero-blend/page.tsx` (`%5F` escapes the leading underscore so Next.js App Router serves `/_preview/hero-blend/` in dev; returns `notFound()` when `NODE_ENV === 'production'`).
- `migrations/20261210_085619_site_pages.ts` created and reviewed; not applied (constitution §6 — human runs `pnpm payload migrate`).

### Verification run 2026-12-10 (migration `20261210_085619_site_pages` applied by the human)
- API: 12 `site-pages`, all published. `/` renders `Hero` (text-only, `c-hero--noimg`) from `home`. Title aligns with the header logo at 1440px; no overflow at 375px.
- T12: `/` 200; `/_preview/hero-blend/` 200 in dev and **404 under `next start`**.
- **Defect fixed:** `HeroBlend --noimg` text sat at 20px on desktop (the base `--noimg` padding shorthand beat the `--bp-md` rule). The base rule now sets only `padding-top`; the desktop `--noimg` rule sets top, left and right using `100%`, so the title aligns with the header (125px at 1440).
- HeroBlend: eyebrow border white 45%, orange primary, external link opens in a new tab with a screen-reader note.
- Checks: tsc, 9 unit tests, lint (0 errors), stylelint, no `use client`, no literals, build.
- T13–T16: done by the human 2026-12-10, all pass (admin rejection, draft vs publish, desktop + phone images with crop, alt from Media).

### T18 spec-reviewer (2026-12-10)
- Fixed: `down()` dropped the locked-documents FK after `DROP TABLE … CASCADE` had already removed it; it now drops it first, with `IF EXISTS`. Only `down()` changed; `up()` is unchanged.
- Fixed: the `768px` literals in TSX `media`/`sizes` now use `MQ_MD` from `src/lib/breakpoints.ts`, which mirrors `--bp-md`.
- Resolved (human, 2026-12-10): spec amended, alt text stays in the T1 Notes. Was: spec Assets said the alt text is "copied into the seed as a note for editors"; the applied seed has none. The alt text lives in the T1 Notes table, and Media `alt` is required.
- Nits not fixed: two-column HeroBlend uses `100vw` (half a scrollbar off); bottom padding 64/40 vs the design's 60/44; `quality: 100`; no desktop-image preload; dead alt fallback in `lib/hero.ts`; `migrations/` not yet committed.
- T19: Notion Data Model updated 2026-12-10 (SITE_PAGES: hero_eyebrow, hero_phone_media_id, hero_note, hero_layout; PRODUCTS: footer_order from 03).
