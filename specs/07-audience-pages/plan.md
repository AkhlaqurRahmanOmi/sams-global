# 07-audience-pages — plan

Gate 5 (verified 2026-12-11). Implements `spec.md`. Builds on 05's SitePages tabs (`Page` + `home`) and `noBracketHint`, 03's `hrefField`, 04's `Hero`/`HeroBlend`, 06's `CtaBand`, and the site-shell product serialiser (logo, accent, href).

## Phone layout (mobile-first, decided before any CSS)

Backgrounds as drawn. Institutions: products `--section-pale-*`, uses `--section-pale-*`, programme strip `--section-white-*`, demo `--section-white-*`. Agencies: workflow `--section-white-*`, tiles `--section-pale-*`, programme `--section-pale-*`. Each section has a hairline bottom border (`--border-hairline`) as drawn.

| Section | base (phone) | `--bp-sm` 480 | `--bp-md` 768 | `--bp-lg` 1024 / `--bp-xl` 1440 |
| --- | --- | --- | --- | --- |
| Hero | 04 `HeroBlend` (institutions) / `Hero` (agencies), unchanged. | — | — | As drawn. |
| Institutions products | Padding 40/`--gutter`/44. h2 (`--fs-card`, 600, `--brand-strong`). Cards stacked: white, `--radius-lg`, padding `--space-6`, logo box, h3, text, "Explore {name} →" (min 44px tap). Independence line with `check-circle` icon below. | — | 2 columns. | 3 columns, `gap --space-5`, padding 40/32/44. |
| Uses | Padding `--section-pad-y-sm`/`--gutter`. h2 + intro (max 680px). Cards stacked: illustration on the product tint (full width, `aspect-ratio` 360/150), then product name (accent text), h3, text, link. | — | 2 columns. | 3 columns, padding 56/32. |
| Programme strip | Padding 36/`--gutter`. Eyebrow, h2 (`--fs-subtitle`), text, then the link below. | — | — | Text left (flex 1), link right, `align-items: center`. |
| Demo panel | `CtaBand` `light`: white card, `--border-hairline`, 4px `--accent-orange` top rule, `--radius-xl`, padding `--space-6`. Heading, text, button full width, contact line. | Button auto width. | Text left, button + contact line right (max 340px). | Padding 64/32 outside, 40 inside. |
| Workflow | Padding `--section-pad-y-sm`/`--gutter`. CRM logo (height 40), h2, intro, "Example student" badge (`--pending-*` pair). Stages stacked: white card, `--radius-lg`, 4px top rule `--brand` (last `--ok-fg`), "Step N", name, text; a downward arrow between cards. Then button (`Button` primary) and text link, stacked. | — | — | Badge aligned right of the heading block. Stages in one row (`flex: 1 1 0`) with right arrows; buttons in a row. Padding 56/32/64. |
| CRM tiles | Padding `--section-pad-y-sm`/`--gutter`. h2; tiles stacked: illustration (full width, `aspect-ratio` 360/140), h3, text. Link below. | — | 2 columns. | 3 columns, padding 56/32. |
| Programme card | White card on pale, `--radius-xl`, 6px `--accent-orange` left rule, padding `--space-6`. Eyebrow (uppercase, tracked), h2, text, button (`accent`) full width. | Button auto width. | Text left, button right. | Padding 64/32 outside, 40 inside. |

## Approach
1. **Fields** `src/payload/fields/institutionsContent.ts` exports `institutionsContentTab` (named tab `institutions`, `admin.condition: (data) => data?.key === 'institutions'`):
   - `products` {`heading`, `independence`, `items` array (max 3) {`product` relationship → products req, `heading` req, `text` req, `linkLabel`}}
   - `uses` {`heading`, `intro`, `items` array (max 3) {`product` relationship req, `illustration` select (scene keys) req, `heading` req, `text` req, `linkLabel`}}
   - `programme` {`eyebrow`, `heading`, `text`, `linkLabel`, `href` (`hrefField`)}
   - `demo` {`heading`, `text`, `label`, `href` (`hrefField`)}
