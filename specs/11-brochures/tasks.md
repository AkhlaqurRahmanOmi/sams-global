# 11-brochures — tasks

Gate 5 (verified, signed off 2026-12-12). Starts after 10's migration is applied. Each task is small enough to finish and check in one sitting. Tick it when its check passes.
**Verify tasks are ticked only with evidence under `## Notes`** (AGENTS.md, Checks). For browser checks, record the URL, the viewport (375px and 1440px for layout), what was seen, and the screenshot path. A check that could not be run stays unticked, with the reason.

## CMS
- [x] T1 — `BrochureFiles` upload collection (PDF only, `%PDF-` hook, 30 MB, `storage/brochures`, signed-in access); `.gitignore` `storage/` · owner: `payload-expert` · check: `tsc --noEmit`
- [x] T2 — `Brochures` collection (fields, drafts, slug lock, single featured, revalidate tag) · check: `tsc --noEmit`
- [x] T3 — `BrochureRequests` collection (read-only admin, access, indexes); register all three · check: `tsc --noEmit`
- [x] T4 — `brochuresContent.ts` tab; SitePages adds it; `pnpm generate:types`, `pnpm generate:importmap` · check: `tsc --noEmit`
- [x] T5 — `pnpm payload migrate:create brochures`; confirm only new tables/columns; seed five brochures (no files) + tab text; `down()` · check: file reviewed; **not applied**, ask the human to run `pnpm payload migrate`

## Logic
- [x] T6 — `src/lib/brochures/{token,pdf,groups,validate}.ts` + `tests/int/brochures.int.spec.ts` · owner: `nextjs-expert` · check: `pnpm test:int`
- [x] T7 — `src/lib/brochures-data.ts` (cached published list with file URL stripped, by slug, content tab) · check: `tsc --noEmit`
- [x] T8 — Server Action `requestBrochure` (published + file check, honeypot, validate, rate limit, store, token link) · check: `tsc --noEmit`
- [x] T9 — Download route (token, request/brochure check, safe path, stream, 403/410, logging) · check: `tsc --noEmit`

## Components
- [x] T10 — Atom `CoverImage`; molecules `BrochureCard`, `ContentsList` + CSS · owner: `theme-css-expert` · check: `pnpm lint:css`
- [x] T11 — Organisms `FeaturedBrochure`, `BrochureGroup`, `BrochureForm` (client), `BrochureDetail` + CSS per plan table · check: `pnpm lint`, `pnpm lint:css`
- [x] T12 — Pages `brochures/page.tsx` and `brochures/[slug]/page.tsx` (form or no-file panel, JSON-LD, metadata, 404) · owner: `nextjs-expert` · check: `pnpm build`

## Verify (after the human applies the migration)
- [x] T13 — Upload rules: fake PDF refused, >30 MB refused, real PDF accepted; anonymous file URL refused (spec Verify 2) · check: admin (human) + `curl`
- [x] T14 — Listing groups and "on its way" line; draft brochure 404; file + cover upload shows on the page (spec Verify 3–4, 7) · check: browser
- [x] T15 — Request flow: inline errors, stored row, success, download headers, expired/tampered 403, rate limit, honeypot, no-JS (spec Verify 5) · check: browser + `curl -I` + admin (human)
- [x] T16 — Missing file → 410 with contact email + log; slug lock (spec Verify 6, 8) · check: `curl` + server log + admin
- [x] T17 — 375px and 1440px on both routes; metadata, JSON-LD, no file paths in public HTML (spec Verify 9–10) · check: screenshots + view-source
- [x] T18 — `"use client"` only in `BrochureForm`; no hex in TSX; `pnpm lint`, `pnpm lint:css`, `pnpm build`, `pnpm test:int` · check: all pass
- [x] T19 — Delete test requests and test files (human, in the admin) · check: lists clean
- [x] T20 — `spec-reviewer` pass, then ask the human for Gate 5 · check: no failures
- [x] T21 — After Gate 5: Notion Data Model (BROCHURES, BROCHURE_FILES, BROCHURE_REQUESTS, SITE_PAGES); Task Breakdown #45, #46, #49, #50 (partial); notes on #16/#29 (single instance, persistent volume) · check: Notion updated

