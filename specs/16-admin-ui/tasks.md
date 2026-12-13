# 16-admin-ui — tasks

Gate 3 (written 2026-12-13, waiting for human approval). Each task is small enough to finish and check in one sitting. Tick it when its check passes.
**Verify tasks are ticked only with evidence under `## Notes`** (AGENTS.md, Checks). Browser checks record URL, viewport (375px and 1440px), theme (light/dark), what was seen and the screenshot path.

## Theme
- [ ] T1 — Admin tokens in `theme.css` (light + `[data-theme='dark']`), contrast table in Notes · owner: `theme-css-expert` · check: `pnpm lint:css`
- [ ] T2 — `src/styles/admin.css` mapping Payload variables + buttons, inputs, tables, pills, header bar; `custom.scss` imports; scoped Stylelint override · owner: `theme-css-expert` · check: `pnpm lint:css`
- [ ] T3 — `AdminFontProvider` (Poppins), Logo, Icon, `admin.meta` title/favicon; `pnpm generate:importmap` · check: `tsc --noEmit`

## Structure
- [ ] T4 — `src/lib/admin/nav.ts` (pure groups + permission filter) + tests · owner: `payload-expert` · check: `pnpm test:int`
- [ ] T5 — Custom `Nav` (server; Payload nav shell for mobile; current item; foot with user, View website, Log out) · owner: `payload-expert` · check: `tsc --noEmit`, `pnpm build`
- [ ] T6 — `src/lib/admin/overview.ts` (shortcuts, attention counts with user access, recent changes) + tests · owner: `payload-expert` · check: `pnpm test:int`
- [ ] T7 — Overview dashboard view (server, `DefaultTemplate`) + CSS · check: `pnpm build`
- [ ] T8 — Help: `guides.ts`, `search.ts` + tests; `/admin/help` root view (server, `?q=`, `?guide=`) + CSS · check: `pnpm test:int`, `pnpm build`
- [ ] T9 — `ScreenTip` + `tips.ts`; `Description` on every content collection and global · check: `tsc --noEmit`
- [ ] T10 — Labels, descriptions, `defaultColumns`, `defaultSort`, `listSearchableFields`, empty text per plan table · check: `tsc --noEmit`, `pnpm build`

## Upgrade guards
- [ ] T10a — Variable test `tests/int/admin-theme-vars.int.spec.ts`; class list + upgrade checklist comment in `admin.css` · check: `pnpm test:int`; once with a fake variable name to see it fail (then reverted)
- [ ] T10b — Reference screenshots `tests/admin-visual/` (5 screens × light/dark, 1440px, masked dynamic parts), script `pnpm test:admin-visual`, references committed · check: script passes; once with a one-token change to see it report a difference (then reverted)

## Verify
- [ ] T11 — Browser light + dark, 1440 + 375: login, Overview, Events list, Preview cards edit, Help (spec Verify 3, R2, R8) · check: screenshots + contrast notes
- [ ] T12 — Help without JavaScript: search, open guide, every screen link resolves (spec Verify 5) · check: Playwright, JS off
- [ ] T13 — Role check: Administrator, Content editor, Brochures-only user (spec Verify 4) · check: admin (human)
- [ ] T14 — `impeccable detect --json` over changed admin files; fast checks `tsc`, `pnpm lint`, `pnpm lint:css`, `pnpm test:int`, `pnpm build` (spec Verify 1, 6) · check: all pass
- [ ] T15 — `spec-reviewer` pass, then ask the human for Gate 5 · check: no failures
- [ ] T16 — Notion: create the Task Breakdown row, set Gate, notes `specs/16-admin-ui/` · check: Notion updated (needs Notion connected)

## Notes
- 2026-12-13 — Spec written after `/impeccable shape` (init wrote `PRODUCT.md`). Human answers: non-technical staff; Overview = shortcuts + needs attention + recent; Help screen + per-screen tips; full SAMS look with dark mode kept; option 2 only.
- 2026-12-13 — Human asked to add the upgrade guards (variable test, reference screenshots): R11–R13, plan steps 11–13, T10a–T10b.
- Notion not connected this session: the Task Breakdown row and gate notes wait for the next sync (T16).
