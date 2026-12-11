# 07-audience-pages — tasks

Gate 5 (verified, signed off 2026-12-11). Each task is small enough to finish and check in one sitting. Tick it when its check passes.

## CMS
- [x] T1 — `scenes.ts` (`SCENE_OPTIONS`, six keys) · owner: `payload-expert` · check: `tsc --noEmit`
- [x] T2 — `institutionsContent.ts` named tab `institutions` (condition, product relationships, scene select, `hrefField`, `noBracketHint`, label/href pairs) · check: `tsc --noEmit`
- [x] T3 — `agenciesContent.ts` named tab `agencies` (stages, tiles, buttons) · check: `tsc --noEmit`
- [x] T4 — SitePages: add both tabs after `home`; `pnpm generate:types`, `pnpm generate:importmap` · check: `tsc --noEmit`
- [x] T5 — `pnpm payload migrate:create audience_content`; confirm only new columns/tables; seed both records per plan step 5; `down()` · check: file reviewed; **not applied**, ask the human to run `pnpm payload migrate`

## Data
- [x] T6 — `src/lib/audience.ts` (two getters, versioned cache keys, tags `page:institutions` / `page:agencies`, published only, product lookup via site shell) · owner: `nextjs-expert` · check: `tsc --noEmit`

## Components
- [x] T7 — Atom `SceneIllustration` (6 scenes, class-based colours, `role="img"` + aria-label) · owner: `theme-css-expert` · check: `pnpm lint:css`; `grep -E '#[0-9A-Fa-f]{3,6}'` on its TSX finds nothing
- [x] T8 — Molecules `AudienceProductCard`, `UseCard`; organisms `AudienceProducts`, `UsesGrid` + CSS per plan table · check: `pnpm lint:css`
- [x] T9 — Molecules `StageCard`, `SceneTile`; organisms `CrmWorkflow`, `SceneTiles` + CSS · check: `pnpm lint:css`
- [x] T10 — Organism `ProgrammeCallout` (`strip`, `card`); `CtaBand` `light` variant + contact line (default output unchanged) · check: `pnpm lint:css`; homepage and `/products/sams-pay/` demo band unchanged
- [x] T11 — `app/(site)/institutions/page.tsx` and `app/(site)/agencies/page.tsx` (sections in order, empty sections skipped, `generateMetadata`) · owner: `nextjs-expert` · check: `pnpm build`

## Verify (after the human applies the migration)
- [x] T12 — Admin: each tab only on its record; add/remove a stage and a tile; bracket-only line and `javascript:` href rejected (spec Verify 2) · check: human, in browser
- [x] T13 — Both routes render in order from published data; draft vs publish on one heading (spec Verify 3) · check: human, observed
- [x] T14 — Links: product pages, `#book-demo`, CRM demo link; omitted sections absent (spec Verify 4–5) · check: `curl` + browser
- [x] T15 — 375px and 1440px against the artboards; metadata on both routes (spec Verify 6–7) · check: screenshots + view-source
- [x] T16 — No `"use client"` or hex in new TSX; `pnpm lint`, `pnpm lint:css`, `pnpm build`, `pnpm test:int` · check: all pass
- [x] T17 — `spec-reviewer` pass, then ask the human for Gate 5 · check: no failures
- [x] T18 — After Gate 5: Notion Data Model SITE_PAGES gains the institutions and agencies fields · check: Notion updated

## Notes
### Verification run 2026-12-11 (migration `20261210_121813_audience_content` applied by the human)
- Migration reviewed: `up()` only adds `institutions_*` / `agencies_*` columns, four array tables (+ `_v`), select enums and FKs, then seeds the two records; `down()` drops only those.
- Checks: `tsc`, 19 unit tests, `pnpm lint` (0 errors, 27 old warnings), `pnpm lint:css`, `pnpm build`. No new `"use client"`; no hex in TSX.
- `/institutions/`: hero → Products for institutions → How universities use SAMS → Agent Maturity strip → Book a demo (`id="book-demo"`, contact line with mailto/tel). `/agencies/`: hero → workflow (Steps 1–5) → CRM tiles → programme card. Six illustrations with `role="img"` + aria-label. Product links `/products/<slug>/`; CRM demo `/contact/?type=demo&product=sams-crm`. No Trusted by / partners / Featured.
- Metadata on both: title, description, canonical, og:title, og:url.
- 1440px matches the artboards; 375px: `scrollWidth` 375, nothing overflows, cards/stages/tiles stacked. Homepage and `/products/sams-pay/` still render; default `CtaBand` markup unchanged.
- spec-reviewer: one FAIL fixed — CRM tiles `maxRows` was 3 with 3 seeded, so a tile couldn't be added (spec Verify 2); raised to 6 (validation only, no migration).
- NITs left: seeded `/products/sams-crm/` hrefs are free text (break if the slug changes); empty CMS headings fall back to code defaults; `product` relationships have no published-only filter; hero `#book-demo` dead if the demo group is emptied; unused `--product-accent` on `AudienceProductCard`; list `aria-label`s repeat their headings; `--space-1-5` used as a border width; aspect ratios `360 / 150`, `360 / 140` in CSS.
- Gate 5 signed off by the human 2026-12-11.
