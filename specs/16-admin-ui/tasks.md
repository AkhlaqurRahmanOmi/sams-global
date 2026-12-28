# 16-admin-ui — tasks

Gate 4 (approved by the human 2026-12-13; implementing). Each task is small enough to finish and check in one sitting. Tick it when its check passes.
**Verify tasks are ticked only with evidence under `## Notes`** (AGENTS.md, Checks). Browser checks record URL, viewport (375px and 1440px), theme (light/dark), what was seen and the screenshot path.

## Theme
- [x] T1 — Admin tokens in `theme.css` (light + `[data-theme='dark']`), contrast table in Notes · owner: `theme-css-expert` · check: `pnpm lint:css`
- [x] T2 — `src/styles/admin.css` mapping Payload variables + buttons, inputs, tables, pills, header bar; `custom.scss` imports; scoped Stylelint override · owner: `theme-css-expert` · check: `pnpm lint:css`
- [x] T3 — `AdminFontProvider` (Poppins), Logo, Icon, `admin.meta` title/favicon; `pnpm generate:importmap` · check: `tsc --noEmit`

## Structure
- [x] T4 — `src/lib/admin/nav.ts` (pure groups + permission filter) + tests · owner: `payload-expert` · check: `pnpm test:int`
- [x] T5 — Custom `Nav` (server; Payload nav shell for mobile; current item; foot with user, View website, Log out) · owner: `payload-expert` · check: `tsc --noEmit`, `pnpm build`
- [x] T6 — `src/lib/admin/overview.ts` (shortcuts, attention counts with user access, recent changes) + tests · owner: `payload-expert` · check: `pnpm test:int`
- [x] T7 — Overview dashboard view (server, `DefaultTemplate`) + CSS · check: `pnpm build`
- [x] T8 — Help: `guides.ts`, `search.ts` + tests; `/admin/help` root view (server, `?q=`, `?guide=`) + CSS · check: `pnpm test:int`, `pnpm build`
- [x] T9 — `ScreenTip` + `tips.ts`; `Description` on every content collection and global · check: `tsc --noEmit`
- [x] T10 — Labels, descriptions, `defaultColumns`, `defaultSort`, `listSearchableFields`, empty text per plan table · check: `tsc --noEmit`, `pnpm build`

## Motion and confirmations
- [x] T10c — `pnpm add motion` (pinned); `--admin-motion-*` tokens; `AdminMotionProvider` (client, reduced motion); ESLint boundary so the site can't import admin code · check: `tsc --noEmit`, `pnpm lint`
- [x] T10d — `ConfirmDialog` (client, animated, alertdialog, focus trap, Esc/backdrop, focus return) + CSS · check: `pnpm build`
- [x] T10e — `ConfirmPublishButton` / `ConfirmUnpublishButton` on every draft collection + Product previews (helper + test that none is missed) · check: `pnpm test:int`, `pnpm build`
- [x] T10f — Delete modal: restyle + CSS animation of Payload's `ConfirmationModal`; plain wording via `i18n.translations.en` · check: `pnpm lint:css`, `tsc --noEmit`
- [x] T10g — `NavGroup`, `HelpGuideSwitch`, card hover/press, toast transitions (CSS where no exit/state) · check: `pnpm build`; record admin JS size and that the site bundle has no `motion`

## Upgrade guards
- [x] T10a — Variable test `tests/int/admin-theme-vars.int.spec.ts`; class list + upgrade checklist comment in `admin.css` · check: `pnpm test:int`; once with a fake variable name to see it fail (then reverted)
- [ ] T10b — Reference screenshots `tests/admin-visual/` (5 screens × light/dark, 1440px, masked dynamic parts), script `pnpm test:admin-visual`, references committed · check: script passes; once with a one-token change to see it report a difference (then reverted)

## Site header fix (human, 2026-12-14)
- [x] T17 — Public header one row: "Book a demo" at the right end of the logo/nav row (`MainNav.css`, a header-width breakpoint token in `theme.css` if needed); Menu button below the fit width (spec Scope "site header fix", Verify 10) · check: Playwright + Chrome screenshots at 1024, 1240, 1440, 1920, 375; `pnpm lint:css`

