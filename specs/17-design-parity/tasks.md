# 17-design-parity — tasks

Gate 4. Written 2026-12-15; approved and started 2026-12-15 (human: "start the spec 17 tasks"). Each task is small enough to finish and check in one sitting. Tick it when its check passes.
**Verify tasks are ticked only with evidence under `## Notes`** (AGENTS.md, Checks). For browser checks, record the URL, the viewport (375px and 1440px for layout), what was seen, and the screenshot path. A check that could not be run stays unticked, with the reason.

## Site shell
- [x] T1 — Header:
  - set `--bp-nav` to the design switch point;
  - nav links 15px/600, 24px gap, 2px active underline (tokens), in `MainNav.css`;
  - no product-page override of the nav font.

  QA-1, QA-8 · owner: `theme-css-expert` · check: `pnpm lint:css`; header one row at 1081, 1280, 1440px.
- [x] T2 — `CtaBand.css` layout per `Institutions.dc.html` / `Main.dc.html`. QA-7 · check: `pnpm lint:css`
- [x] T3 — `SiteFooter` spacing, columns and bottom line per `SiteFooter.dc.html`. Add the "Admin (demo)" link only if the human approves it. QA-32 · check: `pnpm lint:css`

## Homepage
- [x] T4 — `src/lib/home/featured.ts` `pickFeatured()`, a port of `S.featuredCard`, with `tests/int/featured.int.spec.ts`:
  - upcoming event chosen;
  - past event skipped;
  - no event falls back to the brochure;
  - neither exists returns `null`;
  - article events ignored.

  QA-4 · owner: `nextjs-expert` · check: `pnpm test:int`
- [x] T5 — `FeatureLink` molecule (server, whole-card link, CTA pill) + CSS + tokens. Rendered in `app/(site)/page.tsx` inside `TrustedBy` after `StatGroup`, from `getPublishedEvents()` + `getPublishedBrochures()`. QA-4 · check: `pnpm build`
- [x] T6 — Home hero: compare height, blend and text width with `Main.dc.html` at 1440px. Tune tokens only. QA-2 · check: `pnpm lint:css`

## Product pages
- [x] T7 — `ProductDetail`:
  - full-width header;
  - points in 3 columns at `--bp-lg`;
  - adoption note "{name} can be adopted on its own, with no integration required." behind the `independent` prop.

  QA-11, QA-13, QA-18, DP-3 · check: `pnpm lint:css`, `tsc --noEmit`
- [x] T8 — `products/[slug]/page.tsx`: brochure lookup for `product.key`, falling back to `sams-global`. `ProductPage` passes:
  - `independent`;
  - the `CtaBand` `secondaryButton`, with the design's CTA text;
  - `brochure` to `ProductHow`.

  QA-12, QA-15 · owner: `nextjs-expert` · check: `tsc --noEmit`
- [x] T9 — `ProductHow`:
  - in-practice "Download the {short} brochure" link (own brochure only);
  - static `PreviewPanel` in its final state under the numbers, from `getProductPreviews()`.

  DP-4, DP-5 · check: `pnpm build`
- [x] T10 — `ProductHow.css` flow: step top border `--brand`, last step `--ok-fg`, arrows `--brand`. QA-16 · check: `pnpm lint:css`

## Events
- [x] T11 — `EventTabs.css`:
  - underline tabs, aligned left, hairline under the row;
  - the active tab has a 4px `--brand-strong` underline and a white wash;
  - short labels on phones.

  QA-21 · check: `pnpm lint:css`
- [x] T12 — `EventList.css`: 3 columns at `--bp-lg` for past events and webinars; featured card spans 2 columns; webinar card per design. Events hero height and crop per `EventsInsights.dc.html`. QA-20, QA-22, QA-23 · check: `pnpm lint:css`

## Contact, brochures, legal
- [x] T13 — Contact:
  - single column (form → "What happens next" → "Contact us directly");
  - `TypeTabs` on one row at `--bp-md`;
  - hero crop per `Contact.dc.html`.

  QA-25, QA-26 · check: `pnpm lint:css`
- [x] T14 — `BrochureGroup.css` 2 columns at `--bp-md`; the brochures page eyebrow is plain text. DP-6 · check: `pnpm lint:css`
- [x] T15 — Legal band: `--section-pale-*` with a hairline border and the design padding; breadcrumb `default` variant; dark eyebrow. QA-28–31 · check: `pnpm lint:css`, `tsc --noEmit`

