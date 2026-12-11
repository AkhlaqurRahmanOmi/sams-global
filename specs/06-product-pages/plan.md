# 06-product-pages — plan

Gate 2 (awaiting approval). Implements `spec.md`. Built before 05-homepage, because 05 reads the Products `card` and `preview` groups created here.

## Phone layout (mobile-first, decided before any CSS)

Section shell for every body section: `.u-container` with vertical padding `--section-pad-y-sm` (40px), `--section-pad-y-md` (56px, as drawn) from `--bp-md`. Backgrounds from the section sets: How on `--section-white-*`, Detail on `--section-pale-*`, Getting started + CTA on `--section-white-*`.

| Section | base (phone) | `--bp-sm` 480 | `--bp-md` 768 | `--bp-lg` 1024 / `--bp-xl` 1440 |
| --- | --- | --- | --- | --- |
| Hero | 04 `Hero --narrow`. Breadcrumb above the eyebrow (`--fs-small`, muted-on-inverse, link underlined on hover). Buttons stacked full width. | Buttons side by side. | 04 desktop composition, photo 64%. | Matches `SamsPay` artboard. |
| How (steps) | h2, then a numbered list: number badge (accent tint bg, accent text) + text, one per row, gap `--space-4`. If `example` is filled, the example panel follows: "In practice", h3, text, primary button full width. | — | With an example: two columns 1fr 1fr (`gap --space-8`). Without: the steps list alone, max width `--hero-copy-max-w`. | As drawn. |
| How (CRM flow) | h2, then a vertical `ol`: each stage a card (Step n, name, text) with a 2px accent line joining the badges on the left. Example panel below. | — | Flow becomes one horizontal row of 5 equal cards with the connector between them; example panel below at half width. | As drawn. |
| Detail | h2 + intro, then points as a single-column list (title `--fs-card`, text body). | Points in 2 columns. | Heading block left (1fr), points right (2fr) in 2 columns. | As drawn. |
| Getting started | h2, three steps stacked: "Step n" label (accent text), h3, text. | — | 3 equal columns. | As drawn. |
| CTA band | Deep teal panel inside the white section, radius `--radius-lg`, padding `--space-8 --space-5`: h2, text, button full width. | Button auto width. | Text left, button right (flex, space-between). | As drawn. |

## Approach
1. **Theme** (`theme.css`): `--space-22: 5.5rem`, `--space-24: 6rem` (05 needs 88/96px), `--section-pad-y-sm: var(--space-10)` and `--section-pad-y-md: var(--space-14)`. Component CSS uses the `-sm` value at base and the `-md` value inside `@media (--bp-md)`.
2. **Fields** `src/payload/fields/productPage.ts` exports `productPageFields` (array) for an unnamed **Page** tab (unnamed tabs keep columns flat):
   - `card` {`line` text, `body` textarea}
   - `preview` {`heading` text, `text` textarea, `example` textarea}
   - `how` {`heading` text req, `style` select `steps|flow` default `steps`, `steps[]` {`text` textarea req} (shown when style = steps), `flow[]` {`name` text req, `text` textarea req} (shown when style = flow)}
   - `example` {`heading` text, `text` textarea}
   - `detail` {`heading` text req, `intro` textarea, `points[]` {`title` text req, `text` textarea req}}
   - `start` {`heading` text req, `steps[]` {`title`, `text`} maxRows 3}
3. **Products** (`Products.ts`): wrap existing fields in an unnamed **Product** tab, add the **Page** tab. Add `afterChange` hook `revalidateProductPage` → `revalidateTag('product:<slug>', {expire: 0})` (and the old slug when it changes), unless `disableRevalidate`. Keep the site-shell hook.
4. **Migration** `pnpm payload migrate:create product_pages`:
   - Schema from Payload; seed via Local API with `context.disableRevalidate`, `_status: 'published'`, keyed by product `key`.
   - Copy from `ProductPage.dc.html` `pages()` (lines ~180–245): `how`, `detail`, `start` for all four; `example` for CRM only (`how.example`, line ~74). In the artboard Pay, Manage and Planner fill that column with statistics and the animated preview, both out of scope, so their `example` is seeded empty.
   - `card` from `Main.dc.html` `instProducts` (lines 413–416) and the CRM card markup (lines ~222–224). `preview` from `site-data.js` `previews` (lines 112–119).
   - Update the four `site_pages` product records: when `hero.primary` is empty, set `{label: 'Book a demo', href: '/contact/?type=demo&product=<slug>'}`.
   - `down()` drops the columns; the data update needs no undo. **Not applied by an agent.**
