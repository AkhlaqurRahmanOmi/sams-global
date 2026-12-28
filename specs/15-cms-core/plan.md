# 15-cms-core — plan

Gate 4 (approved 2026-12-13). Implements `spec.md`. Changes the homepage "See SAMS in action" section (05) and adds a cards section above the footer on the homepage and built-in pages.

## Phone layout (mobile-first, decided before any CSS)

| Part | base (phone) | `--bp-md` 768 | `--bp-lg` 1024 / `--bp-xl` 1440 |
| --- | --- | --- | --- |
| In-action grid | One column: intro (tabs, copy), then panel, then "In practice". | — | Two columns as drawn: intro + example left, panel right (≈ 1fr 1.1fr), gap `--space-8`. |
| Tabs | Wrap, gap `--space-2`, pill 40px min height; selected uses `--accent-main`/`--accent-on`. | — | — |
| Panel | White, `--radius-xl`, padding `--space-5`, fixed `block-size` for the tallest panel on phones (token `--preview-h-sm`); header: product name + "Sample data" pill (`--surface-muted`, muted text); title/text; figures row (2–4 small stats, `--fs-stat-sm`); rows list (each row a grid, two lines on phones: main cell above, status pill right); footer: link "Explore SAMS X →", Pause and Replay buttons. | Rows one line, grid columns per product as drawn. | Fixed height `--preview-h-lg` (tallest: Planner on desktop). |
| Status pills | Small pill, `--radius-pill`; positive (Matched, Offer received, Active, Up to date) `--ok-*` tokens; others `--pending-*`/`--review-*` as drawn. | — | — |
| Preview cards section | `--section-white-*`, padding `--section-pad-y-sm`; cards stacked, gap `--space-6`. | Padding `--section-pad-y`. | — |
| Preview card | Container query: image 16:9 (phone crop) above text; text block padding `--space-5`: eyebrow, h3 `--fs-card`, details with orange left rule (`--accent-orange`, `--border-width-accent`), body (rich text), primary pill button. | From card inline size ≥ 640px: grid `1fr 1.2fr`, image fills its cell (`object-fit: cover`, desktop crop centre). | Max width 1240px container. |

Tokens: add `--preview-h-sm`, `--preview-h-lg` (measured from the artboard), and status-pill tokens if not already present (`--ok-bg/fg`, `--review-bg/fg`, `--pending-bg/fg`) in `theme.css` only.