## Verify
- [x] T16 — Header and footer at 375, 1024, 1280 and 1440px on `/`, `/institutions/`, `/products/sams-pay/` and `/events-and-insights/`: one row, the active item is marked (spec Verify 1, 10) · check: screenshots
- [ ] T17 — Home (spec Verify 2):
  - the featured card shows the upcoming event;
  - with no upcoming event, it shows the brochure (local dev data);
  - a draft event never shows.

  Check: browser plus admin (human).
- [x] T18 — Product pages at 375 and 1440px (spec Verify 3–5): detail in 3 columns, adoption note on Pay, Manage and Planner only, CTA brochure button with the right link, preview panel, CRM in-practice link, flow colours · check: screenshots
- [x] T19 — Events, Contact, Brochures and the four legal pages at 375 and 1440px (spec Verify 6–9) · check: screenshots
- [x] T20 — `pnpm lint`, `pnpm test:int` and `pnpm build` all pass. No `"use client"` added; no hex or px outside `theme.css` (spec Verify 12–13).
- [ ] T21 — DP-1: after the human sets `NEXT_PUBLIC_SERVER_URL` on the staging server, view source on `/events-and-insights/`. The canonical link, `og:url` and "Link to this view" use the public origin · check: browser
- [x] T22 — `spec-reviewer` pass, then ask the human for Gate 5 · check: no failures
- [ ] T23 — After Gate 5, update Notion: the Task Breakdown row "QA design parity fixes", and set the QA sheet rows to "Done" · check: Notion and sheet updated

## Notes
- 2026-12-15 — spec, plan and tasks written (human: "make the plan and task"). `specs/ACTIVE.md` still names `16-admin-ui/`. The human switches it before Gate 4.
- Content to add in the admin (not tasks here):
  - the conference event;
  - a preview card;
  - the 3 large PDFs;
  - `institutions.products.independence` text (DP-2);
  - the third About collaboration (QA-19, after QA names it).
- 2026-12-15 — Gate 4 started. `specs/ACTIVE.md` switched to `17-design-parity/` (human: "start the spec 17 tasks"). Browser checks used headless Chrome via Playwright against `pnpm dev` on `http://localhost:3000` (Chrome extension not connected). Screenshots: `/tmp/claude-1000/s/088083835755/scratchpad/shots/`.
- T1: root cause of the missing active state on product pages: shell product hrefs had no trailing slash (`/products/sams-pay`) while the route is `/products/sams-pay/`. Fixed with `samePath()` in `src/lib/links.ts` and trailing-slash hrefs in `site-shell.ts`. `/products/sams-pay/` at 1440: "For institutions" has `c-nav-item__link--active`; aria-current stays on the product link in the panel, as in `SiteHeader.dc.html`. Nav font on home and product pages: Poppins 15px/600, same colours (QA-8: no override found). **`--bp-nav` kept at 1240px:** measured row = logo 239 + nav 751 + button 146 + gaps 32 + padding 64 = 1232px, so the design's 1081px switch cannot fit (the design's own bar wraps there). Nav gap kept at 20px (24px would need 1256px > the 1240px container). Header bar height 72px (one row) at 1024 (drawer), 1240, 1280, 1440px; screenshots `hdr-*.png`.
- T2: `CtaBand` default panel now `--surface-brand`, radius 20px, padding 36/40, copy `flex: 1 1 440px`, wrapping row (`ProductPage.dc.html:152`). Home CTA heading `--fs-section`, text `--fs-lead`, gap 14px (`Main.dc.html:304`). Institutions (light) and About (teal) already matched. `pnpm lint:css` exit 0.
- T3: `SiteFooter.css` already matches `SiteFooter.dc.html` (padding 64/32/40, gap 48/56, bottom line 20/32/32 with inverse hairline). No CSS change. "Admin (demo)" not added: waits for QA-32 answer.
- T4: `pnpm test:int` → 14 files, 177 tests pass (6 new in `tests/int/featured.int.spec.ts`).
- T5: `/` at 1440: card under the stats shows "FEATURED RESOURCE · SAMS Global Business Brochure · Download the brochure →" (local data has no upcoming event). 375px: card 335px wide, CTA full width. `feat-1440.png`, `feat-375.png`. `/` is dynamic (`ƒ` in build), so "today" is per request.
- T6: home hero keeps `--fs-hero` (60px at 1440), line-height 1.08, copy gap 18px, intro 17px/1.5 (`Main.dc.html:87–91`); new `c-hero--home`. Inner-page heroes now match `.hero-in.tall`: `--fs-page-title`, 12px gap, 17px/1.55 intro, min height 416px (300 content + 56 + 60). Measured `/contact/` and `/events-and-insights/` 416px at 1440; `/brochures/` (no image) 266px. HeroBlend (institutions) unchanged.
- T7–T10: `/products/sams-pay/` 1440: detail cards 3 columns; note "SAMS Pay can be adopted on its own, with no integration required."; CTA "Book a Pay demo" + "Download the Pay brochure" → `/brochures/sams-pay/`; preview panel renders. `/products/sams-crm/`: no note; CTA brochure `/brochures/sams-crm/`; in-practice link "Download the CRM brochure"; flow cards top border `--brand`, last `--ok-fg`, arrows `--brand`; step label muted (`crm-how-1440.png`). Preview sits beside the steps/example (design `flex:1 1 440px; max-width:560px`), not under the numbers as the plan said; its "Explore" link is hidden (`show-link=false` in the design). `tsc --noEmit` exit 0.
- T11–T12: `/events-and-insights/?tab=past` 1440: underline tabs left aligned, active tab 4px `--brand-strong` underline + white wash; grid 3 columns; featured card 779px wide (2 columns), left 4px edge as drawn (`events-past-1440.png`). Cards: radius 16, padding 22, title 18px, no border (`EventsInsights.dc.html:82,106,121`).
- T15: legal band pale (`--section-pale-*`) with hairline, default breadcrumb, eyebrow plain `--brand-strong`, title clamp 32–46px (`legal-1440.png`). The design band has no updated-date line, so none was added.
- T16/T18/T19: `scrollWidth` = viewport (375 and 1440) on `/`, `/institutions/`, all 4 product pages, events past + webinars, `/contact/`, `/brochures/`, and the 4 legal pages. Screenshots `v-*-375.png`, `v-*-1440.png`.
- T20: `pnpm lint` exit 0 (warnings only, in prototype and migration files); `pnpm test:int` 177 pass; `pnpm build` exit 0. No `"use client"` added. `pnpm lint:css` clean, so no hex or px outside `theme.css`.
- **Not done, needs a human decision (spec conflicts with the design):**
  - T13 / QA-26: `Contact.dc.html:41–90` has a right sidebar (main `flex:1 1 600px`, aside `flex:1 1 300px`), not the one-column layout the spec asks for. One-row tabs need 761px; the main column is 718px at 1440 and 704px at 768, so `nowrap` overflowed the page (`scrollWidth` 793 at 768). Reverted; tabs wrap as in the design, with the design padding (10/18). Hero crop is CMS data (hero crop field).
  - T14 / DP-6: `Brochures.dc.html:20` grid is `repeat(auto-fill, minmax(300px, 1fr))`, which gives 3 columns at 1440, same as the live site. The spec says 2. Grid not changed. Eyebrow is now plain text (done).
