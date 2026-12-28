# 20-client-feedback — tasks

Ordered. One task is about one commit. Tick when its check passes, with evidence under Notes. Tasks marked **Human** are not done by an agent.

## Before starting
- [x] T0 — **Human:** approve gate 3 and set `specs/ACTIVE.md` to `specs/20-client-feedback/` · check: file names spec 20

## Quick fixes
- [x] T1 — Event card button text in `eventToCard()`: "Find out more" for registration `none`, otherwise "Find out more and register". CF-01a · check: `pnpm test:int tests/int/featured.int.spec.ts` with a case for each
- [x] T2 — `PARTNERS_LINK` goes to `/what-our-partners-say/`; update its comment. CF-07 · check: both buttons open the page (Home, For institutions)
- [x] T3 — Temporary redirect `/agent-maturity-programme/` to `https://agent-maturity-programme.lovable.app/` in `redirects.ts`. CF-14 · owner: `nextjs-expert` · check: `curl -I` with and without the trailing slash ends at the external URL, status 307 (one extra slash redirect is acceptable)
- [x] T4 — `check-seo.mjs` fails on `localhost` or `127.0.0.1` in page HTML when the tested host is not local. CF-02b · check: fails on staging before T18, still runs clean against a local server
- [x] T5 — Seed note text "September 2026 recruitment intake". CF-05 · check: grep finds no old wording in `scripts/seed/`

## Layout
- [x] T6 — Home-only hero tokens and CSS: top padding, phone photo ratio. CF-06a, CF-06b · owner: `theme-css-expert` · check: `pnpm lint:css`; screenshots at 1440×900, 1366×768 and 375×812; another page's hero is unchanged
- [x] T7 — "Our story" two-column grid at `--bp-lg`. CF-12 · owner: `theme-css-expert` · check: `pnpm lint:css`; screenshots at 375, 1024 and 1440px

## Count-up
- [x] T8 — Add `value` and `format` to `StatItemView` and `statSet()`. CF-06c · check: `pnpm test:int tests/int/statistics.int.spec.ts`
- [x] T9 — `CountUp` atom: server renders the final figure, counts once at 30% visible, 1400ms ease-out, reduced motion, width held, duration token in `theme.css`. CF-06c, CF-06d · check: unit test for the end value in all four formats; `tsc --noEmit`; `pnpm lint:css`
- [ ] T10 — `StatFigure` renders its value through `CountUp`. · check: Home, For institutions and all four product pages count once; final figures with reduced motion and with JavaScript off; no layout shift; admin statistic previews show final figures

## CRM preview
- [x] T11 — CRM steps in `view.ts`; replace the "CRM is static" test. CF-10 · check: `pnpm test:int tests/int/previews.int.spec.ts`; step 7 equals the previous output
- [x] T12 — Browser check of the homepage carousel: CRM animates, Replay and Pause work, reduced motion shows the final state, the CRM product page stays static. CF-10 · check: screenshots

## Illustrations and logos
- [ ] T13 — `ProductIllustration` on `ProductCard` and `AudienceProductCard`: `aria-hidden` wrapper, accent properties, subgrid `span 5`. CF-11a · owner: `theme-css-expert` · check: screenshots at 375 and 1440px; labels readable, or ask the human
- [x] T14 — Transparent PNGs of the four product logos in `design-media/`, originals kept. CF-11b · check: `magick identify` shows a transparent corner and the same size; no white fringe on a tinted background (screenshot)

## Checks
- [x] T15 — Compare the five stages on For agencies and SAMS CRM; report differences to the human. CF-11c · check: list in Notes
- [ ] T16 — Local journeys with test data: brochure form and PDF for all four products; demo button opens the form with the right product. CF-08 · check: table in Notes
- [ ] T17 — Mobile and accessibility on every touched page at 375 and 1440px: no sideways scroll, keyboard, focus, AA contrast, links, forms. CF-15 · check: `scrollWidth` and screenshots in Notes

## Human work and staging checks
- [ ] T18 — **Human:** set `NEXT_PUBLIC_SERVER_URL` on staging before the build, rebuild and redeploy. CF-02a · check: who, date
- [ ] T19 — **Human:** add and publish Operational Maturity 2027 as in CF-01b · check: who, date
- [ ] T20 — **Human:** change the note on the three SAMS Pay figures. CF-05 · check: who, date
- [ ] T21 — **Human:** replace the four product logos in the admin with the T14 files. CF-11b · check: who, date
- [ ] T22 — On staging, after T18–T21: `check-seo.mjs` finds no `localhost`; Home and Events links work; the event shows on Home and Upcoming; every footer link returns 200 after redirects; new note and logos show. CF-01, CF-02, CF-03, CF-05 · check: results in Notes. This also gives the evidence for spec 17 T21