## Trusted by: illustrative figures + partners link (human, 2026-12-14)
- [x] T18 — Allow illustrative figures (published, placed) with an "are illustrative" note; pill "What our Partners Say →" to `/about/#say-title` (spec Scope "Trusted by", Verify 11) · check: `pnpm test:int` (statistics), `tsc`, stylelint
- [ ] T19 — Admin data: publish SAMS Manage 480 and SAMS Planner 125, place in Homepage › SAMS Manage / SAMS Planner (and For institutions if it has slots) · check: browser `/` and `/institutions/` 1440 + 375 screenshots (needs a local admin login)

## Verify
- [ ] T11 — Browser light + dark, 1440 + 375: login, Overview, Events list, Preview cards edit, Help (spec Verify 3, R2, R8) · check: screenshots + contrast notes
- [ ] T11b — Confirmations and motion in the browser: publish/unpublish cancel and confirm, delete wording, Esc/backdrop, focus order, keyboard only, reduced motion (spec Verify 7–8) · check: Playwright + screenshots
- [ ] T12 — Help without JavaScript: search, open guide, every screen link resolves (spec Verify 5) · check: Playwright, JS off
- [ ] T13 — Role check: Administrator, Content editor, Brochures-only user (spec Verify 4) · check: admin (human)
- [ ] T14 — `impeccable detect --json` over changed admin files; fast checks `tsc`, `pnpm lint`, `pnpm lint:css`, `pnpm test:int`, `pnpm build` (spec Verify 1, 6) · check: all pass
- [ ] T15 — `spec-reviewer` pass, then ask the human for Gate 5 · check: no failures
- [ ] T16 — Notion: create the Task Breakdown row, set Gate, notes `specs/16-admin-ui/` · check: Notion updated (needs Notion connected)

## Notes
- 2026-12-13 — Spec written after `/impeccable shape` (init wrote `PRODUCT.md`). Human answers: non-technical staff; Overview = shortcuts + needs attention + recent; Help screen + per-screen tips; full SAMS look with dark mode kept; option 2 only.
- 2026-12-13 — Human asked to add the upgrade guards (variable test, reference screenshots): R11–R13, plan steps 11–13, T10a–T10b.
- 2026-12-13 — Human asked, before the build: add Framer Motion animation, confirm on delete, and confirm on publish with an animated modal. Added to spec (Decisions, Scope, R9, Client boundaries, Verify 7–8), plan steps 14–18 + risks, tasks T10c–T10g, T11b. Payload already confirms deletes; we restyle/animate that modal and reword it (no delete slot exists in 3.95).
- Notion not connected this session: the Task Breakdown row and gate notes wait for the next sync (T16).
- 2026-12-13 — Gate 3 approved by the human ("ok start the task execution"); build started.
- 2026-12-13 — T1–T10, T10a, T10c–T10g built. Evidence:
  - `npx stylelint` on theme.css, admin.css and src/payload/admin/**/*.css: pass. `pnpm lint`: 0 errors, 33 warnings (unchanged, all in the design canvas JS).
  - `npx tsc --noEmit`: 0 errors. `pnpm generate:importmap`: written. `pnpm build`: exit 0.
  - `pnpm test:int`: 13 files, 170 tests pass (new: `admin-ui.int.spec.ts` 16, `admin-theme-vars.int.spec.ts` 3).
  - T10a guard proved itself on first run: it reported `--color-success-1000` (mapped in admin.css, not defined by Payload); removed. The self-check test asserts a fake name is reported.
  - `impeccable detect --json src/payload/admin src/styles/admin.css`: `[]` (no findings).
  - Login screen, Playwright + Chrome, existing dev server on :3000: `/admin/login` 1440 light and 375 dark. SAMS logo (teal; white in dark via `--admin-graphic-filter`), Poppins body font, pill primary button (light rgb(44,85,104), dark rgb(143,183,201)), scrollWidth 1440 / 375, no console errors. Screenshots: `/tmp/claude-1000/s/292567581780/scratchpad/v16-login-1440-light.png`, `/tmp/claude-1000/s/292567581780/scratchpad/v16-login-375-dark.png`.
  - Contrast (computed from tokens): light text 14.5:1, muted 6.7:1, primary button 8.1:1; dark text 14.5:1, muted 6.7:1, primary button 7.9:1; header white on deep teal 9.6:1.
  - Motion: `motion@15.0.2` pinned. It sits in admin chunk `3c0x_dax-tw_w.js` (382 KB raw / 121 KB gzip, shared with Payload UI code). ESLint boundary: only `src/app/(payload)/**` and `src/payload/**` may import `src/payload/admin/**`.