- T17 not ticked: no upcoming event in local data, and the draft check needs the admin (human).
- T21 waits for `NEXT_PUBLIC_SERVER_URL` on staging (human). T22/T23 after the above.
- 2026-12-15 — Human decisions: QA-26 follows the design (sidebar, wrapping tabs); DP-6 follows the design (3 columns at 1440); QA-32 add the footer "Admin" link. Spec updated. T13 and T14 ticked against the design: `/contact/` and `/brochures/` `scrollWidth` 375/1440 = viewport (screenshots `v-contact-*.png`, `v-brochures-*.png`). T3: "Admin" link added to the footer bottom line.
- 2026-12-15 — Re-check against the design artifact and the QA sheet (human: "verify the local now with artifact and sheet"). `pnpm dev` on `http://localhost:3000`, 1440x900, built-in browser; design artifact in play mode (Chrome, 945px wide).
  - Measured at 1440 on all 14 pages: header 73px (one row); active nav item marked on every page (product pages mark their parent); `scrollWidth` 1421 (no overflow); footer "Admin" link present.
  - QA-4: `/` featured card shows "SAMS Global Business Brochure" (brochure fallback; no upcoming event in local data).
  - QA-11/13/18, QA-12/15, DP-3, DP-4: all 4 product pages have 3-column detail, 2 CTA buttons with own brochure links, a preview panel. Adoption note on Pay, Manage, Planner; none on CRM.
  - DP-5, QA-16: `/products/sams-crm/` in-practice links "Book a CRM demo" + "Download the CRM brochure"; flow border first `rgb(58,113,139)` (`--brand`), last `rgb(31,107,64)` (`--ok-fg`).
  - QA-20–23: past and webinars tabs: underline tabs left aligned, active 4px + `aria-current="page"`, grids 3 columns, hero 416px. Matches the artifact's Past events view (year groups, featured conference card 2 columns with ICEF beside it).
  - QA-25/26: `/contact/` 4 type tabs, sidebar present. DP-6: `/brochures/` grids 3 columns.
  - QA-28–31: 4 legal pages: pale band `rgb(231,239,242)`, 181px, h1 46px.
  - **New gaps found against the artifact (not in the QA sheet):**
    - `ProductStart` ("What getting started involves"): design top rule is `--brand` and the "Step n" label is `--muted` (`ProductPage.dc.html:146–148`). Local uses the product accent (orange rule and label on CRM), from `ProductStart.css:23,35`.
    - Bottom CTA brochure button text: design builds it from the brochure title, "Download the SAMS CRM brochure" (`ProductPage.dc.html:279`). Local shows "Download the CRM brochure".
  - Expected, not bugs: "Link to this view" shows `http://localhost:3000/…` locally (DP-1, env). Design CTA "See pricing" / "Start a free trial" are out of scope. Footer reads "Admin", design "Admin (demo)".
