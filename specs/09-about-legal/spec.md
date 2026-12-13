# 09-about-legal — About us, partners, testimonials and the four legal pages

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 5 — verified (signed off 2026-12-12) | #74 Build the About page (new row); #22 Build the organisations collection (About lists only; homepage strip later); #23 Build the testimonials collection, quote variant only; #14 Build the four legal pages as static routes | FR-TS-1, FR-TS-2, FR-TS-3, FR-TS-4, FR-TS-10 (partial), FR-SE-1, FR-SE-4, FR-EV-5, FR-PB-8, FR-PB-12, FR-ST-4 (About slot, deferred), Q-6, Q-7, Q-9, Q-13; constitution §2–4, §6 | Q-9: no logo shows until its rights are confirmed (a name tile shows instead). Q-6/Q-7: Keele and Leeds quotes stay unpublished. Q-13: legal wording is confirmed at launch, not here. About hero photo and logo files: an editor uploads them | 04-hero, 05-homepage (`noBracketHint`, SitePages tabs), 06 (Products), 08-contact (its migration first: both change SitePages) |

## Goal
`/about/` becomes a real page with its partner sections fed from two new shared collections, **Organisations** and **Testimonials**, so the homepage logo strip and the testimonials page can reuse them later. The four legal pages go live at their existing URLs with the wording kept word for word.

