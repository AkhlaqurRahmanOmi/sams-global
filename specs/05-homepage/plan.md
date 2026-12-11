# 05-homepage — plan

Gate 2 (awaiting approval). Implements `spec.md`. Starts after 06-product-pages reaches Gate 4 with its migration applied (it reads Products `card` and `preview`, and reuses `CtaBand`, `JsonLd`, `--section-pad-y-*` and `--space-22/24`).

## Phone layout (mobile-first, decided before any CSS)

Sections alternate as drawn: In action `--section-pale-*`, Products `--section-pale-*` (the omitted "Trusted by" section sat between them), expander bar `--section-white-*`, pillars `--section-pale-*`, values `--section-white-*`, demo `--section-white-*`.

| Section | base (phone) | `--bp-sm` 480 | `--bp-md` 768 | `--bp-lg` 1024 / `--bp-xl` 1440 |
| --- | --- | --- | --- | --- |
| Hero + doors | 04 `Hero` (wide). Doors below the intro, stacked full width: white card, `--radius-lg`, label + arrow (`--fs-card`, 600), one-line text (`--fs-body`, muted), min-height 48px tap target. | Doors stay stacked. | Doors in 2 equal columns, `gap --space-4`, under the intro inside the copy column (max 600px). | As drawn. |
| In action | Padding `--section-pad-y-sm` / `--gutter`. h2; tab row (4 links, pill style, `overflow-x: auto`, no wrap, scroll-snap); product name (accent text), h3, text; illustration card (white, accent line border, full width, `aspect-ratio` 460/170); "In practice" example with a 4px `--accent-orange` left border. | — | Same order, wider. | From 1024 (drawn breakpoint is 900): grid `1fr minmax(0, 37.5rem)`, areas `"intro visual" "example visual"`, padding 64/32. |
| Products | Padding 48/`--gutter`. Eyebrow, h2, intro (max 760px). "For institutions" h3 then the 3 cards stacked; "For agencies" h3 then CRM card and programme card stacked. Card: white, `--radius-lg`, padding `--space-6`, product logo or name, line (600), body, "Explore {name} →" link. | — | Cards in 2 columns. | 3 columns (`gap --space-5`), padding `--space-22` / 32 / `--space-24`. |
| Expander | `details` with a centred bar: caption text, summary styled as `Button primary` ("Find out more" closed / "Show less" open, chevron rotates). Content below. | — | — | Bar padding 56/32/72 as drawn. |
| Pillars | h2 + intro, then pillar cards stacked (number, h3, body), white cards. | — | 2 columns. | Heading block, then 3 columns (`gap --space-5`), padding `--space-24`/32. |
| Values | h2 + intro, then values stacked with a top rule. | — | 2 columns. | 3 columns, gap 0, divided by vertical rules, padding `--space-24`/32. |
| Demo | 06 `CtaBand` on `--brand` panel, button `accent` (orange), full width. | Button auto width. | Text left, button right. | Panel max 1176px, padding 64/56. |

## Approach
1. **Validator** `src/payload/fields/noBracketHint.ts`: rejects a text whose any line is only `[...]` (FR-PB-8). Unit test with `[CONFIRM DEMO FORMAT]`, `See it [live]` (allowed), multi-line.
2. **Fields** `src/payload/fields/homeContent.ts` exports `homeContentTab` (named tab `home`, `admin.condition: (data) => data?.key === 'home'`):
   - `doors` array (min 0, max 2) {`label` req, `text` req, `href` req (03 `hrefField`)}
   - `inAction` {`heading`}
   - `products` {`eyebrow`, `heading`, `intro`, `institutionsHeading`, `agenciesHeading`}
   - `programmeCard` {`eyebrow`, `title`, `body`, `institutionsHref`, `agenciesHref`}
   - `expander` {`intro`, `openLabel`, `closeLabel`}
   - `compliance` {`heading`, `intro`, `pillars[]` {`title`, `body`}}
   - `strategy` {`heading`, `intro`, `values[]` {`title`, `body`}}
   - `demo` {`heading`, `text`, `label`, `href`}
   - Every free-text field uses `noBracketHint`; every href uses `hrefField`.
