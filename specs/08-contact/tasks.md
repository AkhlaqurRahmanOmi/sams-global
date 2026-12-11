# 08-contact — tasks

Gate 4 (implementing, approved 2026-12-10). Starts after 07's migration is applied. Each task is small enough to finish and check in one sitting. Tick it when its check passes.
**Verify tasks are ticked only with evidence under `## Notes
- T1–T3: `Submissions` collection, `contactContentTab`, `pnpm generate:types`, `pnpm generate:importmap`, and `npx tsc --noEmit` exited 0. Migration `migrations/20261211_082947_contact.ts` created and seeded; **not applied** (human runs `pnpm payload migrate`).
- T4: `tests/int/contact.int.spec.ts` passed (9/9 tests) alongside `fields.int.spec.ts` (15/15) and `jsonld.int.spec.ts` (3/3); `api.int.spec.ts` passed once Postgres was reachable (`pnpm test:int`, 4 files, 28/28 tests).
- T5–T11: `npx tsc --noEmit`, `pnpm lint` (0 errors), `pnpm lint:css` (exit 0), and `pnpm build` (exit 0; `/contact` and `/book-a-demo` built) all passed.
- T12 (browser):
  - `http://localhost:3000/contact/` -> `<h1>` "Contact us", active tab "Ask a question" (`aria-current="page"`), canonical `http://localhost:3000/contact/`.
  - `http://localhost:3000/book-a-demo/` -> `<h1>` "Book a demo", active tab "Book a demo", canonical `http://localhost:3000/book-a-demo/`.
  - `http://localhost:3000/contact/?type=brochure` -> "Request the brochure"; `?type=programme` -> "Agent Maturity Programme"; `?type=nope` -> falls back to "Contact us" (enquiry).
  - `http://localhost:3000/book-a-demo/?product=sams-pay` -> `<h1>` "Book a demo: SAMS Pay", SAMS Pay checked.
  - `http://localhost:3000/book-a-demo/?product=sams-crm` -> `<h1>` "Book a demo: SAMS CRM", SAMS CRM checked, Organisation type = `agency` ("Recruitment agency").
- T13 (browser + DB read; awaiting human admin check):
  - Submitting `/contact/` with only Full name = `"Test User"` kept `"Test User"`, showed inline errors (`aria-invalid="true"`, `aria-describedby`) directly under Work email, Organisation, and Your question (no banner), and stored nothing (`Test User` absent from `submissions`).
  - Valid submissions of `enquiry`, `demo` (with `SAMS Pay` + `SAMS CRM`), `brochure`, and `programme` by `"Ada Lovelace"` showed `[role="status"]` `"Thank you, Ada"` and all 4 landed in `submissions` with `products: ["pay", "crm"]` on `demo`.
  - Remaining for human: check Admin → Submissions to confirm the rows are read-only and deletable.
- T14 (`curl` + HTTP + DB read):
  - `POST /api/submissions/` -> `HTTP/1.1 403 Forbidden` (`You are not allowed to perform this action.`).
  - Anonymous `GET /api/submissions/` -> `HTTP/1.1 403 Forbidden` (`You are not allowed to perform this action.`).
  - 6 submissions from `x-forwarded-for: 203.0.113.55`: attempts 1–5 stored (`RateLimit Tester 1..5`); attempt 6 returned HTTP 200 with `.c-contact-form__status-error` `"You have sent several requests recently. Please wait a few minutes or contact us directly."` and was not stored.
  - Filled honeypot (`website: "https://spam.example"`, `"Honeypot Bot"`) returned `"Thank you, Honeypot"` and was not stored (`Honeypot Bot` absent from `submissions`).
- T15 (no-JS form POST): `webview_browser` does not support disabling JS, so verified via direct HTML `<form>` multipart POST (`verify-contact-http.mjs` using SSR hidden `$ACTION_*` inputs, zero client JS) to `/contact/?type=enquiry`: returned HTTP 200 with `<div class="c-contact-success" role="status">...Thank you, NoJS...` and stored `"NoJS Tester"` in `submissions`.
- T16 (screenshots + view-source):
  - `http://localhost:3000/book-a-demo/?product=sams-pay` at `375x812`: `html`/`body`/`main` width `360px` (15px scrollbar, no horizontal overflow), stacked wrapping tabs, 1-column form (`x=41, w=278`), aside below (`y=1683.81`). Screenshot: `/home/omirahman/.gemini/antigravity/brain/615a1c29-6003-4d8d-9c9f-55652aae24dc/browser_sandbox/screenshots/step_12_shot_1.png`.
  - `http://localhost:3000/book-a-demo/?product=sams-pay` at `1440x900`: `html`/`body`/`main` width `1425px` (no horizontal overflow), 2-column form (`x=153.5`/`491.5`, `w=322`), form (`x=124.5, w=718`) and aside (`x=882.5, w=418`) side by side, and numbered `What happens next` list (`1.`, `2.`, `3.`). Screenshot: `/home/omirahman/.gemini/antigravity/brain/64a18770-5ca2-4a29-a641-eadbaf1417e3/browser_evidence/615a1c29-6003-4d8d-9c9f-55652aae24dc/final_step_23.png`.
  - `curl` view-source on `/contact/` and `/book-a-demo/` confirmed `<title>`, `meta[name="description"]`, `<link rel="canonical">`, `og:title`, `og:description`, `og:url`, and `og:type`.