## Approach
1. **Logic** (`nextjs-expert`) `src/lib/previews/` (pure, unit-tested): `figures.ts` (`payFigures`), `view.ts` (per-product view model: columns, cells, status tone, final state; `stepState(product, step)` for the animation), `tone.ts` (status → ok/review/pending, matching the artboard's rule), `destination.ts` (`isCardTargetLive`, https check).
2. **CMS** (`payload-expert`):
   - `src/payload/globals/ProductPreviews.ts` (drafts, `homepage` area via 12's `hasPermission`/area helpers for globals; tabs per product; `maxRows: 5`/`3` on arrays; help text from the artboard); revalidate tag `home`.
   - `src/payload/collections/PreviewCards.ts` (fields per spec; Lexical with a reduced feature list; crop group from `src/payload/fields/hero.ts` if reusable, else copied; `beforeChange` destination rule; drafts; `homepage` area; audit hooks from 12); revalidate tags `home`, `preview-cards`, and each page key in `showOnPages`.
   - Admin groups and labels on every collection/global (Decisions table); reorder `collections` in `payload.config.ts` to match.
   - Register; `pnpm generate:types`, `pnpm generate:importmap`.
3. **Migration** `pnpm payload migrate:create cms_core`: review SQL; seed `product_previews` from `Admin-ProductPreviews.dc.html` `panelSeed()` (Pay claims from `site-data.js` `payPreviewDefault`), published. No cards seeded. `down()` drops only what `up()` added. **Not applied by an agent.**
4. **Data**: `src/lib/previews-data.ts` `getProductPreviews()` (cached, tag `home`, published global, `depth: 0`); `src/lib/preview-cards-data.ts` `getPreviewCards(place)` (cached, tag `preview-cards`, published, target live, `depth: 1`).
5. **Components** (`theme-css-expert` CSS):
   - atom `StatusPill` (reuse 10's if its tones fit; else extend with `tone`), molecule `PreviewPanel` (server: one product's panel in a given step state), organism change `InAction` (panel replaces `ProductIllustration`; renders all four panels' data into `PreviewCarousel` and the selected one's static HTML).
   - client `src/components/organisms/InAction/PreviewCarousel.tsx` (`"use client"` + justification comment): hydrates tabs → tablist, state `{ active, step, paused, userPicked }`, timers via `setTimeout` with cleanup, `matchMedia('(prefers-reduced-motion: reduce)')`, `visibilitychange`, `focusin` pause, keyboard arrows/Home/End, renders `PreviewPanel` markup (shared pure view model, so server and client output match).
   - organism `PreviewCards` + molecule `PreviewCard` (server; rich text via Payload's Lexical JSX converter limited to the allowed nodes; `CoverImage` atom from 11 with crop).
6. **Pages**: homepage passes previews to `InAction` and renders `PreviewCards place="home"` above the footer; a shared helper adds `PreviewCards place=<key>` to each built-in page (institutions, agencies, products/[slug] → `pay|manage|planner|crm`, about, events, brochures, contact, programme when it exists).
7. **Close-out** (`payload-expert`): list every collection/global and its revalidation hook; add missing ones (Media, Navigation, SiteSettings if absent); confirm `isOverLimit` in the three Server Actions; record in Notes.
8. **Tests** `tests/int/previews.int.spec.ts`: `payFigures`, `view` final state, tones, destination rule; a revalidation-coverage test (every collection/global config has an `afterChange` hook from the revalidate helpers).

## Files
| Path | Change |
| --- | --- |
| `src/lib/previews/{figures,view,tone,destination}.ts`, `src/lib/{previews-data,preview-cards-data}.ts` | New |
| `src/payload/globals/ProductPreviews.ts`, `src/payload/collections/PreviewCards.ts` | New |
| `src/payload/collections/*.ts`, `src/payload/globals/*.ts`, `src/payload.config.ts` | Admin groups/labels/order; missing revalidation hooks |
| `migrations/<ts>_cms_core.{ts,json}`, `migrations/index.ts` | Generated + seed |
| `src/components/molecules/{PreviewPanel,PreviewCard}/`, `src/components/organisms/PreviewCards/` | New |
| `src/components/organisms/InAction/{InAction.tsx,InAction.css,PreviewCarousel.tsx}` | Panel + carousel |
| `src/components/atoms/StatusPill/` | Tones (if needed) |
| `src/app/(site)/page.tsx` and built-in page routes | Previews + cards |
| `src/styles/theme.css` | `--preview-h-*`, pill tones if missing |
| `tests/int/previews.int.spec.ts` | New |
| `src/payload-types.ts`, `importMap.js` | Regenerated |

## Schema
New global `product_previews` (+ `_product_previews_v`, array tables per product) and `preview_cards` (+ `_preview_cards_v`, rels for the polymorphic link, `show_on_pages` select table). **Data Model change at gate 5:** section 1 — PRODUCT_PREVIEWS (global, sample rows per product, not statistics) and PREVIEW_CARDS (placements, link target); note that Pay figures are computed.

## Subagents
- `payload-expert`: steps 2–3, 7.
- `nextjs-expert`: steps 1, 4, 5 (carousel), 6, 8.
- `theme-css-expert`: step 5 CSS, tokens.
- `spec-reviewer`: before gate 5.

## Risks
- **Hydration mismatch:** the server renders the selected panel's final state; the carousel's first client render must equal it (start at step 7, then begin the sequence in an effect).
- **Bundle size:** keep `PreviewCarousel` dependency-free; measure the route's JS in `pnpm build` output and record it.
- **Rotation vs. accessibility:** autoplay content needs a visible pause (WCAG 2.2.2) and must stop on focus; reduced motion disables both rotation and steps.
- Polymorphic relationship on Postgres creates a rels table per target; confirm the migration SQL and that `filterOptions` limits targets to published, non-archived docs in the admin picker (server rule still decides).
- Lexical's default link feature accepts `http:`/`javascript:`; restrict with a custom URL validation on the link feature (FR-PB-12). Confirm with Context7 before building.
- Reordering collections changes nothing in the DB, but changing `admin.group` on Statistics/PlacementSlots moves them in 12's admin screenshots; re-check 12's evidence is unaffected (UI only).
