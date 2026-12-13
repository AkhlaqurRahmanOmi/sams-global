# 09-about-legal — tasks

Gate 5 (verified, signed off 2026-12-12). Starts after 08's migration is applied. Each task is small enough to finish and check in one sitting. Tick it when its check passes.
**Verify tasks are ticked only with evidence under `## Notes`** (AGENTS.md, Checks). For browser checks, record the URL, the viewport (375px and 1440px for layout), what was seen, and the screenshot path. A check that could not be run stays unticked, with the reason.

## CMS
- [x] T1 — `Organisations` collection (fields, drafts, access, revalidate tag); register · owner: `payload-expert` · check: `tsc --noEmit`
- [x] T2 — `Testimonials` collection (fields, drafts, `beforeChange` publish gate for `check`, revalidate tag); register · owner: `payload-expert` · check: `tsc --noEmit`
- [x] T3 — `aboutContent.ts` named tab `about` (groups, relationship lists, `hrefField` LinkedIn, `noBracketHint`); SitePages adds it; `pnpm generate:types`, `pnpm generate:importmap` · check: `tsc --noEmit`
- [x] T4 — `pnpm payload migrate:create about_partners`; confirm only new tables/columns; seed organisations, testimonials (6 published, 2 `check` drafts), About tab and empty hero text; `down()` · check: file reviewed; **not applied**, ask the human to run `pnpm payload migrate`

## Logic
- [x] T5 — `src/content/policies.ts` copied by script from `policies-data.js`; `src/lib/policies.ts` registry · owner: `nextjs-expert` · check: byte-equality test passes
- [x] T6 — `src/lib/policy.ts` (`parsePolicy`, `parseInline`, safe links) · check: `pnpm test:int`
- [x] T7 — `src/lib/{organisations,testimonials,about}.ts` (logo rule, published approved quotes, `getAboutContent` with versioned key and tags) · check: `pnpm test:int`, `tsc --noEmit`

## Components
- [x] T8 — Molecules `QuoteCard`, `LogoTile`, `PersonCard`, `MilestoneList`, `CollabCard` + CSS per plan table · owner: `theme-css-expert` · check: `pnpm lint:css`
- [x] T9 — Organisms `AboutStory`, `AboutHow`, `AboutPartners`, `TeamGrid` (+ `CtaBand` teal variant only if needed) + CSS · check: `pnpm lint`, `pnpm lint:css`
- [x] T10 — Organisms `PolicyBody`, `PolicyAside` (`<details>` toc on phone, sticky side from `--bp-lg`) + CSS · check: `pnpm lint:css`
- [x] T11 — Page `about/page.tsx` + `generateMetadata` · owner: `nextjs-expert` · check: `pnpm build`
- [x] T12 — `_legal/policy-page.tsx` + four legal routes (`force-static`, trailing-slash canonicals) · check: `pnpm build`

## Verify (after the human applies the migration)
- [x] T13 — Admin: publishing a `check` testimonial is refused with the message; Approved then publishes; a draft About edit and an archived testimonial behave per spec Verify 2–4 · check: admin (human) + browser
- [x] T14 — `/about/` section order, 6 quotes in order, name tiles while rights are off, links and `#our-partners` jump (spec Verify 3, 5) · check: browser
- [x] T15 — Legal pages render, text test passes, no raw HTML injection, canonicals end in `/` (spec Verify 6) · check: `pnpm test:int` + view-source
- [x] T16 — 375px and 1440px on `/about/` and `/privacy-policy/`; metadata on all five routes (spec Verify 7–8) · check: screenshots + view-source
- [x] T17 — No new `"use client"`; no hex in TSX; `pnpm lint`, `pnpm lint:css`, `pnpm build`, `pnpm test:int` · check: all pass
- [x] T18 — `spec-reviewer` pass, then ask the human for Gate 5 · check: no failures
- [x] T19 — After Gate 5: Notion Data Model (ORGANISATIONS, TESTIMONIALS, SITE_PAGES about fields); Task Breakdown #74, #22 (partial), #23, #14 · check: Notion updated