- Deviations (for Gate 5):
  - Theme maps Payload's `--color-base-*` / `--color-success-*` ramps (teal-tinted, from `--admin-base-*` / `--admin-success-*` tokens) rather than each `--theme-elevation-*`; Payload derives light and dark from them.
  - Publish confirmation wraps Payload's own `PublishButton` and intercepts the click on `#action-save` (plan risk fallback): locales and scheduling stay Payload's. The dialog closes on confirm; Payload's own progress and toast show instead of a "Publishing…" label.
  - Unpublish already uses Payload's `ConfirmationModal`, so no `ConfirmUnpublishButton`: it is restyled, animated and reworded like delete (`src/payload/admin/translations.ts`).
  - List empty text: Payload 3.95 has no simple slot for it; Payload's default empty state plus the screen tip are used.
  - `NavWrapper`/`NavHamburger` come from the public `@payloadcms/next/client` export but are marked `@internal`; recorded as an upgrade check.
  - Admin `titleSuffix` kept as the human set it ("— SAMS Global").
- 2026-12-14 — Human reported "Book a demo" wraps under the logo on the public header (screenshot at full width). Added spec Scope item, Verify 10 and T17 before starting.
- 2026-12-14 — T17 built. `theme.css`: new `@custom-media --bp-nav (min-width: 1240px)`. `MainNav.css`: desktop block moved from `--bp-lg` to `--bp-nav`; bar `nowrap`, gap `--space-4`; nav `nowrap`, gap `--space-5` (was `--space-6`), `margin-inline-start: auto`. Total row 1168px fits the 1176px content width. Evidence:
  - `npx stylelint` on MainNav.css and theme.css: pass.
  - Playwright + Chrome, dev server :3000, `/brochures`: at 1240, 1440 and 1920 the logo, nav and "Book a demo" are on one row (tops 19/24/14, bar height 72px, was 126px). The button's right edge is at the content edge (1440: x=1162, w=146). At 375, 1024 and 1239 the Menu button shows and no row wraps. `scrollWidth` equals the viewport at every width.
  - Screenshots: `/tmp/claude-1000/s/205432767653/scratchpad/t17-hdr-{375,1024,1239,1240,1440,1920}.png`.
  - Change of behaviour: from 1024px to 1239px the header now shows the Menu button, not the desktop nav, because the desktop nav does not fit in one row there. The prototype also switches to the Menu button below 1080px.
- 2026-12-14 — Human asked for the prototype's "Trusted by institutions": show the 480 / 125 placeholders with the illustrative note (FR-ST-5 changed by the human) and link the pill to About testimonials. Added spec Scope item, Verify 11, T18–T19 before starting.
- 2026-12-14 — T18 built. `statSet` keeps illustrative figures (`illustrative` product list, item flag, spoken "(illustrative figure)"); `illustrativeNote()` words the note like the prototype; `StatGroup` and `StatTiles` show it. `PUBLIC_STATISTICS`, `toInput`, `validateSlot` and the slot picker no longer drop illustrative figures; the "can't be published" hook is removed; field description updated. `TrustedBy` takes `link`; `PARTNERS_LINK` → `/about/#say-title` on `/` and `/institutions/`. Evidence:
  - `npx tsc --noEmit`: 0 errors. `npx stylelint` TrustedBy.css, StatGroup.css: pass.
  - `vitest` statistics + admin-ui: 27 tests pass (new: illustrative kept and listed, note wording; slot accepts illustrative).
  - Playwright + Chrome: pill "What our Partners Say →" with href `/about/#say-title` on `/` (1440, 375) and `/institutions/` (1440); `scrollWidth` = viewport. Screenshots: `/tmp/claude-1000/s/205432767653/scratchpad/t18-{home-1440,home-375,institutions-1440}.png`.
  - Figures 480 / 125 not yet visible: seed keeps them as drafts and slots empty → T19.
- Waiting: signed-in screens (Overview, Help, lists, publish/delete modals) need a test account for T10b, T11, T11b, T12.

