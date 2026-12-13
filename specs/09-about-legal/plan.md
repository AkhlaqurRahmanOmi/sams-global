# 09-about-legal — plan

Gate 5 (verified, signed off 2026-12-12). Implements `spec.md`. Starts after 08's migration is applied (both change SitePages; `migrate:create` diffs against the latest snapshot). Builds on 04's `Hero`, 05's `noBracketHint` and SitePages tabs, 03's `hrefField`/`validateHref` and `Breadcrumb`, 06's product accents.

## Phone layout (mobile-first, decided before any CSS)

| Part | base (phone) | `--bp-sm` 480 | `--bp-md` 768 | `--bp-lg` 1024 / `--bp-xl` 1440 |
| --- | --- | --- | --- | --- |
| About hero | 04 `Hero` (tall), eyebrow, button full width. | — | Button auto width. | As drawn (copy max 640px). |
| Section shell | `--section-*` background, padding `--section-pad-y-sm` / `--gutter`, content max `--content-max`. | — | — | Padding `--section-pad-y-md` / `--gutter-wide`. |
| Our story | Heading + lead, then paragraphs, then timeline. Timeline: vertical list, `padding-left --space-5`, a 2px `--line` rule on the left, a dot (`--dot-size-md`, milestone colour) per item; cards `--surface-muted`, top rule `--border-width-thick` in the milestone colour; no arrows. | — | — | Two columns (`flex 1 1 420px` / `1 1 520px`, gap `--space-12`); timeline is a row of equal cards joined by arrow icons. |
| How we work | Pale. One column of white cards, top rule `--border-width-thick --brand`, `--radius-xl`, padding `--space-6`. | — | `auto-fit, minmax(15rem, 1fr)`. | As drawn. |
| Our partners | Intro (eyebrow, h2, lead max 820px). Sub-blocks separated by `--border-hairline` + `--space-12` top padding. | — | — | Gap `--space-14`. |
| Quote cards | One column. White card, `--border-hairline`, `--radius-xl`, padding `--space-6`: row (logo box 255∶100 or name tile, product tag pill `--surface-muted`), blockquote, figcaption (`--brand-strong`, `--fs-caption` 600). | — | `auto-fill, minmax(20rem, 1fr)`. | As drawn. |
| Development partners | Text, then logo grid two columns; tile = logo box (255∶100, `--border-hairline`, `--radius-md`) or name tile (same box, name centred, `--brand-strong` 600). | — | — | Text `1 1 340px` beside grid `2 1 520px` (`auto-fill, minmax(11.25rem, 1fr)`). |
| Collaborations | One column of white cards: name (`--fs-card` 700, `--brand-strong`), description (muted), "Visit {name} ↗". | — | Two columns. | As drawn. |
| Team | Pale. One column of white person cards (initials circle `--brand`, name 600, role muted), whole card is the link; hover border `--brand`. | Two columns. | — | Three columns. |
| Closing band | `--section-teal-*`. Heading, text, then buttons stacked full width (`Button` accent; second `Button` outline on dark). | — | Buttons inline. | Text `1 1 440px` beside buttons. |
| Legal band | `--section-teal-*` band: `Breadcrumb` (Home / Legal, inverse), eyebrow "Legal", h1. | — | — | As drawn. |
| Legal body | Column: "On this page" `<details>` (summary 44px tall), legal-pages list (`nav`, `aria-current="page"`), article. Body text max `--content-max` 760px-equivalent token; h2/h3/h4 per parser; lists indented `--space-6`. | — | — | Grid: side column (≈ 280px token) sticky (`top` = header height + `--space-6`) with the pages list and the desktop "On this page" list; `<details>` hidden. |

New tokens (added to `theme.css` only if no existing token fits, named by role): `--logo-box-ratio`, `--legal-side-w`, `--legal-body-max-w`, `--timeline-rule-w`.

