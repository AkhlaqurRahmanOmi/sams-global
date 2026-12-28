# 18-crm-pricing-trial — tasks

Gate 4. Written 2026-12-15; approved 2026-12-15 (human: "start the 18 task"). Each task is small enough to finish and check in one sitting. Tick it when its check passes.
**Verify tasks are ticked only with evidence under `## Notes`** (AGENTS.md, Checks). For browser checks, record the URL, the viewport (375px and 1440px for layout), what was seen, and the screenshot path. A check that could not be run stays unticked, with the reason.

## Data
- [x] T1 — `CrmPricing` global (fields per plan.md step 1, `pages` area access, drafts) and register it. Cells keyed by plan `key`. CP-8 · owner: `payload-expert` · check: `pnpm generate:types`, `tsc --noEmit`
- [x] T2 — `CrmTrials` collection (CT-8 fields, `status` the only admin-editable field), `crmTrials.*` permission keys, CSV export endpoint. CT-8, CT-11 · owner: `payload-expert` · check: `tsc --noEmit`
- [ ] T3 — Generate migration `crm_pricing_trial` with `pnpm payload migrate:create`. **Do not apply.** Hand it to the human. · check: file exists in `migrations/`; human applies it
- [ ] T4 — Seed `crm-pricing` from `S.crmPricing` (`site-data.js:882–925`): 2 plans, 5 groups / 16 rows, 6 FAQs, plan points from `CrmPricing.dc.html:211–212`, custom card text. · check: admin shows the values (after T3 is applied)

## Helpers
- [x] T5 — `src/lib/crm-pricing/format.ts`: `formatMoney`, `estimate`, `lowestPrice` + `tests/int/crm-pricing.int.spec.ts`: `£12.50`, `£15`, `£1,080`; Enterprise × 6 = £90 / £1,080; Enterprise × 2 billable 4 "(minimum)"; Micro × 1 = £150; users clamped 1–500. CP-4 · check: `pnpm test:int`
- [x] T6 — `src/lib/crm-trial/validate.ts` (design messages verbatim, field order, honeypot) + `tests/int/crm-trial-validate.int.spec.ts`: empty form gives 10 errors; email, phone, website rules; optional website. CT-6, CT-7 · check: `pnpm test:int`

## Pricing page
- [ ] T7 — Route `products/[slug]/pricing/page.tsx`: `notFound()` unless `sams-crm`, `generateMetadata`, breadcrumb + JSON-LD, `getCrmPricing()`. CP-1, CL-2 · owner: `nextjs-expert` · check: `tsc --noEmit`; `/products/sams-pay/pricing/` 404
- [x] T8 — `CrmPricingPage` template: hero (CRM photo, eyebrow, intro with lowest price), closing `CtaBand`. CP-2, CP-7, CP-9 · check: `pnpm lint:css`
- [x] T9 — `PlanCard` molecule + `PricingPlans` organism (featured badge, outline vs primary button, custom dark card). 3 columns at `--bp-lg`. CP-3 · owner: `theme-css-expert` · check: `pnpm lint:css`
- [ ] T10 — `CostEstimator` client organism: server-rendered default (featured plan, 6 users), toggle with `aria-pressed`, stepper, `aria-live` result. CP-4 · check: `pnpm lint:css`; JS-off render shows the default result
- [x] T11 — `PlanComparison` table (caption, `scope`, hidden "Included"/"Not included", scroll wrapper on phones) and `FaqList` (`<details>`). CP-5, CP-6 · check: `pnpm lint:css`

## Trial page
- [ ] T12 — Route `products/[slug]/free-trial/page.tsx` + `CrmTrialPage` template: dark hero with login link, main/sidebar grid, `TrialSteps`. CT-1 to CT-4, CL-2 · owner: `nextjs-expert` · check: `tsc --noEmit`; `/products/sams-pay/free-trial/` 404
- [x] T13 — `TrialAside` (4 cards; prices from the global; phone and email from site settings) and `TrialSteps`. CT-3, CT-4 · check: `pnpm lint:css`
- [x] T14 — `CrmTrialForm` client organism: fields, hints and `autocomplete` per CT-5; error summary with links and focus; inline errors; kept values; confirmation and failure states (CT-9 wording: no automatic email promised). CT-5, CT-6, CT-9, CT-10 · check: `pnpm lint:css`, `tsc --noEmit`
- [x] T15 — `actions.ts` `submitCrmTrial`: honeypot `company_url`, rate limit, `validate`, create row (`overrideAccess`), `source` from `?src=`, hashed IP, analytics hook name `crm_trial_request`. CT-7, CT-8, CL-3 · check: `pnpm test:int`

## Site integration
- [x] T16 — CRM CTA band: "See pricing" and "Start a free trial" (CRM only), with a small `CtaBand` extension if needed. Remove the spec 17 note that keeps them out. CL-1 · check: `tsc --noEmit`
- [ ] T17 — `sitemap.ts`: both routes, trailing slash. CL-2 · check: `/sitemap.xml` lists both

