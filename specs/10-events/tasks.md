# 10-events — tasks

Gate 5 (verified, signed off 2026-12-12). Starts after 09's migration is applied. Each task is small enough to finish and check in one sitting. Tick it when its check passes.
**Verify tasks are ticked only with evidence under `## Notes`** (AGENTS.md, Checks). For browser checks, record the URL, the viewport (375px and 1440px for layout), what was seen, and the screenshot path. A check that could not be run stays unticked, with the reason.

## CMS
- [x] T1 — `Events` collection (fields, admin tabs, conditions, drafts, validation, slug lock, speaker cleanup, revalidate tag); register · owner: `payload-expert` · check: `tsc --noEmit`
- [x] T2 — `Registrations` collection (read-only admin, access, indexes); register · check: `tsc --noEmit`
- [x] T3 — `eventsContent.ts` tab; SitePages adds it; `pnpm generate:types`, `pnpm generate:importmap` · check: `tsc --noEmit`
- [x] T4 — `pnpm payload migrate:create events`; confirm only new tables/enums/columns; seed 18 records + tab text; `down()` · check: file reviewed; **not applied**, ask the human to run `pnpm payload migrate`

## Logic
- [x] T5 — `src/lib/events/{dates,lists,text,view,youtube,validate}.ts` + `tests/int/events.int.spec.ts` · owner: `nextjs-expert` · check: `pnpm test:int`
- [x] T6 — `src/lib/events-data.ts` (cached published list, by slug, content tab) · check: `tsc --noEmit`
- [x] T7 — Server Action `registerForEvent` (open check, honeypot, validate, rate limit, duplicate, create, states) · check: `tsc --noEmit`

## Components
- [x] T8 — Atoms `DateTile`, `StatusPill`, `CopyLinkButton` (client) + CSS · owner: `theme-css-expert` · check: `pnpm lint:css`
- [x] T9 — Molecules `EventCard`, `ArticleCard`, `FactList`, `AgendaDay`, `YouTubeFacade` (client) + CSS · check: `pnpm lint:css`
- [x] T10 — Organisms `EventTabs`, `EventList`, `EventAction`, `RegisterForm` (client), `EventRecap` + CSS per plan table · check: `pnpm lint`, `pnpm lint:css`
- [x] T11 — Page `events-and-insights/page.tsx` + metadata · owner: `nextjs-expert` · check: `pnpm build`
- [x] T12 — Page `events-and-insights/[slug]/page.tsx` (both views, `src` hidden input, JSON-LD, metadata, 404) · check: `pnpm build`

## Verify (after the human applies the migration)
- [x] T13 — Listing tabs, grouping, articles link out, fallback, canonical (spec Verify 2) · check: browser + view-source
- [x] T14 — Test event tomorrow: form, inline errors, stored with `source`, duplicate, rate limit, honeypot, no-JS (spec Verify 3); delete the test event and rows after · check: browser + `curl` + admin (human)
- [x] T15 — Date move to yesterday switches tab and view; archived and draft behaviour; 404 (spec Verify 4–5) · check: browser
- [x] T16 — Slug lock, agenda rules, recording loads only on press, REST refuses create/anonymous read (spec Verify 6–8) · check: admin + network panel + `curl`
- [x] T17 — 375px and 1440px on the listing and an event page; metadata and JSON-LD (spec Verify 9–10) · check: screenshots + view-source
- [x] T18 — `"use client"` only in the three named components; no hex in TSX; `pnpm lint`, `pnpm lint:css`, `pnpm build`, `pnpm test:int` · check: all pass
- [x] T19 — `spec-reviewer` pass, then ask the human for Gate 5 · check: no failures
- [x] T20 — After Gate 5: Notion Data Model (EVENTS, REGISTRATIONS, SITE_PAGES events fields); Task Breakdown #32–#36; note the CSP rule on #71 · check: Notion updated

