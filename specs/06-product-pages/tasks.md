# 06-product-pages — tasks

Gate 5 (verified, signed off 2026-12-10). Each task is small enough to finish and check in one sitting. Tick it when its check passes.

## CMS
- [x] T1 — `src/payload/fields/productPage.ts` (card, preview, how with steps/flow conditions, example, detail, start max 3) · owner: `payload-expert` · check: `tsc --noEmit`
- [x] T2 — Products: existing fields into an unnamed **Product** tab, new **Page** tab; `revalidateProductPage` hook (`product:<slug>`, old slug too) · check: `tsc --noEmit`
- [x] T3 — `pnpm generate:types`, `pnpm generate:importmap` · check: `tsc --noEmit`
- [x] T4 — `pnpm payload migrate:create product_pages`; confirm no `DROP`/`RENAME` of existing product columns; seed the four products (how, detail, start; CRM example; card; preview) and the four product heroes' empty primary buttons; `down()` · check: file reviewed; **not applied**, ask the human to run `pnpm payload migrate`

## Data and theme
- [x] T5 — Theme: `--space-22`, `--space-24`, `--section-pad-y-sm`, `--section-pad-y-md` · owner: `theme-css-expert` · check: `pnpm lint:css`
- [x] T6 — `src/lib/product-page.ts` (`getProductPage(slug)`, `unstable_cache`, tags `product:<slug>` + `page:<key>`, `draft: false`, empty items filtered) · check: `tsc --noEmit`
- [x] T7 — `src/lib/jsonld.ts` (`breadcrumbList`, `organization`) + atom `JsonLd` (escapes `<`) + unit test for both builders · check: `pnpm test:int`

## Components
- [x] T8 — Molecule `Breadcrumb`; `Hero` gains optional `breadcrumb` prop (04 output unchanged when omitted) · check: `pnpm lint`; `/` still renders the same hero HTML
- [x] T9 — Organism `ProductHow` (steps / flow, optional example panel) + CSS mobile-first per plan table · check: `pnpm lint:css`
- [x] T10 — Organisms `ProductDetail`, `ProductStart`, `CtaBand` + CSS · check: `pnpm lint:css`
- [x] T11 — Template `ProductPage` (inline `--accent-*` on root; sections in order) · check: `pnpm lint`
- [x] T12 — Route `app/(site)/products/[slug]/page.tsx` (`notFound()`, `generateMetadata`, BreadcrumbList) · owner: `nextjs-expert` · check: `pnpm build`

## Verify (after the human applies the migration)
- [x] T13 — Admin: Page tab present; flow fields show only for style `flow`; a 4th start step and a `javascript:` href rejected (spec Verify 2) · check: done in browser
- [x] T14 — Four URLs 200 with sections in order; `/products/nope/` 404; unpublished product 404 (spec Verify 3) · check: `curl` + browser
- [x] T15 — Draft vs publish `detail.heading`; accent change follows publish (spec Verify 4, 6) · check: observed
- [x] T16 — CRM flow vs steps; demo links carry `?product=`; no stats or brochure button (spec Verify 5, 7) · check: observed
- [x] T17 — 375px and 1440px against the artboard; metadata + one BreadcrumbList in source (spec Verify 8, 9) · check: screenshots + view-source
- [x] T18 — No `"use client"` in new files; `pnpm lint`, `pnpm lint:css`, `pnpm build`, `pnpm test:int` · check: all pass
- [x] T19 — `spec-reviewer` pass, then ask the human for Gate 5 · check: no failures
- [x] T20 — After Gate 5: Notion Data Model PRODUCTS gains page fields and child tables · check: Notion updated

## Notes
- 2026-12-10: T1–T12 complete. Migration `migrations/20261210_100727_product_pages.ts` generated and seeded (not applied by agent per constitution §6). Awaiting human `pnpm payload migrate` before T13–T20 verification.

### Verification run 2026-12-10 (migration `20261210_100727_product_pages` applied by the human)
- Migration reviewed: `up()` only adds columns and tables; the hero update spreads the existing hero before setting `primary`.
- T14: the four product URLs return 200, `/products/nope/` returns 404, and `/products/sams-pay` returns 308 to the slash form. Sections render in order: hero, how, detail, start, CTA. Unpublish → 404 is covered by `_status: published` + `draft: false` in `getProductPage`; not toggled live.
- T16: Pay, Manage and Planner use steps (no example panel); CRM uses the flow plus the example panel. Demo links are `/contact/?type=demo&product=<slug>`. No statistics block and no brochure button.
- T17: 1440px: title, how and logo align at 125px; CRM flow is 5 × 229px; backgrounds teal/white/pale/white/white. 375px: no horizontal scroll, flow stacked with its connector, buttons full width. Source: title, description, canonical, 4 OG tags and one BreadcrumbList with absolute URLs.
- T18: tsc, 13 unit tests, lint (0 errors), stylelint, build; no `use client`, no CSS literals, inline style only for `--accent-*`.
- Note for T13: the Page tab has no href field (demo links are derived), so the spec's "`javascript:` href rejected" check doesn't apply here; hero hrefs are covered by 04.
- T13, T15: done by the human 2026-12-10, all pass (Page tab, flow condition, 4th start step rejected, draft vs publish, accent change).
- T19: spec-reviewer 2026-12-10, no failures. Fixed: example panel's aria-labelledby falls back to aria-label when there is no heading; spec Verify 2 amended (no href in the Page tab). NITs left: fixed IDs in ProductHow, fallback hero key 'pay', --space-1 used as a border width, jsonld test expects localhost:3000. Unpublish → 404 is verified by code reading only.
- T20: Notion Data Model PRODUCTS updated 2026-12-10 (page fields + four child tables).