## Verify
- [ ] T18 — Pricing page at 375 and 1440 against `CrmPricing.dc.html`; estimator values per spec Verify 2; JS-off default (spec Verify 1–2) · check: screenshots
- [ ] T19 — Editor flow: change Enterprise price in the global (draft → publish); plan card, estimator, table, trial sidebar and hero update (spec Verify 3) · check: browser + admin
- [ ] T20 — Trial page at 375 and 1440 against `CrmTrial.dc.html`; empty submit, invalid fields, valid submit stores one row, forced failure, rate limit, honeypot (spec Verify 5–7) · check: screenshots + admin row
- [ ] T21 — Access: a role without `crmTrials.view` gets 403 on `/api/crm-trials`; export works with `crmTrials.export` (spec Verify 8) · check: REST calls
- [ ] T22 — CRM product page CTA band; Pay/Manage/Planner unchanged; metadata, JSON-LD and sitemap (spec Verify 9–10) · check: browser + view source
- [ ] T23 — `pnpm lint`, `pnpm test:int`, `pnpm build` pass; `"use client"` only on `CostEstimator` and `CrmTrialForm`; no hex or px outside `theme.css` (spec Verify 11)
- [ ] T24 — `spec-reviewer` pass, then ask the human for Gate 5 · check: no failures
- [ ] T25 — After Gate 5, update Notion: Task Breakdown row "SAMS CRM pricing and free trial pages"; record Q-CRM answers on Open Questions · check: Notion updated

## Notes
- 2026-12-15 — spec, plan and tasks written (human: "update the local design copy and make a spec for them … write a spec task and plan"). Local design copy updated from the artifact first: 2 new files (`CrmPricing.dc.html`, `CrmTrial.dc.html`) and 9 changed files (`ProductPage`, `EventPage`, `Admin`, `Admin-Events`, `Admin-CustomPreviews` `.dc.html`, `site-data.js`, `page-builder.js`, `help-data.js`, `canvas.json`). Every `project/` file now matches the artifact's sha256. Previous copies backed up in the session scratchpad.
- `specs/ACTIVE.md` still names `17-design-parity/`. The human switches it before Gate 4.
- Notion had no FR-* or Task Breakdown row for these pages (searched 2026-12-15). New requirement IDs CP/CT/CL and questions Q-CRM-1 to Q-CRM-6 live in this spec until copied to Notion.
- The other 7 changed design files (EventPage, three Admin pages, `site-data.js` beyond pricing, `page-builder.js`, `help-data.js`) are not reviewed here; they may affect closed specs 10, 15 and 16.
- 2026-12-15 — Q-CRM-1 answered (human: "can we just store the data in db and admin can see those?"): trial requests are stored in `crm-trials` and listed in the admin (CT-8, CT-11). No call to `app.samscrm.co.uk`. Spec, plan and T14 updated.
- 2026-12-15 — Gate 4 started (human: "start the 18 task"). `specs/ACTIVE.md` switched to 18; spec, plan and tasks headers set to Gate 4.
- **Evidence (2026-12-15, agent):**
  - T1, T2: `pnpm generate:types` wrote `src/payload-types.ts`; `npx tsc --noEmit` exit 0 (no output).
  - T3: `pnpm payload migrate:create crm_pricing_trial` wrote `migrations/20261215_124950_crm_pricing_trial.{ts,json}` and the `migrations/index.ts` entry. UP only adds: 4 enums, `crm_trials`, `crm_pricing` + 6 array tables, `_crm_pricing_v` + 6 version tables, and `payload_locked_documents_rels.crm_trials_id`. Every DROP is in DOWN. **Not applied.** Left unticked until the human runs it.
  - T4: `scripts/seed/crm-pricing.ts` written and registered as step `crm-pricing` in `scripts/seed/index.ts`. Unticked: the admin check needs T3 applied, then `pnpm seed`.
  - T5, T6: `pnpm test:int` 193 tests pass, 16 files (new: `crm-pricing.int.spec.ts` 6 tests, `crm-trial-validate.int.spec.ts` 7 tests).
  - T8, T9, T11, T13, T14: `pnpm lint:css` exit 0. T14 also `tsc --noEmit` exit 0.
  - T15: `pnpm test:int` 193 pass; `tsc --noEmit` exit 0.
  - T16: `tsc --noEmit` exit 0.
  - ESLint on every touched folder: exit 0, no findings.
  - `"use client"` only in `CostEstimator.tsx` and `CrmTrialForm.tsx` (grep).
- **Still unticked:**
  - T7 and T12: type-check passes, but the 404 check for `sams-pay` needs the running app with the migration applied.
  - T10: lint passes; the JS-off check needs the browser.
  - T17: `/sitemap.xml` needs the running app.
  - T18 to T25 (verify): blocked until the human applies the migration and runs `pnpm seed`.
