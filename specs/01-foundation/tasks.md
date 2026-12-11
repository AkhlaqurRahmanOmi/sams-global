# 01-foundation — tasks

Gate 5 (verified, signed off 2026-12-10). Each task is small enough to finish and check in one sitting. Tick it when its check passes.

## Done (during the gate 2 fix, 2026-12-10)
- [x] T1 — Postgres-only `docker-compose.yml` + `.env.example` · check: `docker compose config` shows `postgres`, no `mongo`
- [x] T2 — Payload config: `push:false`, `migrationDir`, `idType:'uuid'`, Users + Media only · check: `tsc --noEmit` passes
- [x] T3 — Remove template code, move Users/Media/access/lib, `(frontend)` → `(site)` · check: `/` returns 200
- [x] T4 — Generate the initial migration (human applied it 2026-12-10) · check: `migrations/20261210_061737_initial.ts` exists
- [x] T5 — Create `src/components/{atoms,molecules,organisms,templates}/` · check: `ls src/components`

## Done (Gate 4 execution, 2026-12-10)
- [x] T6 — Dependencies: remove the plan's list (Tailwind, shadcn, radix, lucide, geist, next-sitemap, unused Payload plugins, …); add `eslint-plugin-boundaries`, `stylelint`, `stylelint-config-standard`, `@csstools/postcss-global-data`, `postcss-custom-media` · check: `pnpm install` ok, `grep -i tailwind package.json` empty
- [x] T7 — Delete `next-sitemap.config.cjs` and the `postbuild` script · check: `grep -n postbuild package.json` empty
- [x] T8 — `postcss.config.js`: global-data (`src/styles/theme.css`) → custom-media · check: file has no Tailwind plugin
- [x] T9 — `src/styles/theme.css`: all tokens + `@custom-media --bp-sm/md/lg/xl`; `--deep-teal: #26495A /* Q-21 pending */` · owner: `theme-css-expert` · check: grep for each token group
- [x] T10 — `src/styles/fonts.ts` (Poppins 400–700, `--font-poppins`, swap) · check: `tsc --noEmit`
- [x] T11 — `reset.css`, `base.css`, `utilities.css`, `index.css` (import order) · check: files exist, `index.css` imports all four
- [x] T12 — Site layout imports `src/styles/index.css` + font class on `<html>`; placeholder page uses tokens · check: `/` renders in Poppins with theme colours
- [x] T13 — ESLint boundaries in `eslint.config.mjs` (plan step 7) · check: `pnpm lint` passes; a temp atom importing a molecule fails
- [x] T14 — `.stylelintrc.json` (plan step 8) + `lint:css` script; `pnpm lint` runs both · check: `pnpm lint:css` passes; a temp hex in a component CSS fails, same hex in `theme.css` passes
- [x] T15 — `tests/e2e/admin.e2e.spec.ts`: use `users` instead of `pages` · check: `grep -n pages tests` empty
- [x] T16 — Run the spec's Verify list (incl. `pnpm build`), then `spec-reviewer` · check: all Verify items ticked

## Decisions (resolved 2026-12-10)
- Canvas folder (`SAMS-canvas-build-1796807497-796e/`): added to `.gitignore`.
- `Q-21` (`--deep-teal`): confirmed `#26495A` from the reference design folder (`theme.css` & `project/page-builder.js`); sync to Notion Open Questions.
- Gate 5 signed off by human 2026-12-10.