## Close
- [ ] T23 — `pnpm lint`, `tsc --noEmit`, `pnpm test:int`, `pnpm build` all pass · check: results in Notes
- [ ] T24 — `spec-reviewer` pass, then ask the human for gate 5 · check: no failures
- [ ] T25 — After gate 5, update Notion: Task Breakdown row "Client staging feedback, part 1" · check: Notion updated
- [ ] T26 — **Human, at launch:** set `NEXT_PUBLIC_SERVER_URL` on production before the build. Then rerun `check-seo.mjs` and the link checks on the live domain. CF-02 · check: results in Notes

## Notes
- **T0** (2026-12-25): the human approved gate 3 and the switch in chat; `specs/ACTIVE.md` names spec 20.
- **T1** (2026-12-25): `featured.int.spec.ts` 7 pass, with a case for each registration mode.
- **T2**: on `/` and `/institutions/` the button opens `/what-our-partners-say/`, heading "What our Partners Say".
- **T3**: `/agent-maturity-programme/` returns 307 to the external site; without the slash it first returns one 308. All 7 links on Home, For institutions and For agencies (footer included) were clicked in the production build and open the site. Known side effect: Next.js prefetches these links, and the browser console logs a cross-origin error on the external address. Clicks are not affected.
- **T4**: on staging the check reports 42 local-address failures. Against the local production build: "All checks passed".
- **T5**: no old wording left in `scripts/seed/`.
- **T6**: `lint:css` exit 0. Bottom of the audience cards: 588 of 900px at 1440×900, 557 of 768px at 1366×768. At 375×812 the headline ends at 409px and the first card starts at 551px. The new rules apply only under `.c-hero--home`; other heroes were not compared by screenshot. Screenshots: `/tmp/claude-1000/s/171245010143/scratchpad/hero-1440.png`, `hero-1366.png`, `hero-375.png`.
- **T7**: heading and first paragraph share the same top line at 1440px (698) and 1024px (618). The phone order is unchanged. Screenshots: `/tmp/claude-1000/s/171245010143/scratchpad/story-1440.png`, `story-1024.png`, `story-375.png`.
- **T8, T9**: `statistics.int.spec.ts` passes, with start and end values in all four formats; `tsc` exit 0; `lint:css` exit 0.
- **T10, not done in full**: Home, For institutions and SAMS Pay count once and end on `53,458`, `85`, `129`, `52`, `£102.8m`. Layout shift 0. Final figures show with reduced motion (Home) and with JavaScript off (Home). Still open: Manage, Planner and CRM product pages have no figures in the local database, and the admin statistic previews need a signed-in user.
- **T11**: `previews.int.spec.ts` passes. The final state is still every student with their stage and the same footnote.
- **T12**: rows waiting per 600ms: 5, 5, 5, 4, 3, 2, 1, 0, 0. Replay restarts it, the Pause/Resume button switches, reduced motion shows the final state, and the CRM product page stays static.
- **T13, waiting for the human**: built, and no sideways scroll at 375, 768, 1024 and 1440px. In narrow cards Manage keeps its phone layout, and CRM keeps it below 1024px, because labels collided. Labels in the Planner and Pay drawings are very small in cards: keep them? Screenshots: `/tmp/claude-1000/s/171245010143/scratchpad/kh1440.png`, `ki1440.png`, `ki768.png`, `f375.png`, `f768.png`, `f1440.png`, `cards-375.png`, `inst-375.png`.
- **T14**: four PNGs, same sizes, transparent corners. In Chrome on white they differ from the originals by at most 3 of 255. No fringe seen for the Pay logo on a tint (`/tmp/claude-1000/s/171245010143/scratchpad/logos-t.png`); the others use the same method. `design-media/` is ignored by git, so the files exist only on this computer.
- **T15**: both pages have the same five names in the same order: Enquiry, Follow-up, Application, Offer, Enrolment. The text differs: For agencies tells one student's story (Amara, enrolled for September 2027), SAMS CRM describes what the user does. The CRM drawing uses other stages: Enquiry, Application, Offer, Enrolled, Arrives at the institution. Nothing was rewritten.
- **T16, not done in full**: all four demo buttons open "Book a demo: <product>" with the right product selected. The brochure form was not tested: no brochure in the local database has a PDF. On staging the form shows for Pay and Manage only; Planner, CRM and SAMS Global have none.
- **T17, not done in full**: 8 pages at 375 and 1440px have no sideways scroll. Every visible control in the main area is reached with Tab and shows focus. On Home, the "Book a demo" link inside the closed section is reached only when that section is open. Contrast was not measured, and links and forms were checked only as in T2, T3 and T16.
- **T23, not ticked**: `tsc` exit 0, `lint:css` exit 0, `pnpm build` exit 0, ESLint on `src`, `scripts`, `redirects.ts` and `tests/int` 0 errors. Two failures remain, neither from this spec:
  - `access.int.spec.ts`, "global payload-jobs-stats: update needs settings.manage". It also fails on the last commit (d617d81). All other tests pass.
  - `pnpm lint` exits 1 on 2 errors in the design prototype, `SAMS-canvas-build-…/project/site-data.js:444`.