- Changes outside the plan's file table, each small:
  - `MainNav.tsx`: a product's sub-pages keep "For agencies" active (CP-1). Before, only the exact product URL matched.
  - `Button`: `ariaLabel` prop, for "Start a free trial of Micro".
  - `Icon`: `check` glyph (the design's tick).
  - Admin: `lib/admin/nav.ts` (crm-pricing under Pages, crm-trials under Enquiries), `lib/admin/tips.ts`, and `tests/int/admin-ui.int.spec.ts` (entity list).
  - `lib/analytics.ts`: the `crm_trial_request` hook (CL-3). It is a no-op until GA4 creates `dataLayer`.
  - `lib/crm-pricing/{routes,page}.ts`: shared route constants and the loader for both routes.
  - `lib/crm-trial/{fields,countries,source}.ts`: the form model, the country list and the `?src=` cleaner.
- Design choices:
  - The hero intro is stored with a `{from}` token, replaced by the lowest plan price (CP-9).
  - `trialUrl` is seeded as `/products/sams-crm/free-trial/`, not the design's `app.samscrm.co.uk/sign-up` (Q-CRM-1).
  - Trial `status` can be changed by anyone with `crmTrials.view`. The spec has no separate edit key. Every other field is read-only at field level.
  - Country is stored as the ISO code plus its English name.
- Notion not updated: this session has no Notion access. Human to sync the Task Breakdown row "SAMS CRM pricing and free trial pages": Gate 4, Notes `specs/18-crm-pricing-trial/ — implementation started; migration awaiting human`.
- **Design cross-check (2026-12-15, agent; human asked "can you cross check with artifacts?"):** local dev server, built-in browser, 1440×900 and 375×812, compared with `CrmPricing.dc.html`, `CrmTrial.dc.html` and `ProductPage.dc.html`.
  - Matches: section order and backgrounds; plan grid 3 × 376px, gap 24px, card radius 20px, padding 28px; featured 2px border and badge; price 44px/700; "Need more?" dark card with orange ticks; estimator card 1.1fr/1fr, toggle, stepper, result text; comparison table (5 groups, 16 rows, caption, dark head, radius-16 scroll wrapper); 6 FAQs as `<details>`, max 860px; trial grid 1.35fr/1fr, gap 40px; 4 sidebar cards; 4 setup steps (4 columns at 1440, 1 at 375); field order and `autocomplete`; error summary "There are 10 problems" with 10 links, focus on `#ct-errs`, inline messages word for word. 375px: `scrollWidth` 375 on both pages, no overflow.
  - Estimator: Enterprise × 2 gives "4 users (minimum)", £720 a year; Micro × 1 gives £150 a year; 900 clamps to 500. Server HTML (curl) contains "Enterprise · 6 users" and "£1,080". `/sitemap.xml` lists both routes; `/products/sams-pay/pricing/` 404.
  - Gaps found:
    1. `ProductPage.dc.html:44`: the CRM hero also shows "See pricing" and "Start a free trial". Local hero shows only "Book a demo". CL-1 covered only the CTA band.
    2. Pricing closing band: the card starts at the FAQ section's edge (0px). Design: 56px above, 72px below.
    3. In-text links not underlined: "Log in" (design underline, offset 3px), Terms and Privacy (design weight 400, underlined), phone and email in the help card.
    4. Invalid field border 1px; design 2px `#A3361F`.
    5. Small token differences, consistent with the rest of the site: section padding 56px (design 64px); hero eyebrow is the site pill (design plain text); buttons 16px, 14px × 22px (design 15px, 14px × 24px); featured card shadow; input height 44px (design 46px); inline error 13px/600 (design 14px/500).
  - Not checked: valid submit and confirmation screen (would store a row); admin list.
- **Cross-check gaps 1–4 fixed (2026-12-15, agent; human: "Yes, fix 1–4"):**
  1. CRM hero: `Hero` and `HeroActions` take `extraButtons` (outline). `ProductPage` passes "See pricing" and "Start a free trial" for CRM only, shared with the CTA band. CL-1 in `spec.md` now names the hero.
  2. `CtaBand` gets `spaced` (`c-cta-band--spaced`: top `--section-pad-y-sm`/`-md`, bottom `--space-18` at `--bp-md`). Used on the pricing page.
  3. `TextLink` gets `underline` (`c-text-link--underline`, offset `--underline-offset`), used for "Log in". Terms, Privacy, error-summary links and the help card phone and email are underlined; Terms and Privacy now use regular weight (design 400).
  4. `.c-crm-trial-form__field [aria-invalid='true']` sets `--border-width-thick`.
  - Checks: `pnpm lint:css` no errors; `npx tsc --noEmit` no errors; ESLint on the 9 touched folders no findings; `pnpm test:int` 16 files, 193 tests pass.
  - Browser (local dev, built-in browser):
    - `/products/sams-crm/` hero links "Book a demo", "See pricing", "Start a free trial"; `/products/sams-pay/` hero and CTA band unchanged. At 375: buttons 335px wide, `scrollWidth` 375.
    - `/products/sams-crm/pricing/` at 1440: 56px from the FAQ section to the closing card, 72px from the card to the footer.
    - `/products/sams-crm/free-trial/` at 1440, empty submit: 9 invalid fields have a 2px `rgb(163, 54, 31)` border. "Log in", 10 summary links, Terms, Privacy, phone and email are underlined.