2. **Fields** `src/payload/fields/agenciesContent.ts` exports `agenciesContentTab` (named tab `agencies`):
   - `workflow` {`heading`, `intro`, `badge`, `stages` array (max 6) {`name` req, `text` req}, `primaryLabel`, `primaryHref`, `secondaryLabel`, `secondaryHref`}
   - `tiles` {`heading`, `items` array (max 6; raised from 3 at gate 5 so a tile can be added) {`illustration` select req, `heading` req, `text` req}, `linkLabel`, `href`}
   - `programme` {`eyebrow`, `heading`, `text`, `label`, `href`}
   - Every free-text field uses `noBracketHint`; every href uses `hrefField`. Label/href pairs validated as both-or-neither (reuse 04's `validateHeroButtonPair` pattern).
3. **Scene keys** in `src/payload/fields/scenes.ts`: `SCENE_OPTIONS` (six keys + labels), shared by the select fields and the atom.
4. **SitePages**: add the two tabs after `home`. No change to the `Page` tab or `home`.
5. **Migration** `pnpm payload migrate:create audience_content`; confirm the SQL only adds `institutions_*` / `agencies_*` columns and array tables (plus `_v`); seed both records (`_status: published`, `context.disableRevalidate`) from the `content()` blocks:
   - institutions: products heading, independence line and three items (Manage, Planner, Pay, looked up by product `key`); uses heading, intro and three items (scenes `manage-records`, `planner-trip`, `pay-match`); programme (href `/agent-maturity-programme/`); demo (href `/contact/?type=demo`).
   - agencies: workflow heading, intro, badge "Example student", five stages, buttons (`/products/sams-crm/`, `/contact/?type=demo&product=sams-crm`); tiles (scenes `crm-capture`, `crm-followups`, `crm-applications`), link `/products/sams-crm/`; programme (href `/agent-maturity-programme/`).
   - `down()` drops only what `up()` added. **Not applied by an agent.**
6. **Data** `src/lib/audience.ts`: `getInstitutionsContent()` and `getAgenciesContent()`, each `unstable_cache` with key `['institutions-content', 'v1']` / `['agencies-content', 'v1']` and tag `pageCacheTag(key)` (already revalidated by the SitePages hook). Read the published record at `depth: 0`; map product ids to `getSiteShell()` products (published only; items whose product is missing are dropped); drop empty items; return typed content. Products changes revalidate `site-shell`, which the product lookup reads.
7. **Atom** `SceneIllustration` (`scene`, optional `className`): six inline SVGs from the artboards. Fills and strokes are classes (`.c-scene__main`, `__tint`, `__line`, `__text`, `__ink`, `__muted`, `__paper`, `__ok`, `__alert`) mapped in CSS to the wrapper's `--accent-*` custom properties and theme tokens. `role="img"` with the artboard's `aria-label`. CRM scenes use the CRM accent passed by the parent.
8. **Molecules:** `AudienceProductCard` (logo or wordmark, heading, text, link; accent custom property on the wrapper), `UseCard` (scene, product name, heading, text, link), `StageCard` (step number, name, text, `last` modifier), `SceneTile` (scene, heading, text).
9. **Organisms** (all server):
   - `AudienceProducts` (heading, cards, independence line).
   - `UsesGrid` (heading, intro, `UseCard`s).
   - `CrmWorkflow` (logo, heading, intro, badge, ordered list of `StageCard`s with arrow `Icon`s between, `Button` + `TextLink`).
   - `SceneTiles` (heading, `SceneTile`s, link).
   - `ProgrammeCallout` (`variant: 'strip' | 'card'`).
   - `CtaBand` gains `variant?: 'brand' | 'light'` (default `brand`, unchanged output) and an optional `contact` line (email + phone links).
10. **Pages** `app/(site)/institutions/page.tsx` and `app/(site)/agencies/page.tsx`: hero from `getPageHero(key)`; sections in order; a section renders only when it has content. `generateMetadata`: title `{hero name} — SAMS Global`, description from the hero intro, canonical `/institutions/` / `/agencies/`, Open Graph. Contact line from Site settings.
11. Regenerate types and import map.

## Files
| Path | Change |
| --- | --- |
| `src/payload/fields/{institutionsContent,agenciesContent,scenes}.ts` | New |
| `src/payload/collections/SitePages.ts` | Two tabs |
| `migrations/<ts>_audience_content.{ts,json}`, `migrations/index.ts` | Generated + seed |
| `src/lib/audience.ts` | New |
| `src/components/atoms/SceneIllustration/` | New |
| `src/components/molecules/{AudienceProductCard,UseCard,StageCard,SceneTile}/` | New |
| `src/components/organisms/{AudienceProducts,UsesGrid,CrmWorkflow,SceneTiles,ProgrammeCallout}/` | New |
| `src/components/organisms/CtaBand/` | `light` variant + contact line |
| `src/app/(site)/institutions/page.tsx`, `src/app/(site)/agencies/page.tsx` | New |
| `src/payload-types.ts`, `importMap.js` | Regenerated |

## Schema
New columns on `site_pages` / `_site_pages_v` prefixed `institutions_` and `agencies_`, and array tables `site_pages_institutions_products_items`, `site_pages_institutions_uses_items`, `site_pages_agencies_workflow_stages`, `site_pages_agencies_tiles_items` (+ `_v`). Relationship ids for `product` sit on the array rows. Null for every other record. **Data Model change at gate 5:** SITE_PAGES gains the institutions and agencies fields.

## Subagents
- `payload-expert`: steps 1–5.
- `nextjs-expert`: steps 6, 10.
- `theme-css-expert`: steps 7–9 CSS.
- `spec-reviewer`: before gate 5.

## Risks
- Array table names from Payload may differ from the guess above; confirm in the generated SQL before writing the seed.
- Relationship fields inside arrays of a named tab: confirm the seed can set them by id (look up product ids by `key` inside the migration via `payload.find`).
- The artboard SVGs carry many hard-coded colours; every one must map to a class. `pnpm lint:css` doesn't read TSX, so the check greps TSX for `#[0-9A-Fa-f]{3,6}`.
- `CtaBand` is shared with 05/06: the default variant's markup must not change (compare the homepage and a product page before and after).
