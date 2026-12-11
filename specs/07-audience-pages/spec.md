# 07-audience-pages — For institutions and For agencies (Phase 1 slice)

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 5 — verified (signed off 2026-12-11) | #9 Build the For institutions page, #10 Build the For agencies page | FR-EV-5, FR-PB-3, FR-PB-8, FR-PB-12, FR-SE-1, FR-ST-4 and FR-ST-5 (deferred), Q-8, Q-9, Q-10; constitution §2–4, §6 | Hero photos missing (an editor uploads them; text-only hero until then). Q-10: the Agent Maturity links point to `/agent-maturity-programme/`, which 404s until #11 | 04-hero, 05-homepage (`noBracketHint`, SitePages tabs), 06-product-pages (Products logos, accents) |

## Goal
`/institutions/` and `/agencies/` become real pages: the hero from 04, then every section that has a real content source today, with all body text editable in the CMS. Sections whose data arrives with later tasks stay out rather than showing placeholder data.

## Scope
- **In — CMS:**
  - An **Institutions content** tab on the `site_pages` record with `key = institutions`, and an **Agencies content** tab on the record with `key = agencies`. Each is shown only for its record (`admin.condition`). Fields under Decisions.
  - A migration adding the columns and seeding the copy from `Institutions.dc.html` and `Agencies.dc.html`. A human applies it.
- **In — For institutions, in artboard order:**
  1. **Hero** (04 `HeroBlend`, as drawn), primary button "Book a demo" → `#book-demo`.
  2. **Products for institutions**: heading; three cards (product logo, heading, text, "Explore {name} →" to the product page); the "Each platform can be adopted on its own…" line with a check icon.
  3. **How universities use SAMS**: heading, intro, three cards (illustration, product name, heading, text, link to the product page).
  4. **Agent Maturity Programme** strip: eyebrow, heading, text, link.
  5. **Book a demo** panel (`id="book-demo"`): heading, text, button, and "Or contact us: {email} · {phone}" from Site settings.
- **In — For agencies, in artboard order:**
  1. **Hero** (04 `Hero`), two buttons: "Explore SAMS CRM" and "Book a CRM demo" (`/contact/?type=demo&product=sams-crm`).
  2. **From first enquiry to enrolment**: SAMS CRM logo, heading, intro, "Example student" badge, five numbered stages with arrows (last stage green as drawn), "Explore SAMS CRM" button and "Book a CRM demo" link.
  3. **What SAMS CRM does for your team**: heading, three illustrated tiles, link.
  4. **Agent Maturity Programme** card: eyebrow, heading, text, button.