3. **SitePages**: put the existing fields in an unnamed **Page** tab and add the `home` tab. Columns stay flat for the unnamed tab; the named tab prefixes `home_`.
4. **Migration** `pnpm payload migrate:create home_content`; confirm no change to existing `site_pages` columns; seed the `home` record (`_status: published`, `disableRevalidate`) from `Main.dc.html`:
   - doors: markup lines 92–103; hrefs `/institutions/`, `/agencies/`.
   - inAction heading: line 110.
   - products: lines 198–203 (eyebrow "Products", heading, intro), 204, 218.
   - programmeCard: lines ~243–250; hrefs `/agent-maturity-programme/#for-institutions` and `#for-agencies`.
   - expander: line 265; labels "Find out more" / "Show less".
   - compliance: lines 275–276 + `pillars` (script line 418); strategy: lines 293–294 + `values` (script line 423).
   - demo: lines 306–307 **without** "[CONFIRM DEMO FORMAT]"; href `/contact/?type=demo`.
   - **Not applied by an agent.**
5. **Data** `src/lib/home.ts`: `getHomeContent()` → `unstable_cache`, tag `page:home` (already revalidated by the SitePages hook); reads the published `home` record; returns typed `HomeContent` with empty items removed. Products for the cards and preview come from `getSiteShell().productsByAudience` extended with `card`/`preview`: add those to the site-shell product serialiser (tag `site-shell` is already revalidated by Products).
6. **Illustrations** `src/components/atoms/ProductIllustration/`: one server component switching on `key` (`pay`, `planner` as inline SVG; `crm`, `manage` as HTML boxes as drawn). Every fill/stroke uses a class (`.c-illus__main`, `__tint`, `__line`, `__ink`, `__muted`, `__paper`) mapped in CSS to `--accent-*`, `--deep-ink`, `--muted`, `--white`. `role="img"` + the `aria-label` text from the artboard. No literal in TSX or CSS.
7. **Hero doors**: `Hero` gains an optional `children` slot rendered after the actions inside `.c-hero__copy`. Molecule `DoorCard` (label, text, href, arrow `Icon`).
8. **Organisms** (all server):
   - `InAction` (props: heading, products, selected key): tabs are `Link`s to `/?preview=<key>#in-action` with `aria-current="true"` on the selected one; panel shows name/heading/text, `ProductIllustration`, example.
   - `ProductsOverview` with molecules `ProductCard` (from Products `card`, logo via `next/image` if present else the name) and `ProgrammeCard`.
   - `HomeExpander` (`details`/`summary`; contains `Pillars`, `Values` organisms and `CtaBand`). Label swap via `details[open]` CSS showing the right span; both spans in the HTML.
9. **Page** `app/(site)/page.tsx`: reads `searchParams` (Promise) for `preview`; validates against product keys, falls back to `pay`; renders Hero (+ doors), InAction, ProductsOverview, HomeExpander. `generateMetadata`: title from the hero headline, description from the intro, canonical `/`, Open Graph. `JsonLd(organization(settings))`.
10. Regenerate types and import map.

## Files
| Path | Change |
| --- | --- |
| `src/payload/fields/noBracketHint.ts`, `src/payload/fields/homeContent.ts` | New |
| `src/payload/collections/SitePages.ts` | Tabs + home tab |
| `migrations/<ts>_home_content.{ts,json}`, `migrations/index.ts` | Generated + seed |
| `src/lib/home.ts` | New |
| `src/lib/site-shell.ts` | Product `card` + `preview` in the serialiser |
| `src/components/atoms/ProductIllustration/` | New |
| `src/components/molecules/{DoorCard,ProductCard,ProgrammeCard}/` | New |
| `src/components/organisms/Hero/` | `children` slot |
| `src/components/organisms/{InAction,ProductsOverview,HomeExpander,Pillars,Values}/` | New |
| `src/app/(site)/page.tsx` | Real homepage |
| `tests/int/fields.int.spec.ts` | `noBracketHint` tests |
| `src/payload-types.ts`, `importMap.js` | Regenerated |

## Schema
New columns on `site_pages` / `_site_pages_v` prefixed `home_` and array tables `site_pages_home_doors`, `site_pages_home_compliance_pillars`, `site_pages_home_strategy_values` (+ `_v`). Null for every record except `home`. **Data Model change at gate 5:** SITE_PAGES gains the homepage fields; `content_overrides` remains planned for the other pages (#17).

## Subagents
- `payload-expert`: steps 1–4.
- `nextjs-expert`: steps 5, 9.
- `theme-css-expert`: steps 6–8 CSS.
- `spec-reviewer`: before gate 5.

## Risks
- Wrapping SitePages fields in an unnamed tab must not rename columns; check the generated SQL before seeding.
- `searchParams` makes `/` per-request; it already is (`force-dynamic` layout). The cached data calls keep it cheap.
- Tab links reload the page and jump to `#in-action`; acceptable for the static version (Q-25).
- The prototype SVGs carry many hard-coded colours; every one must map to a class. `pnpm lint:css` won't catch TSX attributes, so T-check greps TSX for `#[0-9A-F]{3,6}`.