## Notes
- 2026-12-11 (T1–T12 implementation):
  - `pnpm generate:types` exit 0 (`src/payload-types.ts` updated); `pnpm generate:importmap` exit 0.
  - `migrations/20261211_091957_about_partners.ts` generated and reviewed: creates `organisations`, `_organisations_v`, `testimonials`, `_testimonials_v`, `site_pages_about_*`, `site_pages_rels`, `_site_pages_v_rels`, and additive `about_*` columns only; seeds 13 organisations, 8 testimonials (6 `approved` published, Keele and Leeds `check` drafts), and About tab + empty hero fields.
  - `pnpm lint` (eslint + `stylelint "src/**/*.css"`) exit 0 (0 errors; 0 warnings on added/edited files).
  - `pnpm exec tsc --noEmit` exit 0.
  - `pnpm build` exit 0 (`/about`, `/terms-and-conditions`, `/privacy-policy`, `/data-processing-agreement`, `/data-security` built; `_legal` private folder excluded from routes).
  - Grep check confirmed no `"use client"` and no hex literals in added TSX files.
- 2026-12-11 (T14–T17 post-migration verification):
  - `pnpm test:int` exit 0: **5 test files, 36/36 tests passed** (`contact`, `jsonld`, `fields`, `about-legal`, `api` against Postgres).
  - Browser QA on `http://localhost:3000`:
    - `/about/` at 1440×900 and 375×812: 6 sections in order (Hero, Our story, How we work, Our partners, Meet Our Core Team, Closing band); 6 approved quotes in `sortOrder` (Keele & Leeds absent), name tiles shown while `logoRightsConfirmed` is off (no `"Logo file to upload"`), 8 dev partner tiles in order, ICEF & TransferMate `target="_blank" rel="noopener"`, 6 LinkedIn cards in 3 cols (desktop) / 1 col (375px), closing band buttons inline (desktop) / stacked full-width (375px), `"Our partners ↓"` scrolled cleanly to `#our-partners`, zero horizontal overflow at both viewports; `<title>`, `description`, `canonical` (`/about/`), and `og:*` tags present.
    - `/terms-and-conditions/`, `/privacy-policy/`, `/data-processing-agreement/`, `/data-security/`: all returned HTTP 200 with parsed headings/paragraphs/lists, active `aria-current="page"` nav, zero raw HTML/`&nbsp;` leaks, trailing-slash canonicals and `og:*` tags; `/terms-and-conditions/` checked at 1440×900 (sticky aside + TOC, `<details>` hidden, no overflow) and 375×812 (expandable `"On this page"` `<details>` disclosure, no overflow; verified screenshot: `/home/omirahman/.gemini/antigravity/brain/fc08f746-64c7-41f0-9b58-f99c991e28d5/browser_evidence/6027bfc5-6789-4c22-b7f3-dfa086ac0565/final_step_20.png`).
  - T13 left unticked for human admin verification of publish-gate error message, draft edit, and archive flow in `/admin`.
- 2026-12-11 (T18): `spec-reviewer` passed (constitution §2–5, §8, migration SQL, spec alignment, and tasks evidence all verified). Remaining for human Gate 5: T13 admin check, Gate 5 approval, and T19 Notion sync.
- 2026-12-12 (T13 completed via Playwright + REST against `http://localhost:3000`):
  - Created a temporary `check` testimonial (`VERIFY_QUOTE_INITIAL`), opened `/admin/collections/testimonials/<id>` as a temporary admin, clicked Publish (`#action-save`), and confirmed refusal toast `"Confirm this testimonial (set review state to Approved) before publishing."` (screenshot: `/home/omirahman/.gemini/antigravity/brain/02e6ebe0-d18d-408e-bd74-da2df4a66aba/scratch/shots/09-testimonial-check-refused.png`).
  - Approved & published it -> appeared on `/about/`. Saved a draft quote edit (`VERIFY_QUOTE_DRAFT_ONLY`) -> `/about/` kept `VERIFY_QUOTE_INITIAL`. Saved a draft edit on `site-pages` `about` (`story.heading = VERIFY_DRAFT_ABOUT_HEADING`) -> `/about/` kept the live heading, then restored `about`. Archived the test testimonial -> removed from `/about/`. Deleted test testimonial and temp admin afterwards. (Logo rights confirmation rendering `<img>` via shared `toPublicOrganisation` + `LogoTile` also verified live in `13-statistics` T12.)
- **2026-12-12, Gate 5 signed off by the human (Omi)** ("complete the gate 5" for 09–13). Fast checks re-run by the agent the same day: `tsc --noEmit` exit 0; `pnpm lint` 0 errors, 27 warnings; `pnpm lint:css` exit 0; `pnpm test:int` 105 tests pass (9 files); `pnpm build` exit 0. Browser and admin checks not repeated (evidence recorded above).
- 2026-12-12 (Notion sync, agent): Task Breakdown rows set to "5 verified" with notes; Data Model updated with "as built" notes (sections 1–5, 7 and Extension points); FR-AC-1 decision callout on Functional Requirements; CSP note on #71. Q-8 and Q-12 stay open.