## Approach
1. **Collections** (`payload-expert`):
   - `src/payload/collections/Organisations.ts` (slug `organisations`): fields per spec; `versions.drafts`; access read `authenticatedOrPublished`, create/update/delete `authenticated`; `admin.useAsTitle: 'name'`, columns name, kind, logoRightsConfirmed, `_status`; `afterChange`/`afterDelete` revalidate tag `organisations`.
   - `src/payload/collections/Testimonials.ts` (slug `testimonials`): fields per spec; `quote` textarea with no `trim`/format hooks; `reviewNote` `admin.description` "Internal, never shown"; `beforeChange` publish gate; drafts; access as above; columns organisation, product, reviewState, archived, `_status`; default sort `sortOrder`; revalidate tag `testimonials`.
   - Register both in `payload.config.ts`.
2. **Fields** `src/payload/fields/aboutContent.ts` exports `aboutContentTab` (named tab `about`, `admin.condition: data?.key === 'about'`), groups per spec; `devPartners.organisations` and `collaborations.organisations` are `relationship` `hasMany` to `organisations`; `milestones.product` relationship to `products`; `people.linkedin` `hrefField({ required: true })`. SitePages adds the tab after `contact`. `pnpm generate:types`, `pnpm generate:importmap`.
3. **Migration** `pnpm payload migrate:create about_partners`; review that the SQL only creates `organisations`, `testimonials` (+ `_v`, rels) and `about_*` columns/tables; append the seed (Local API, `context.disableRevalidate`):
   - Organisations (published, `logoRightsConfirmed: false`, no logo): Keele University, University of Essex, University of Lancashire, University of Leeds, University of Sheffield, University of Southampton, University of Westminster, UWE Bristol, University of Dundee, University of York, University of Huddersfield (`university`); ICEF (`https://www.icef.com/`), TransferMate (`https://www.transfermate.com/`) (`sector-body`, with descriptions from `site-data.js` `collaborations`).
   - Testimonials from `partners.testimonials` in file order (`sortOrder` 10, 20, …): six `approved` and published; Keele and Leeds `check`, saved as drafts, `reviewNote` copied.
   - About tab (published): hero button "Our partners"; story (lead, two paragraphs, milestones 2019 → —, 2020 → crm, 2023 → pay, 2024 → —); how (three items); partners/quotes/devPartners/collaborations text; devPartners list in `developmentPartners` order (Leeds, Dundee, York, Huddersfield, Southampton, Essex, Sheffield, Lancashire); collaborations ICEF, TransferMate; team six people from `renderVals()`; closing text. Hero headline/intro from `renderVals()` into the existing `about` hero if empty.
   - `down()` drops only what `up()` added. **Not applied by an agent.**
4. **Data** `src/lib/about.ts`: `getAboutContent()` (`unstable_cache` key `['about-content','v1']`, tags `pageCacheTag('about')`, `organisations`, `testimonials`; published only) returning typed sections with resolved organisations (name, logo only when allowed, website, description) and product accents. `src/lib/testimonials.ts`: `getPublishedQuotes()` (published, not archived, approved, by `sortOrder`) — reused later by `/what-our-partners-say/`. `src/lib/organisations.ts`: `toPublicOrganisation(doc)` applies the logo rule (pure; unit-tested).
5. **Legal** (`nextjs-expert`):
   - `src/content/policies.ts`: `POLICY_SOURCE` with the four strings copied exactly from `policies-data.js` (copy by script, not by hand; header comment says "Do not edit: verbatim, see Q-13").
   - `src/lib/policy.ts`: `parsePolicy(raw)` → `{ title, blocks: Block[], toc: {id, text}[] }` and `parseInline(html)` → segments (`text`, `bold`, `italic`, `br`, `link`). Pure; unit-tested on every policy (titles, heading count, no empty blocks, no `&nbsp;`-only blocks, list grouping).
   - `src/lib/policies.ts`: `POLICIES` registry `{ key, slug, name, route }` for the four pages (names "Terms and Conditions", "Privacy Policy", "Data Processing Agreement", "Data Security").