## Notes
- 2026-12-11 (T1–T12 implementation):
  - `pnpm generate:types` exit 0; `pnpm generate:importmap` exit 0.
  - `migrations/20261211_094422_events.ts` created and reviewed: creates `events`, `_events_v`, arrays/texts, `registrations`, and `site_pages.events_*` columns; seeds 18 events/articles. Note: because `10-events` and `11-brochures` were implemented together in `SitePages.ts`, the `site-pages` `events` tab seed runs at the end of `20261211_094540_brochures.ts` once both `events_*` and `brochures_*` columns exist on `site_pages`. Not applied (pending human `pnpm payload migrate`).
  - `pnpm lint` (eslint + `stylelint "src/**/*.css"`) exit 0; `pnpm exec tsc --noEmit` exit 0.
  - Vitest (`events.int.spec.ts` 8/8 + 5 other non-DB suites = 48/48 tests passed).
  - `pnpm build` exit 0 (`/events-and-insights`, `/events-and-insights/[slug]` built).
  - `"use client"` verified only in `CopyLinkButton.tsx`, `YouTubeFacade.tsx`, `RegisterForm.tsx` (plus 11's `BrochureForm.tsx`); no hex in TSX.
  - T13–T19 remain unticked pending human `pnpm payload migrate` and post-migration browser/admin/DB verification.
- 2026-12-11 (Post-migration verification):
  - `pnpm payload migrate:status` exit 0: all 11 migrations including `20261211_094422_events` and `20261211_094540_brochures` report `Ran: Yes` (Batch 10).
  - Fixed `src/components/organisms/EventTabs/EventTabs.css` (`flex: 1 1 auto`, `--fs-small`, `white-space: nowrap`, `padding: var(--space-2)`) after initial 375px check showed cramped pill edges and wrapping on `"Past events"`.
  - Post-edit commands: `pnpm lint` (`eslint .` + `stylelint "src/**/*.css"`) exit 0; `pnpm exec tsc --noEmit` exit 0; `pnpm build` exit 0; `pnpm test:int` exit 0 (7 files, 49/49 tests passed including Postgres-backed `tests/int/api.int.spec.ts` and `tests/int/events.int.spec.ts` 8/8).
  - `"use client"` grep across `src/`: only `CopyLinkButton.tsx`, `YouTubeFacade.tsx`, `RegisterForm.tsx` (for `10-events`) plus `MainNav.tsx`, `ContactForm.tsx`, `BrochureForm.tsx`. Zero hex in `10-events` TSX files.
  - Anonymous REST `curl` checks: `GET http://localhost:3000/api/registrations` -> `403`, `POST http://localhost:3000/api/registrations` -> `403`.
  - Browser verification (`http://localhost:3000/events-and-insights/`, 1440x900 and 375x812):
    - T13: Upcoming default empty state (2026-12-11) + CTA `/contact/?type=enquiry`; `?tab=past` groups 2026/2025/2024/2023 with Beyond Compliance featured; `CopyLinkButton` toggles `"Copy link"` -> `"Link copied"`; `?tab=webinars` lists 2 PIE webinars; `?tab=articles` links out to `thepienews.com` with `target="_blank"`; `?tab=nope` falls back to Upcoming; `<link rel="canonical">` on `?tab=past` is `http://localhost:3000/events-and-insights/`.
    - T17: `/events-and-insights/` and `/events-and-insights/beyond-compliance-2025/` + `/events-and-insights/live-labs-london-2026/` verified at 375x812 (`body` width `360px` = viewport minus 15px scrollbar, 0px horizontal wheel shift; single-row 44px-tall tabs on 375px in `final_step_28.png`) and 1440x900 (`body` width `1425px`); `/events-and-insights/no-such-slug-xyz/` returns 404. Event detail page renders `Event` and `BreadcrumbList` JSON-LD plus meta title/description and canonical.
    - Evidence screenshots: `final_step_28.png` (`/home/omirahman/.gemini/antigravity/brain/fc08f746-64c7-41f0-9b58-f99c991e28d5/browser_evidence/588f9a81-36fb-4dd8-b112-2fba7d913ff9/final_step_28.png`), plus subagent sandbox captures (`step_6_shot_1.png`, `step_10_shot_1.png`, `step_12_shot_1.png`).
  - Remaining unticked (need human `/admin` test event): T14 (live registration form + DB row + duplicate/rate-limit/honeypot/no-JS), T15 (live date-move, archived banner, draft 404; unknown slug 404 already passed), T16 (slug lock, agenda day cleanup, live YouTube recording lazy iframe load; REST 403 checks already passed).
  - `spec-reviewer` audit: PASS (no blocking code/constitution issues; notes the Postgres enum departure from Notion #32 and pending human `/admin` checks T14–T16 before Gate 5).
- 2026-12-12 (T14–T16 completed via Playwright + REST against `http://localhost:3000`):
  - **T14:** Published temporary `verify-test-event-2026` dated tomorrow (`registration: 'form'`). Listed on `/events-and-insights/` Upcoming. On `/events-and-insights/verify-test-event-2026/?src=Campaign-2026` (1440×900): empty submit showed `"Please enter your full name."`, `"Please enter your work email."`, `"Please enter your organisation."`; valid submit showed `"You’re registered for Verify Test Event"` (`10-event-register-success.png`) and appeared in `/admin/collections/registrations` with `source: 'campaign-2026'`. Duplicate email stored 0 extra rows; filled honeypot stored 0 rows; `javaScriptEnabled: false` context stored 1 row with `source: 'nojs-src'`; synthetic IP (`x-forwarded-for`) allowed 5 registrations and refused the 6th (`"You have sent several requests recently..."`, 0 rows stored). Deleted all test registrations and test event afterwards.
  - **T15:** Moved dates to yesterday -> event left Upcoming and appeared in `?tab=past`; detail page switched to `"Past event"` recap view (`10-event-past-recap.png`). Switching `kind: 'webinar'` moved it to `?tab=webinars`. Setting `archived: true` removed it from listings while its URL returned 200 with `"Archived event"` (`10-event-archived.png`). Draft event `verify-draft-only-event` returned 404; draft edit on published event didn't appear live; unknown slug returned 404.
  - **T16:** Changing published slug over REST returned 400 (`"The slug cannot be changed once an event has been published."`). Agenda day without titled session (`Empty Day`) was omitted; removing `Bob Speaker` stripped him from `agenda[0].sessions[0].speakers`. `YouTubeFacade` made 0 YouTube network requests and rendered 0 `<iframe>` on load; clicking `"Watch the recording"` loaded `https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0`. Anonymous `GET` and `POST /api/registrations/` both returned 403.
  - Screenshots under `/home/omirahman/.gemini/antigravity/brain/02e6ebe0-d18d-408e-bd74-da2df4a66aba/scratch/shots/` (`10-event-upcoming-form.png`, `10-event-register-success.png`, `10-event-past-recap.png`, `10-event-archived.png`).
- 2026-12-12 (T19): `spec-reviewer` passed across `specs/constitution.md` and `specs/10-events/` (no blockers; flags Postgres enum departure from Notion #32 for Gate 5). Final checks: `pnpm lint` 0 errors, `stylelint` exit 0, `tsc --noEmit` exit 0, `pnpm build` exit 0, `pnpm test:int` 9 files / 105/105 tests pass against host Postgres. Ready for human Gate 5 sign-off and T20 Notion sync.
- **2026-12-12, Gate 5 signed off by the human (Omi)** ("complete the gate 5" for 09–13). Fast checks re-run by the agent the same day: `tsc --noEmit` exit 0; `pnpm lint` 0 errors, 27 warnings; `pnpm lint:css` exit 0; `pnpm test:int` 105 tests pass (9 files); `pnpm build` exit 0. Browser and admin checks not repeated (evidence recorded above).
- 2026-12-12 (Notion sync, agent): Task Breakdown rows set to "5 verified" with notes; Data Model updated with "as built" notes (sections 1–5, 7 and Extension points); FR-AC-1 decision callout on Functional Requirements; CSP note on #71. Q-8 and Q-12 stay open.