- **In — SEO:** `generateMetadata` on both routes (title, description, canonical, Open Graph).
- **Out (each lands with its own task; nothing is faked meanwhile):**
  - "Trusted by institutions" on For institutions: logo strip (#22, Q-9), the three statistics (#24/#25, FR-ST-4, Q-8) and the "What our Partners Say" link (testimonials page not built). The whole section is omitted.
  - Promo cards ("Featured") on both pages.
  - Per-section show/hide switches (the prototype's `sectionOn`); every seeded section renders while it has content.

## Requirements
| ID | Criterion |
| --- | --- |
| Notion #9 | Build the For institutions page. FR-ST-4. |
| Notion #10 | Build the For agencies page. |
| FR-EV-5 | Public pages read only published versions. A draft never appears, new or edited. |
| FR-PB-3 | Backgrounds are warm white, pale blue-grey and deep teal only. |
| FR-PB-8 | Lines that are only a bracketed starter hint, such as `[Session title]`, are never published. |
| FR-PB-12 | Only `https`, `mailto`, `tel`, in-page anchors and internal routes are accepted as hrefs. |
| FR-SE-1 | Every route sets title, description, canonical and Open Graph metadata. |
| FR-ST-4 / FR-ST-5 | Three figures on For institutions; illustrative figures never render. **Deferred**: no figure renders in 07. |
| Q-5 | Phone layouts are derived mobile-first by development. |
| Q-10 | Agent Maturity Programme location is open. Links point to `/agent-maturity-programme/` (human decision 2026-12-10); editable fields. |

## Design sources
- `SAMS-canvas-build-1796807497-796e/project/Institutions.dc.html` (24 KB):
  - CSS lines 16–50 (`.ipc-*`, `.uses-*`, `.amp-q`).
  - Hero line 56; products lines 73–88; evidence lines 90–117 (**out**); uses lines 119–173 (three inline SVGs); AMP lines 175–186; book-demo lines 188–201; promos line 203 (**out**).
  - Copy: `content()` lines 210–233.
- `…/project/Agencies.dc.html` (15 KB):
  - CSS lines 16–25 (`.flow`, `.crm-*`).
  - Hero line 31; workflow lines 51–78; tiles lines 80–127 (three inline SVGs); AMP lines 129–140; promos line 142 (**out**).
  - Copy: `content()` lines 149–172.
- `…/project/site-data.js` (grep only): `photos.institutions`, `photos.agencies` (alt text), `pages` entries for `institutions` and `agencies` (lines ~658–661).
- Desktop artboards: 1440 wide; For institutions about 2520 tall, For agencies about 1840. Without the omitted sections the institutions page is shorter; that is expected.

## Decisions
| Decision | Why |
| --- | --- |
| Body text lives in the CMS (human decision 2026-12-10), the same pattern as the homepage: a conditional named tab per record, stored as real columns. | Editors change copy without a deploy. **The Data Model page is updated at gate 5.** |
| Institutions fields: `products{heading, independence, items[]{product, heading, text, linkLabel}}`; `uses{heading, intro, items[]{product, illustration, heading, text, linkLabel}}`; `programme{eyebrow, heading, text, linkLabel, href}`; `demo{heading, text, label, href}`. | Mirrors the artboard. `product` is a relationship to Products, so logo, name, accent and route come from one place. |
| Agencies fields: `workflow{heading, intro, badge, stages[]{name, text}, primaryLabel, primaryHref, secondaryLabel, secondaryHref}`; `tiles{heading, items[]{illustration, heading, text}, linkLabel, href}`; `programme{eyebrow, heading, text, label, href}`. | Mirrors the artboard. Arrays let editors add or remove stages and tiles. |
| The institutions product-card copy is its own field, not Products `card`. | The artboard's text differs from the homepage cards ("Manage your agency network" / "Bring agent records…"). |
| Illustrations are one server atom, `SceneIllustration`, with six scenes (`manage-records`, `planner-trip`, `pay-match`, `crm-capture`, `crm-followups`, `crm-applications`), chosen by a select field on each item. Colours are classes mapped to tokens and the item's product `--accent-*`; the artboard's `aria-label` text is kept. | Constitution: no colour literals outside `theme.css`. Editors can reorder items without the drawing going wrong. |
| The Agent Maturity section is one organism, `ProgrammeCallout`, with a `strip` variant (institutions) and a `card` variant (agencies). | Same content shape, two drawn treatments. |
| The institutions demo panel is a light variant of 06 `CtaBand` (white card, orange top rule) with an optional contact line. | Reuse, not a second CTA component. |
| The SAMS CRM logo in the workflow section comes from the CRM product record (`logo`). | Single source; no new upload field. |
| Links to products use each product's route from Products (`/products/<slug>/`). | Routes stay correct if a slug changes. |
| Both pages and all their sections are server components. | No interaction needs client state. |

## Phone layout (derived, mobile-first; the plan gives the full table)
- Hero: as 04 (text, then buttons stacked full width on phones).
- Institutions products and uses: one column; two from `--bp-md`; three from `--bp-lg`.
- Agencies workflow: stages stacked vertically with downward arrows; a row with right arrows from `--bp-lg`.
- CRM tiles: one column; three from `--bp-lg`.
- Programme callout and demo panel: text, then the action full width; side by side from `--bp-md`.

## Client boundaries
None.

## Verify
- [ ] A migration adds the institutions and agencies fields and seeds the copy. It has not been applied by an agent. It changes no existing column.
- [ ] Admin: the Institutions content tab appears only on the `institutions` record, the Agencies content tab only on `agencies`. A stage or tile can be added and removed. A bracket-only line and a `javascript:` href are rejected.
- [ ] `/institutions/` renders hero, products, uses, programme strip and demo panel, in that order, from published data. `/agencies/` renders hero, workflow, tiles and programme card. A draft edit does not show; publishing it does.
- [ ] Product links resolve to `/products/<slug>/`; the hero button jumps to `#book-demo`; "Book a CRM demo" goes to `/contact/?type=demo&product=sams-crm`.
- [ ] No logo strip, statistics, testimonials link or promo cards render.
- [ ] At 375px: no horizontal page scroll; cards, stages and tiles stacked. At 1440px the sections match the artboards.
- [ ] View source on both routes shows title, description, canonical (`/institutions/`, `/agencies/`) and Open Graph tags.
- [ ] No `"use client"` in the new files. No hex in TSX.
- [ ] `pnpm lint`, `pnpm lint:css`, `pnpm build` and `pnpm test:int` pass.
