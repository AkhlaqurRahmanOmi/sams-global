# 05-homepage — tasks

Gate 5 (verified, signed off 2026-12-10). Each task is small enough to finish and check in one sitting. Tick it when its check passes.

## CMS
- [x] T1 — `noBracketHint` validator + unit tests (bracket-only line rejected, inline brackets allowed, multi-line) · owner: `payload-expert` · check: `pnpm test:int`
- [x] T2 — `homeContent.ts` named tab `home` (condition `key === 'home'`, hrefs via `hrefField`, text via `noBracketHint`) · check: `tsc --noEmit`
- [x] T3 — SitePages: existing fields into an unnamed **Page** tab, add the `home` tab; `pnpm generate:types`, `pnpm generate:importmap` · check: `tsc --noEmit`
- [x] T4 — `pnpm payload migrate:create home_content`; confirm no change to existing `site_pages` columns; seed the `home` record per plan step 4 (no "[CONFIRM DEMO FORMAT]"); `down()` · check: file reviewed; **not applied**, ask the human to run `pnpm payload migrate`

## Data
- [x] T5 — `src/lib/home.ts` (`getHomeContent`, tag `page:home`, published only) · check: `tsc --noEmit`
- [x] T6 — `site-shell.ts`: add product `card` and `preview` to the serialiser · check: `tsc --noEmit`; header/footer unchanged

## Components
- [x] T7 — Atom `ProductIllustration` (4 variants, class-based colours, `role="img"` + aria-label) · owner: `theme-css-expert` · check: `pnpm lint:css`; `grep -E '#[0-9A-Fa-f]{3,6}'` on its TSX finds nothing
- [x] T8 — Molecule `DoorCard`; `Hero` `children` slot (unchanged output when empty) · check: `pnpm lint`
- [x] T9 — Organism `InAction` (Link tabs with `aria-current`, panel, example) + CSS per plan table · check: `pnpm lint:css`
- [x] T10 — Molecules `ProductCard`, `ProgrammeCard`; organism `ProductsOverview` + CSS · check: `pnpm lint:css`
- [x] T11 — Organisms `Pillars`, `Values`, `HomeExpander` (`details`/`summary`, label swap in CSS, reuses 06 `CtaBand`) + CSS · check: `pnpm lint:css`
- [x] T12 — `app/(site)/page.tsx`: sections in order, `?preview=` with fallback `pay`, `generateMetadata`, Organization JSON-LD · owner: `nextjs-expert` · check: `pnpm build`

## Verify (after the human applies the migration)
- [x] T13 — Admin: Homepage content tab only on `home`; add/remove a pillar; bracket-only line and `javascript:` href rejected (spec Verify 2) · check: done in browser
- [x] T14 — `/` sections in order from published data; draft vs publish on a pillar title (spec Verify 3) · check: observed
- [x] T15 — `?preview=crm` and `?preview=nope`; expander closed on load, opens by keyboard, content in initial HTML; nothing from the omitted sections renders (spec Verify 4–6) · check: `curl` + browser
- [x] T16 — 375px and 1440px against the artboard; metadata + one Organization JSON-LD (spec Verify 7–8) · check: screenshots + view-source
- [x] T17 — No `"use client"` in new files; `pnpm lint`, `pnpm lint:css`, `pnpm build`, `pnpm test:int` · check: all pass
- [x] T18 — `spec-reviewer` pass, then ask the human for Gate 5 · check: no failures
- [x] T19 — After Gate 5: Notion Data Model SITE_PAGES gains the homepage fields · check: Notion updated

## Notes
- 2026-12-10: Implemented T1–T12. Created `migrations/20261210_110639_home_content.ts` (not applied per constitution §6). Note: `tests/int/api.int.spec.ts` failed with `ECONNREFUSED 127.0.0.1:5434` in the sandbox; `fields.int.spec.ts` (12/12) and `jsonld.int.spec.ts` (3/3) passed, along with `tsc --noEmit`, `pnpm lint`, `pnpm lint:css`, and `pnpm build`. Waiting for human to review and run `pnpm payload migrate` before T13–T18 verification.

### Verification run 2026-12-10 (migration `20261210_110639_home_content` applied by the human)
- Migration reviewed: `up()` only adds columns and tables; the seed writes only the `home` tab; the demo text has no "[CONFIRM DEMO FORMAT]".
- **Defect fixed: `/` returned 500** (`card.line` of undefined in `ProductCard`). Cause: `getSiteShell`'s `unstable_cache` key `['site-shell']` served an entry cached before T6 added `card`/`preview`. The key is now `['site-shell', 'v2']`, with a comment to bump it whenever `SiteShellData` changes shape.
- **Defect fixed: at 1440px the 4th "In action" tab was cut off** (tabs 529px wide in a 520px column, hidden behind a scroll). From `--bp-lg` the tabs wrap; phone keeps the planned horizontal scroll.
- T15: sections render in order hero (2 doors) → in-action → products → expander (pillars, values, CTA). `?preview=crm` selects CRM; `?preview=nope` falls back to Pay. `<details>` is closed on load, its content is in the initial HTML, Enter opens it and the label becomes "Show less". No logo strip, counters, featured slot or promos.
- T16: 1440px: title and the in-action h2 align at 125px; doors 2 × 292px; 3 institution cards, then CRM + programme. 375px: no horizontal scroll; doors and cards full width. Source: canonical, OG tags, one Organization JSON-LD.
- T17: tsc, 16 unit tests, lint (0 errors), stylelint, build; no `use client`; no hex in TSX; inline style only for accent custom properties.
- T13, T14: done by the human 2026-12-10, all pass (tab only on home, pillar add/remove, bracket-only line and javascript: href rejected, draft vs publish).
- T18: spec-reviewer 2026-12-10, no spec failures. Fixed:
  - **Required fields could save empty.** A custom `validate` replaces Payload's built-in one, which is where `required` is checked. `validateNoBracketHint`, `validateHref` and `validateHexColour` now reject empty (or whitespace-only text) when `required`. This also closes the gap in the 03 `hrefField` and the 02 product accent fields. Existing records all have their required values. Unit test added (17 pass).
  - `getHomeContent` cache key versioned (`['home-content', 'v1']`), same as site-shell.
  - spec Decisions: `expander{intro, openLabel, closeLabel}`.
  - NITs left: unknown product key gets the Pay illustration; small UI labels hard-coded ("Works on its own", "Explore … →", "In practice"); `--illus-max-w`/`--hero-copy-max-w` reused for text widths; HomeExpander imports sibling organisms (plan allows).
- Admin re-test of the required-field fix 2026-12-10 (browser, all 8 pass): empty pillar title, empty door href, whitespace-only value body, empty Navigation href, empty Site settings demo CTA href and empty product accent are each refused with "This field is required."; a published pillar title change shows on `/`; an empty optional field (Navigation menu heading) saves. All test edits restored.
- Gate 5 signed off by the human 2026-12-10.