5. **Data** `src/lib/product-page.ts`: `getProductPage(slug)` → `unstable_cache`, tags `product:<slug>` and `page:<key>`; `payload.find` products `draft: false`, `_status: published`, `depth: 1`; returns `ProductPageData {product{key, slug, name, audience, accent}, page{how, example, detail, start}}` with empty arrays filtered, or `null`. Hero via existing `getPageHero(key)`.
6. **JSON-LD** `src/lib/jsonld.ts`: `breadcrumbList(items)` and (for 05) `organization(settings)`; rendered by atom `JsonLd` (`<script type="application/ld+json">` with `JSON.stringify`, `<` escaped).
7. **Hero breadcrumb**: `Hero` gains an optional `breadcrumb` prop (`{label, href}[]`); molecule `Breadcrumb` renders `nav[aria-label=Breadcrumb] > ol`, last item `aria-current="page"`. Inverse colours inside the hero.
8. **Organisms** (all server):
   - `ProductHow` (steps | flow + example panel; example panel's button `Button variant="primary"` to the demo href).
   - `ProductDetail`, `ProductStart`.
   - `CtaBand` (heading, text, button) — reused by 05's demo CTA.
   - Shared `SectionShell` molecule? **No**: each organism is a `section` with `.u-container`; background via a modifier class (`--white`, `--pale`).
9. **Template** `ProductPage` (`src/components/templates/ProductPage/`): sets `--accent-main/text/tint/line/on` inline on its root `div` (content-data custom properties), renders Hero + the four sections.
10. **Route** `src/app/(site)/products/[slug]/page.tsx`: `params` is a Promise (Next 16). `getProductPage(slug)` → `notFound()` if null. `generateMetadata`: title `{name} — SAMS Global`, description = hero intro, `alternates.canonical` `/products/<slug>/`, Open Graph. Renders `JsonLd(breadcrumbList(Home › audience page › name))`.
11. Regenerate types and import map.

## Files
| Path | Change |
| --- | --- |
| `src/styles/theme.css` | `--space-22`, `--space-24`, `--section-pad-y-sm/md` |
| `src/payload/fields/productPage.ts` | New |
| `src/payload/collections/Products.ts` | Tabs + Page fields + hook |
| `src/payload/hooks/revalidateProductPage.ts` | New |
| `migrations/<ts>_product_pages.{ts,json}`, `migrations/index.ts` | Generated + seed |
| `src/lib/product-page.ts`, `src/lib/jsonld.ts` | New |
| `src/components/atoms/JsonLd/` | New |
| `src/components/molecules/Breadcrumb/` | New |
| `src/components/organisms/Hero/` | `breadcrumb` prop |
| `src/components/organisms/{ProductHow,ProductDetail,ProductStart,CtaBand}/` | New |
| `src/components/templates/ProductPage/` | New |
| `src/app/(site)/products/[slug]/page.tsx` | New |
| `src/payload-types.ts`, `importMap.js` | Regenerated |

## Schema
New columns on `products` / `_products_v`: `card_*`, `preview_*`, `how_heading`, `how_style`, `example_*`, `detail_*`, `start_heading`; new array tables `products_how_steps`, `products_how_flow`, `products_detail_points`, `products_start_steps` (+ `_v` versions). **Data Model change at gate 5:** PRODUCTS gains the page fields and four child tables.

## Subagents
- `payload-expert`: steps 2–4.
- `nextjs-expert`: steps 5, 6, 10.
- `theme-css-expert`: steps 1, 7–9 CSS.
- `spec-reviewer`: before gate 5.

## Risks
- Wrapping existing Products fields in an unnamed tab must not rename columns. Check the generated migration has no `DROP`/`RENAME` on existing columns before seeding.
- `/products/` itself has no page (reserved slug, FR-PG-10). It stays 404 in Phase 1.
- Demo links 404 until Contact (#13) ships.
- Accent text colours must keep 4.5:1 on white and on tint; the seeded `accent.text` values were chosen for that (03). Re-check Planner/CRM in axe.