## Scope
- **In — CMS:**
  - **Organisations** collection (#22): one record per university, agency or sector body, with an optional logo that shows only after its rights are confirmed.
  - **Testimonials** collection (#23, quote variant): quote, organisation, product, review state, order, archived. A record in `check` cannot be published (FR-TS-4).
  - An **About content** tab on the `site_pages` record with `key = about` (fields under Decisions), including the team list and the ordered partner lists.
  - One migration that adds all of it and seeds the copy, 13 organisations and 8 testimonials. A human applies it.
- **In — `/about/`, in artboard order:**
  1. **Hero** (04 `Hero`, tall): eyebrow "About SAMS Global", headline, intro, button "Our partners ↓" → `#our-partners`.
  2. **Our story**: heading, lead, two paragraphs, milestone timeline (years joined by arrows on desktop, a vertical line on phone).
  3. **How we work** (pale): heading, lead, three step cards.
  4. **Our partners** (`id="our-partners"`): eyebrow, heading, lead; then
     - **What our customers say**: heading, intro, quote cards (logo or name, product tag, quote, institution);
     - **Development partners**: heading, two paragraphs, logo grid;
     - **Strategic collaborations**: heading, intro, cards (name, description, "Visit {name} ↗" in a new tab).
  5. **Meet Our Core Team** (pale): heading, lead, six person cards (initials, name, role) linking to LinkedIn in a new tab.
  6. **Closing band** (deep teal): heading, text, "Book a demo" → `/book-a-demo/`, "Contact us" → `/contact/`.
- **In — legal pages:** `/terms-and-conditions/`, `/privacy-policy/`, `/data-processing-agreement/`, `/data-security/`, one template, text word for word from `policies-data.js`. Each has a band (breadcrumb Home / Legal, eyebrow, title), a side column (list of the four legal pages, "On this page" contents) and the body.
- **In — SEO:** `generateMetadata` on all five routes; legal canonicals keep the trailing slash (FR-SE-4).
- **Out:**
  - The About statistics strip (FR-ST-4 About slot): the Statistics spec (#24–#26) adds it. The section is omitted, not faked.
  - `/what-our-partners-say/` and video testimonials (#51–#53).
  - The homepage logo strip (#22's other half) and the homepage "Trusted by" section; they read the same Organisations later.
  - Per-area editor rights (FR-TS-10, #19/#20): until then any signed-in user can edit, publish, archive.
  - Legal text editing in the CMS. The text changes only by a code change after SAMS confirms it (Q-13).

## Requirements
| ID | Criterion |
| --- | --- |
| Notion #74 (new) | Build the About page. |
| Notion #22 | Build the organisations collection and homepage logo strip. "Replaces four overlapping lists. logo_rights_confirmed gates publishing." Q-9. **09 takes the collection and the About lists; the homepage strip comes later.** |
| Notion #23 | Build the testimonials collection, quote variant only. "Two seeded records are in check state and must not publish." FR-TS-1–4, FR-TS-10. |
| Notion #14 | Build the four legal pages as static routes. "Verbatim wording. Trailing slashes preserved." FR-SE-4, Q-13. |
| FR-TS-1 | One shared set feeds both the About page and `/what-our-partners-say`. Both read the same published rows. |
| FR-TS-2 | Each record has a published version, an optional draft and an archived flag. Published order is stored separately from any draft order. |
| FR-TS-3 | Quote wording and attribution are stored verbatim. Editing is a deliberate act, not a normalisation. |
| FR-TS-4 | A record in `check` review state does not publish until someone confirms it. |
| FR-TS-10 | Create, edit, reorder and save drafts require `pages` edit rights; publishing requires `pages` publish rights; archive and restore are administrator-only. **Deferred to #19/#20.** |
| FR-SE-1 | Every route sets title, description, canonical and Open Graph metadata. |
| FR-SE-4 | The four legal routes keep trailing slashes and self-canonicalise to that form. |
| FR-EV-5 | Public pages read only published versions. A draft never appears, new or edited. |
| FR-PB-8 / FR-PB-12 | No bracket-only lines; only `https`, `mailto`, `tel`, anchors and internal routes as hrefs. |
| Q-9 | Logo usage rights confirmed in writing? **Open.** Handled by `logoRightsConfirmed`. |
| Q-13 | Are the legal pages current? **Open; launch check.** |

## Design sources
- `SAMS-canvas-build-1796807497-796e/project/About.dc.html` (21 KB): CSS lines 8–69; hero 75–91; story 93–107; how 109–116; partners 118–183 (stats 126–140 out; quotes 142–153; development partners 155–167; collaborations 169–181); team 185–192; closing band 194–199; data in `renderVals()` lines 206–250 (milestones, how, team).
- `…/project/site-data.js` (grep only): `partners` (lines 205–245: testimonials, developmentPartners, collaborations), `logos` (148–157), `partnerLogos` (after 245), `photos.about`.
- `…/project/PolicyPage.dc.html`: template (lines 51–80), parser `parse()` and `segs()` (lines 84–130).
- `…/project/policies-data.js`: `SAMS_POLICY_SOURCE` keys `terms`, `privacy`, `dpa`, `security`. Copied, never edited.
- Desktop artboards: About 1440 × ~4200; legal 1440 × ~2400.

## Decisions
| Decision | Why |
| --- | --- |
| **Organisations** fields: `name`\* (unique), `kind` select (`university`, `agency`, `sector-body`), `logo` (upload → media, optional), `logoRightsConfirmed` checkbox (default off), `website` (`hrefField`, optional), `description` (textarea, optional). Drafts on. A logo renders only when it exists **and** `logoRightsConfirmed` is on; otherwise a name tile shows. | One list replaces four (Notion #22). Q-9 stays open without blocking the page. The prototype's "Logo file to upload" hint is admin wording and never shows publicly. |
| **Testimonials** fields: `organisation`\* (→ organisations), `product` (→ products, optional; tag reads "SAMS Global" when empty), `quote`\* (textarea, stored as typed, no trimming or quote-mark rewriting), `reviewState` (`approved`, `check`; default `check`), `reviewNote` (admin only), `sortOrder` (number), `archived` checkbox. Drafts on. | FR-TS-1–3. `sortOrder` lives on the versioned record, so the published order and a draft order are separate (FR-TS-2). |
| Publish gate: a `beforeChange` hook refuses `_status: 'published'` while `reviewState = 'check'`, with the message "Confirm this testimonial (set review state to Approved) before publishing." Drafts save freely. | FR-TS-4, enforced on the server, not the button. |
| About quotes: published, not archived, `reviewState = approved` testimonials, by `sortOrder`. The logo follows the organisation's rule. | FR-TS-1: the same query serves `/what-our-partners-say/` later. |
| About content tab (`about`): `heroButtonLabel`; `story {heading, lead, paragraphs[] (max 4), milestones[] {year, text, product?}}`; `how {heading, lead, items[] {title, text} (max 4)}`; `partners {eyebrow, heading, lead}`; `quotes {heading, intro}`; `devPartners {heading, paragraphs[] (max 3), organisations (→ organisations, hasMany, ordered)}`; `collaborations {heading, intro, organisations (→ organisations, hasMany, ordered)}`; `team {heading, lead, people[] {name, role, linkedin (hrefField, https)} (max 12)}`; `closing {heading, text}`. Text uses `noBracketHint`. | Same pattern as 07: editors change copy and lists; layout stays in code. Order lives on the About record, so each page orders its own lists. |
| Milestone colour: the linked product's accent (custom property, as 06), else `--brand`. | The artboard colours are the product accents; no new colour tokens. |
| Team initials come from the name (first letter of the first and last word). No photos. | As drawn. |
| Collaboration and LinkedIn links open in a new tab with `rel="noopener"` and a visually hidden "(opens in a new tab)". | As drawn; accessible. |
| Closing-band buttons are fixed links (`/book-a-demo/`, `/contact/`); only the heading and text are content. | They are routes, not copy. |
| **Legal text** lives in `src/content/policies.ts`, a copy of `SAMS_POLICY_SOURCE` with the strings unchanged. A unit test compares each string with `policies-data.js` byte for byte. | Notion #14: static routes, verbatim. Q-13 is answered by SAMS, then the file changes in a reviewed commit. |
| The legal parser (`src/lib/policy.ts`) follows the prototype's `parse()`: first `H1` is the title; a paragraph that is wholly bold becomes a section heading (same words); spacer lines of only `&nbsp;` are dropped; `LI[UL]`/`LI[OL]` lines group into lists; inline `<strong>`, `<em>`, `<br>`, `<a>` become React elements. **No `dangerouslySetInnerHTML`.** An `<a>` keeps its href only if it passes `validateHref` from `src/payload/fields/href.ts` (FR-PB-12; today the source has no links), else its text renders plain. | Layout only, words unchanged (as the prototype). Server-rendered, no injection surface. |
| "On this page" lists the section headings. Phone: a `<details>` disclosure (no JavaScript). From `--bp-lg`: a sticky side column. | As drawn; works without JS. |
| Legal routes are four static `page.tsx` files sharing one `PolicyPage` template; each is fully static (no data fetch beyond the site shell). | Fast, cacheable, matches the Notion note. |

## Phone layout (derived, mobile-first; the plan gives the full table)
- About: every multi-column block stacks; timeline vertical with a line and dots; quote, partner and collaboration grids one column (partner logos two columns); team one column, two from `--bp-sm`, three from `--bp-lg`; closing band buttons full width.
- Legal: band, then the "On this page" disclosure, the legal-pages list, then the body; side column only from `--bp-lg`.

## Client boundaries
None. Every part is a server component.

## Verify
- [ ] One migration adds `organisations`, `testimonials` (+ versions) and the `about_*` fields, and seeds 13 organisations, 8 testimonials (6 approved and published, Keele and Leeds in `check` as drafts) and the About copy. It changes no existing column. Not applied by an agent.
- [ ] Publishing a testimonial in `check` is refused with the message; after setting Approved it publishes.
- [ ] `/about/` shows the sections in spec order; quotes show only the 6 approved ones in `sortOrder`; no logo shows while `logoRightsConfirmed` is off (name tiles instead); turning it on with a logo uploaded shows the logo after publish.
- [ ] A draft edit to the About copy or a testimonial does not appear until published; archiving a testimonial removes it.
- [ ] Team cards link to LinkedIn in a new tab; collaboration links open the organisation's site; "Our partners ↓" jumps to the section below the sticky header.
- [ ] The four legal routes render; each title, heading and paragraph matches `policies-data.js` (unit test passes); the page source has no `dangerouslySetInnerHTML` output from policy text; canonicals end in `/`.
- [ ] At 375px: no horizontal scroll on `/about/` and a legal page; timeline vertical; "On this page" is a disclosure. At 1440px both match the artboards.
- [ ] View source shows title, description, canonical and Open Graph tags on all five routes.
- [ ] No `"use client"` added. No hex in TSX. `pnpm lint`, `pnpm lint:css`, `pnpm build` and `pnpm test:int` pass.