6. **Components** (`theme-css-expert` for CSS):
   - Molecules: `QuoteCard`, `LogoTile` (logo or name tile), `PersonCard`, `MilestoneList` (timeline), `CollabCard`.
   - Organisms: `AboutStory`, `AboutHow`, `AboutPartners` (quotes, development partners, collaborations), `TeamGrid`, `ClosingBand` (reuse 07 `CtaBand` if its props fit; otherwise a `teal` variant on `CtaBand`, no new organism), `PolicyBody` (renders parsed blocks as React elements), `PolicyAside` (pages list + toc).
   - Template-free: pages compose organisms.
7. **Pages:**
   - `src/app/(site)/about/page.tsx`: hero from `getPageHero('about')` + eyebrow and the `#our-partners` button; sections from `getAboutContent()`; `generateMetadata` (title "About us — SAMS Global", description = hero intro, canonical `/about/`, OG).
   - `src/app/(site)/{terms-and-conditions,privacy-policy,data-processing-agreement,data-security}/page.tsx`: each calls a shared `renderPolicy(key)` / `policyMetadata(key)` from `src/app/(site)/_legal/policy-page.tsx`; `export const dynamic = 'force-static'`.
8. **Tests** `tests/int/about-legal.int.spec.ts`: policies byte-equal to `policies-data.js` (read with `fs`, evaluate the object literal safely by extracting the JSON body — no `eval`), `parsePolicy` per policy, `parseInline`, `toPublicOrganisation`, initials helper.

## Files
| Path | Change |
| --- | --- |
| `src/payload/collections/{Organisations,Testimonials}.ts`, `src/payload.config.ts` | New collections, registered |
| `src/payload/fields/aboutContent.ts`, `src/payload/collections/SitePages.ts` | New tab |
| `migrations/<ts>_about_partners.{ts,json}`, `migrations/index.ts` | Generated + seed |
| `src/content/policies.ts`, `src/lib/{policy,policies,about,testimonials,organisations}.ts` | New |
| `src/app/(site)/about/page.tsx`, `src/app/(site)/_legal/policy-page.tsx`, four legal `page.tsx` | New |
| `src/components/molecules/{QuoteCard,LogoTile,PersonCard,MilestoneList,CollabCard}/` | New |
| `src/components/organisms/{AboutStory,AboutHow,AboutPartners,TeamGrid,PolicyBody,PolicyAside}/`, `CtaBand` (variant only if needed) | New / small change |
| `src/styles/theme.css` | New role tokens only if needed |
| `tests/int/about-legal.int.spec.ts` | New |
| `src/payload-types.ts`, `importMap.js` | Regenerated |

## Schema
New tables `organisations`, `_organisations_v`, `testimonials`, `_testimonials_v` (+ rels to media, organisations, products). New `about_*` columns on `site_pages`/`_site_pages_v` and array tables (`paragraphs`, `milestones`, `how items`, `devPartners paragraphs`, `people`) plus rels for the two organisation lists. **Data Model change at gate 5:** ORGANISATIONS and TESTIMONIALS rows; SITE_PAGES gains the about fields.

## Subagents
- `payload-expert`: steps 1–3.
- `nextjs-expert`: steps 4–5, 7–8.
- `theme-css-expert`: step 6 CSS and any tokens.
- `spec-reviewer`: before gate 5.

## Risks
- Logos stay hidden until someone ticks `logoRightsConfirmed` per organisation (Q-9). At gate 5 the page shows name tiles; say so.
- `_legal` is a private folder (underscore), not a route; confirm Next 16 still treats `_folder` as private (read `node_modules/next/dist/docs/` first).
- The privacy source starts with an `H2` of `&nbsp;` spacers before its title; the parser must skip it and still find the title (the prototype does). Covered by the test.
- Seeding testimonials as drafts while another is published: use `draft: true` for the two `check` records so the publish gate is not hit by the seed.
- Any signed-in user can publish testimonials and tick logo rights until #19/#20.