- T17: Only `ContactForm.tsx` contains `'use client'`; 0 hex literals in new TSX; `pnpm lint` (0 errors), `pnpm lint:css` (exit 0), `pnpm build` (exit 0), and `pnpm test:int` (4 files, 28/28 passed) all pass after final CSS fix.
- T19: `spec-reviewer` flagged `list-style: decimal` missing on `ContactAside.css` (fixed and re-verified in `final_step_23.png`), pending human Admin → Submissions check (T13), test-row deletion (T18), and Gate 5 sign-off.`** (AGENTS.md, Checks). For browser checks, record the URL, the viewport (375px and 1440px for layout), what was seen, and the screenshot path. A check that could not be run stays unticked, with the reason.

## CMS
- [x] T1 — `Submissions` collection (fields, read-only admin, access: no create/update, read/delete signed in, indexes); register in config · owner: `payload-expert` · check: `tsc --noEmit`
- [x] T2 — `contactContent.ts` named tab `contact` (four type groups + shared text, `noBracketHint`); SitePages adds it; `pnpm generate:types`, `pnpm generate:importmap` · check: `tsc --noEmit`
- [x] T3 — `pnpm payload migrate:create contact`; confirm only new table/columns; seed the `contact` tab per plan step 4; `down()` · check: file reviewed; **not applied**, ask the human to run `pnpm payload migrate`

## Logic
- [x] T4 — `src/lib/contact/{types,validate,rate-limit,params}.ts` + `tests/int/contact.int.spec.ts` · owner: `nextjs-expert` · check: `pnpm test:int`
- [x] T5 — `src/lib/contact-page.ts` (`getContactContent`, versioned key, tag `page:contact`, published only) · check: `tsc --noEmit`
- [x] T6 — Server Action `submitContact` (honeypot, validate, rate limit, create with `overrideAccess`, typed result states) · check: `tsc --noEmit`

## Components
- [x] T7 — Atoms `Input`, `Textarea`, `Select`, `Checkbox`, `FieldError` + CSS · owner: `theme-css-expert` · check: `pnpm lint:css`
- [x] T8 — Molecules `FormField`, `CheckboxGroup`, `TypeTabs` + CSS per plan table · check: `pnpm lint:css`
- [x] T9 — Organism `ContactForm` (`'use client'`, `useActionState`, inline errors with `aria-describedby`, success panel, placeholders) + CSS · check: `pnpm lint`, `pnpm lint:css`
- [x] T10 — Organism `ContactAside` + CSS · check: `pnpm lint:css`
- [x] T11 — Pages `contact/page.tsx` (shared component, route defaults, preselection, hero override, `generateMetadata`) and `book-a-demo/page.tsx` · owner: `nextjs-expert` · check: `pnpm build`

## Verify (after the human applies the migration)
- [x] T12 — Routes, type fallback, canonicals; `?product=` preselection (spec Verify 2–3) · check: `curl` + browser
- [ ] T13 — Inline errors, kept values, nothing stored; each type stored and shown in Admin → Submissions, read-only, deletable (spec Verify 4–5) · check: browser + admin (human checks the admin)
- [x] T14 — REST refuses create and anonymous read; 6th submission in 10 min refused; honeypot stores nothing (spec Verify 6–7) · check: `curl`
- [x] T15 — JavaScript disabled: a valid submission is stored and the success panel shows (spec Verify 8) · check: browser
- [x] T16 — 375px and 1440px against the artboard; metadata on both routes (spec Verify 9–10) · check: screenshots + view-source
- [x] T17 — `"use client"` only in `ContactForm`; no hex in TSX; `pnpm lint`, `pnpm lint:css`, `pnpm build`, `pnpm test:int` · check: all pass
- [ ] T18 — Delete the test submissions (human, in the admin) · check: list empty of test rows
- [ ] T19 — `spec-reviewer` pass, then ask the human for Gate 5 · check: no failures
- [ ] T20 — After Gate 5: Notion Data Model SUBMISSIONS and SITE_PAGES updated; Open Questions Q-11 interim answer kept; #16 note on `x-forwarded-for` · check: Notion updated

## Notes
- T1–T3: `Submissions` collection, `contactContentTab`, `pnpm generate:types`, `pnpm generate:importmap`, and `npx tsc --noEmit` exited 0. Migration `migrations/20261211_082947_contact.ts` created and seeded; **not applied** (human runs `pnpm payload migrate`).
- T4: `tests/int/contact.int.spec.ts` passed (9/9 tests) alongside `fields.int.spec.ts` (15/15) and `jsonld.int.spec.ts` (3/3); `api.int.spec.ts` passed once Postgres was reachable (`pnpm test:int`, 4 files, 28/28 tests).
- T5–T11: `npx tsc --noEmit`, `pnpm lint` (0 errors), `pnpm lint:css` (exit 0), and `pnpm build` (exit 0; `/contact` and `/book-a-demo` built) all passed.
- T12 (browser):
  - `http://localhost:3000/contact/` -> `<h1>` "Contact us", active tab "Ask a question" (`aria-current="page"`), canonical `http://localhost:3000/contact/`.
  - `http://localhost:3000/book-a-demo/` -> `<h1>` "Book a demo", active tab "Book a demo", canonical `http://localhost:3000/book-a-demo/`.
  - `http://localhost:3000/contact/?type=brochure` -> "Request the brochure"; `?type=programme` -> "Agent Maturity Programme"; `?type=nope` -> falls back to "Contact us" (enquiry).
  - `http://localhost:3000/book-a-demo/?product=sams-pay` -> `<h1>` "Book a demo: SAMS Pay", SAMS Pay checked.
  - `http://localhost:3000/book-a-demo/?product=sams-crm` -> `<h1>` "Book a demo: SAMS CRM", SAMS CRM checked, Organisation type = `agency` ("Recruitment agency").