- 2026-12-15 — Both new gaps fixed (human: "Yes, fix both"):
  - `ProductStart.css`: top rule `--brand`, "Step n" label `--section-white-muted`, as `ProductPage.dc.html:146–148`.
  - `product-brochure.ts` gains `ctaLabel`, built from the brochure title as `ProductPage.dc.html:279`; `ProductPage` passes it to the `CtaBand` button. The in-practice link keeps the short name.
  - Evidence at 1440 on all 4 product pages: rule `rgb(58,113,139)`, label `rgb(74,95,104)`; CTA buttons "Download the SAMS Pay / SAMS Manage 2.0 / SAMS Planner / SAMS CRM brochure"; CRM in-practice link "Download the CRM brochure"; `scrollWidth` 1421, no overflow. `pnpm lint:css` exit 0, `tsc --noEmit` exit 0, `pnpm test:int` 177 pass.
- 2026-12-15 — T22 `spec-reviewer` pass (human: "run the spec-reviewer pass"). Fast checks re-run by the reviewer: `pnpm lint:css` exit 0, `tsc --noEmit` exit 0, `pnpm test:int` 177 pass, ESLint on 20 changed files clean. Constitution checks pass (no hex/px outside `theme.css`, min-width media only, BEM, no new `"use client"`, no schema/migration/`.env` change). No blockers. T22 stays unticked until these are closed:
  - should-fix: `spec.md:126–127` Verify lines still say Contact "tabs on one row; one-column" and Brochures "2-column", against the human decisions of 2026-12-15.
  - should-fix: `spec.md:30,75` and DP-4 still say header one row from 1024px (build: drawer below 1240px), preview under the numbers (build: beside, as the design), legal "updated date line" (design has none). Needs human acceptance or a spec update.
  - should-fix: `FeatureLink.tsx:18–21` `<h3>`/`<p>` inside `<span class="c-feature-link__copy">` is invalid HTML; use `<div>`.
  - nit: `featured.ts:47–49` falls back to any `featured` brochure before `sams-global`; design `S.brochureCard()` uses `sams-global` only.
  - nit: `CtaBand.css:128,136,140` reuse audience token `--audience-demo-copy-min-w`; add `--cta-copy-basis`.
  - nit: `brochures/page.tsx:46–47` double blank line.
  - Screenshots from the Gate 4 session are in another session's scratchpad (`/tmp/claude-1000/s/088083835755/scratchpad/shots/`) and can be lost on reboot.
- 2026-12-15 — T22 findings fixed (human: "Yes, fix them"):
  - `FeatureLink.tsx`: `__copy` is a `<div>`. `/` at 1440 and 375: tag `DIV`, column layout kept, card 179px / 338px high; `scrollWidth` 1421 / 356 (viewport minus scrollbar, no overflow).
  - `featured.ts`: fallback is the `sams-global` brochure only (design `S.brochureCard()`); test renamed to "uses sams-global even when another brochure is flagged featured". `/` card links `/brochures/sams-global/`.
  - `CtaBand.css`: new token `--cta-copy-basis` (27.5rem) in `theme.css`; computed flex-basis 440px at 1440 on `/`, `/institutions/`, `/products/sams-crm/`, `auto` at 375.
  - `brochures/page.tsx`: double blank line removed.
  - `spec.md`: QA-1 (one row; menu button below 1240px), QA-4 and Verify 2 (`sams-global` fallback), DP-4 (preview beside the steps), QA-28–31 (no updated-date line), QA-32 ("Admin" link), Verify Contact and Brochures lines now match the human decisions of 2026-12-15.
  - Checks: `pnpm lint:css` exit 0, `tsc --noEmit` exit 0, ESLint on changed files no issues, `pnpm test:int` 177 pass.