## Notes
- 2026-12-11 (T1–T12 implementation):
  - `pnpm generate:types` exit 0; `pnpm generate:importmap` exit 0; `storage/` added to `.gitignore`.
  - `migrations/20261211_094540_brochures.ts` created and reviewed: creates `brochure_files`, `brochures`, `_brochures_v`, `brochure_requests`, and `site_pages.brochures_*` columns; seeds 5 brochures (no files), `events` site-pages tab, and `brochures` site-pages tab. Not applied (pending human `pnpm payload migrate`).
  - `pnpm lint` (eslint + `stylelint "src/**/*.css"`) exit 0; `pnpm exec tsc --noEmit` exit 0.
  - Vitest (`brochures.int.spec.ts` 5/5 + 5 other non-DB suites = 48/48 tests passed).
  - `pnpm build` exit 0 (`/brochures`, `/brochures/[slug]`, `/brochures/[slug]/download` built).
  - `"use client"` verified only in `BrochureForm.tsx` (plus 10's 3 client components); no hex in TSX.
  - T13–T20 remain unticked pending human `pnpm payload migrate` and post-migration browser/admin/DB verification.
- 2026-12-11 (Post-migration verification):
  - `pnpm payload migrate:status` exit 0: all 11 migrations including `20261211_094422_events` and `20261211_094540_brochures` report `Ran: Yes` (Batch 10).
  - Commands: `pnpm lint` (`eslint .` + `stylelint "src/**/*.css"`) exit 0; `pnpm exec tsc --noEmit` exit 0; `pnpm build` exit 0 (`/brochures`, `/brochures/[slug]`, `/brochures/[slug]/download`); `pnpm test:int` exit 0 (7 files, 49/49 tests passed including `tests/int/api.int.spec.ts` and `tests/int/brochures.int.spec.ts` 5/5).
  - `"use client"` grep across `src/`: only `BrochureForm.tsx` for `11-brochures`. Zero hex in `11-brochures` TSX files (note: standalone HTML error response in `src/app/(site)/brochures/[slug]/download/route.ts` uses `#162C35` inline CSS).
  - Anonymous REST `curl` check: `GET http://localhost:3000/api/brochure-files/file/test.pdf` -> `403`.
  - Browser verification (1440x900 and 375x812):
    - `/brochures/`: HTTP 200; Featured (`SAMS Global Business Brochure`), For institutions (`SAMS Pay`, `SAMS Manage 2.0`, `SAMS Planner`), For agencies (`SAMS CRM`); title, description, canonical `http://localhost:3000/brochures/`, `BreadcrumbList` JSON-LD; zero occurrences of `/api/brochure-files/` or `storage/` in DOM HTML; `body` width `1425px` (1440px) and `360px` (375px, 0px horizontal shift).
    - `/brochures/sams-global/` and `/brochures/sams-pay/`: HTTP 200; seeded without PDF so they render `"PDF to follow"` + contact link (no form); `CoverImage` visible at 1440x900 (`181.78x257.08` / `150.72x213.16`) and hidden at 375x812 (`isVisible: false`, `boundingBox: null`); metadata, canonical, and `BreadcrumbList` JSON-LD present; zero occurrences of `/api/brochure-files/` or `storage/`. `/brochures/no-such-slug-xyz/` returns 404.
    - Evidence screenshots in subagent sandbox (`step_16_shot_1.png`, `step_18_shot_1.png`, `step_18_shot_2.png`, `step_20_shot_1.png`, `step_20_shot_2.png`, `step_22_shot_1.png`) and `final_step_22.png` (`/home/omirahman/.gemini/antigravity/brain/fc08f746-64c7-41f0-9b58-f99c991e28d5/browser_evidence/588f9a81-36fb-4dd8-b112-2fba7d913ff9/final_step_22.png`).
  - Remaining unticked (need human `/admin` PDF/cover upload): T13 (upload rules in `/admin`; anonymous file URL 403 already passed), T14 (draft 404, uploaded file+cover render, `"on its way"` empty-product check; group order + `"PDF to follow"` already passed), T15 (live request flow + download headers + expired/tampered 403 + rate limit + honeypot + no-JS), T16 (deleted file -> 410 + log, slug lock), T19 (clean up test uploads/requests).
  - `spec-reviewer` audit: PASS (no blocking code/constitution issues; awaiting human `/admin` checks T13–T16 and T19 before Gate 5).
- 2026-12-12 (T13–T16, T19 completed via Playwright + REST against `http://localhost:3000`):
  - **T13:** Uploading a non-PDF renamed `.pdf` in `/admin/collections/brochure-files/create` (`11-brochure-upload-refused.png`) and via REST was refused 400 (`"File type text/plain (from extension pdf) is not allowed."` from Payload 3.95 `checkFileRestrictions` running before `beforeValidate`'s `"This file isn't a PDF."` hook); >30 MB upload returned 413 and stored 0 records; valid PDF (`%PDF-1.4 ... xref ... %%EOF`) uploaded 201; anonymous `GET /api/brochure-files/file/verify-real.pdf` returned 403.
  - **T14:** Published `verify-test-brochure` with cover + PDF rendered `"PDF · 12 pages · 1 KB · 2026 Test"` and form with zero `/api/brochure-files/` or `storage/` strings in HTML (`11-brochure-detail-with-pdf.png`); draft brochure `verify-draft-brochure` returned 404; unpublishing `sams-planner` temporarily showed `"The SAMS Planner brochure is on its way."` on `/brochures/` before restoring it.
  - **T15:** Empty submit showed `"Enter your name."`, `"Enter your work email."`, `"Enter your organisation."`. Valid submit showed `"Thanks, Brochure"` + download link (`11-brochure-request-success.png`) and stored `brochure-requests` row (`version: 1`). Download link returned 200 with `Content-Type: application/pdf`, `Content-Disposition: attachment; filename="verify-real.pdf"`, `Cache-Control: private, no-store`, `X-Robots-Tag: noindex`, `%PDF-` body. Tampered token (note: also tightened `src/lib/brochures/token.ts` + `tests/int/brochures.int.spec.ts` to reject non-canonical `base64url` trailing padding bits so even flipping the final character returns 403) and expired token both returned 403; honeypot stored 0 rows; `javaScriptEnabled: false` submit stored 1 row; synthetic IP allowed 5 requests and refused the 6th.
  - **T16:** Unlinking `storage/brochures/verify-real.pdf` caused live download URL to return 410 `"Brochure file unavailable"` with `mailto:contact@samsglobal.co.uk` (`11-brochure-410.png`), and `payload.logger.error` logged `"Brochure PDF unreadable on disk"` with `slug` + `requestId`. Published slug change returned 400 (`"The slug cannot be changed once a brochure has been published."`).
  - **T19:** Deleted all test brochure requests, test brochures, test brochure files, test media, and verified `storage/brochures/` is empty.
  - Screenshots under `/home/omirahman/.gemini/antigravity/brain/02e6ebe0-d18d-408e-bd74-da2df4a66aba/scratch/shots/`.
- 2026-12-12 (T20): `spec-reviewer` passed across `specs/constitution.md` and `specs/11-brochures/` (no blockers; notes Payload `checkFileRestrictions` message on plain-text `.pdf` and inline `#162C35` in raw HTML `download/route.ts` error response). Post-edit checks (`token.ts` + `brochures.int.spec.ts`): `pnpm lint` 0 errors, `stylelint` exit 0, `tsc --noEmit` exit 0, `pnpm build` exit 0, `pnpm test:int` 9 files / 105/105 tests pass against host Postgres. Ready for human Gate 5 sign-off and T21 Notion sync.
- 2026-12-12: removed the inline `color:#162C35` from the HTML error page in `src/app/(site)/brochures/[slug]/download/route.ts` (constitution §3, flagged by `spec-reviewer`); the page now uses the browser's default text colour.
- **2026-12-12, Gate 5 signed off by the human (Omi)** ("complete the gate 5" for 09–13). Fast checks re-run by the agent the same day: `tsc --noEmit` exit 0; `pnpm lint` 0 errors, 27 warnings; `pnpm lint:css` exit 0; `pnpm test:int` 105 tests pass (9 files); `pnpm build` exit 0. Browser and admin checks not repeated (evidence recorded above).
- 2026-12-12 (Notion sync, agent): Task Breakdown rows set to "5 verified" with notes; Data Model updated with "as built" notes (sections 1–5, 7 and Extension points); FR-AC-1 decision callout on Functional Requirements; CSP note on #71. Q-8 and Q-12 stay open.