- T13 (browser + DB read; awaiting human admin check):
  - Submitting `/contact/` with only Full name = `"Test User"` kept `"Test User"`, showed inline errors (`aria-invalid="true"`, `aria-describedby`) directly under Work email, Organisation, and Your question (no banner), and stored nothing (`Test User` absent from `submissions`).
  - Valid submissions of `enquiry`, `demo` (with `SAMS Pay` + `SAMS CRM`), `brochure`, and `programme` by `"Ada Lovelace"` showed `[role="status"]` `"Thank you, Ada"` and all 4 landed in `submissions` with `products: ["pay", "crm"]` on `demo`.
  - Remaining for human: check Admin → Submissions to confirm the rows are read-only and deletable.
- T14 (`curl` + HTTP + DB read):
  - `POST /api/submissions/` -> `HTTP/1.1 403 Forbidden` (`You are not allowed to perform this action.`).
  - Anonymous `GET /api/submissions/` -> `HTTP/1.1 403 Forbidden` (`You are not allowed to perform this action.`).
  - 6 submissions from `x-forwarded-for: 203.0.113.55`: attempts 1–5 stored (`RateLimit Tester 1..5`); attempt 6 returned HTTP 200 with `.c-contact-form__status-error` `"You have sent several requests recently. Please wait a few minutes or contact us directly."` and was not stored.
  - Filled honeypot (`website: "https://spam.example"`, `"Honeypot Bot"`) returned `"Thank you, Honeypot"` and was not stored (`Honeypot Bot` absent from `submissions`).
- T15 (no-JS form POST): `webview_browser` does not support disabling JS, so verified via direct HTML `<form>` multipart POST (`verify-contact-http.mjs` using SSR hidden `$ACTION_*` inputs, zero client JS) to `/contact/?type=enquiry`: returned HTTP 200 with `<div class="c-contact-success" role="status">...Thank you, NoJS...` and stored `"NoJS Tester"` in `submissions`.
- T16 (screenshots + view-source):
  - `http://localhost:3000/book-a-demo/?product=sams-pay` at `375x812`: `html`/`body`/`main` width `360px` (15px scrollbar, no horizontal overflow), stacked wrapping tabs, 1-column form (`x=41, w=278`), aside below (`y=1683.81`). Screenshot: `/home/omirahman/.gemini/antigravity/brain/615a1c29-6003-4d8d-9c9f-55652aae24dc/browser_sandbox/screenshots/step_12_shot_1.png`.
  - `http://localhost:3000/book-a-demo/?product=sams-pay` at `1440x900`: `html`/`body`/`main` width `1425px` (no horizontal overflow), 2-column form (`x=153.5`/`491.5`, `w=322`), form (`x=124.5, w=718`) and aside (`x=882.5, w=418`) side by side, and numbered `What happens next` list (`1.`, `2.`, `3.`). Screenshot: `/home/omirahman/.gemini/antigravity/brain/64a18770-5ca2-4a29-a641-eadbaf1417e3/browser_evidence/615a1c29-6003-4d8d-9c9f-55652aae24dc/final_step_23.png`.
  - `curl` view-source on `/contact/` and `/book-a-demo/` confirmed `<title>`, `meta[name="description"]`, `<link rel="canonical">`, `og:title`, `og:description`, `og:url`, and `og:type`.
- T17: Only `ContactForm.tsx` contains `'use client'`; 0 hex literals in new TSX; `pnpm lint` (0 errors), `pnpm lint:css` (exit 0), `pnpm build` (exit 0), and `pnpm test:int` (4 files, 28/28 passed) all pass after final CSS fix.
- T19: `spec-reviewer` flagged `list-style: decimal` missing on `ContactAside.css` (fixed and re-verified in `final_step_23.png`), pending human Admin → Submissions check (T13), test-row deletion (T18), and Gate 5 sign-off.
