# 20-client-feedback — Client staging feedback: the fixes we can make now

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 4 — implementing. Gates 1, 2 and 3 approved by the human 2026-12-25; gate 1 without a Notion check | New row "Client staging feedback, part 1" (to add at sync) | CF-01 … CF-15 below, from `docs/client-new-feedback.md` (22 December 2026) | Nothing in scope. Client inputs are listed under "Waiting for the client" | 04-hero, 05-homepage, 07-audience-pages, 09-about-legal, 10-events, 11-brochures, 13-statistics, 15-cms-core, 17-design-parity (DP-1), 19-admin-design-match (testimonials page) |

**Notion not read.** No Notion access was available when this was written, so no FR-* text is copied here. The human approved gate 1 without that check. A human (or an agent with access) still needs to compare this spec with Notion and add the Task Breakdown row.

**Active since 2026-12-25** (human decision). Spec 19 is paused with 10 tasks open.

## Goal
Fix every item in the client's 22 December feedback that needs no further input from the client. Items that need client content, figures, wording or a decision are listed and left alone.

## Scope
- **In, code:** localhost guard (CF-02), homepage hero spacing and count-up (CF-06), testimonials link (CF-07), CRM homepage animation (CF-10, part), product illustrations and transparent logos (CF-11, part), About "Our story" alignment (CF-12, part), event card button text (CF-01, part), temporary Agent Maturity Programme redirect (CF-14).
- **In, content or server work done by a human:** staging and production URL (CF-02), Operational Maturity 2027 event (CF-01), SAMS Pay note wording (CF-05), logo upload (CF-11).
- **In, checks:** footer links (CF-03, part), brochure journey (CF-08, part), CRM stages (CF-11, part), responsive and accessibility (CF-15).
- **Out:** everything under "Waiting for the client". No schema change and no migration.

## Findings (code read and public staging site `https://sams-web.revinr.com` fetched, 2026-12-25)
| Ref | What was found |
| --- | --- |
| 01 | Staging has no Operational Maturity 2027 event. The homepage card picks the next upcoming event only if it is marked `featured` (`src/lib/home/featured.ts`). Its button always says "Find out more and register", even when registration is `none`. |
| 02 | Staging HTML contains `http://localhost:9301` on `/` and `/events-and-insights/`: canonical, social tags, images and the "Link to this view" box. The port is not in the code. It comes from the origin `getServerSideURL()` reads from `NEXT_PUBLIC_SERVER_URL`. Same finding as spec 17 DP-1 / T21, still open. |
| 03 | The four legal pages return 200. `/agent-maturity-programme/`, linked from the homepage, returns **404**. |
| 05 | 53,458, "Intake events", the seven universities and November 2026 are already live. The note says "September 2026 intake"; the client says "September 2026 recruitment intake". |
| 06 | Home hero has 56px top padding on desktop, as in the design. Below 768px a 16:10 photo sits above the headline. Count-up was left out in spec 13, but the design has it (`Main.dc.html:343`, `ProductPage.dc.html:166`). |
| 07 | `/what-our-partners-say/` is built and live with 6 written testimonials and no videos. The homepage and For institutions buttons still go to `/about/#say-title`. |
| 09 | Pay, Manage and Planner share one hero photo. CRM shares its photo with For agencies. The repo holds only six site photos, all in use. |
| 10 | On the homepage, Pay, Manage and Planner animate. CRM does not (`isAnimated()` in `src/lib/previews/view.ts`), as in the design. |
| 11 | All four product logos have a solid white background, not only CRM. |

## Requirements
| ID | Criterion |
| --- | --- |
| CF-01a | The homepage event card says "Find out more" when registration is `none`, and "Find out more and register" otherwise. |
| CF-01b | A human adds the event in the admin: title "Operational Maturity 2027", 26–27 January 2027, Sheffield Hallam University, in-person, marked `featured`, registration `none` until the client confirms the journey. The summary states only these known facts. It then shows on the homepage and in Upcoming, and both link to `/events-and-insights/<slug>/`. |
| CF-02a | A human sets `NEXT_PUBLIC_SERVER_URL` to the public origin on staging and on production, **before the build**, then rebuilds and redeploys. Next.js writes `NEXT_PUBLIC_*` values into the build. |
| CF-02b | `scripts/check-seo.mjs` fails when the site under test is not local and any page's HTML contains `localhost` or `127.0.0.1`. |
| CF-03 | Every footer link on staging returns 200 and opens the page its label names. Legal wording is not changed. |
| CF-05 | A human edits the note on the three SAMS Pay figures to: "Figures cover seven universities as at November 2026 and exclude the September 2026 recruitment intake." The seed uses the same text. |
| CF-06a | At 1440×900 and 1366×768, the homepage headline, intro and both audience cards are fully visible without scrolling. Hero top padding on desktop goes from 56px to 32px. |
| CF-06b | At 375×812, the headline is fully visible without scrolling and the first audience card starts on the first screen. The homepage phone photo gets a shorter ratio. Other pages' heroes do not change. |
| CF-06c | Homepage and product page figures count up from 0 once, over 1400ms with an ease-out, when 30% visible. The final text equals today's `formatStat()` output in every format (`53,458`, `£102.8m`, `89%`). |
| CF-06d | The server HTML holds the final figure. With JavaScript off or `prefers-reduced-motion`, nothing animates. Screen readers get only the existing full sentence. Counting causes no layout shift. |
| CF-07 | "What our Partners Say" on the homepage and For institutions links to `/what-our-partners-say/`. |
| CF-10 | The homepage CRM preview plays a step animation like the other three: student rows appear in order, then the final state. It uses the same timers, Replay, Pause and reduced-motion rules. The final state is unchanged, and product pages stay static. |
| CF-11a | The existing `ProductIllustration` shows on the homepage product cards and the For institutions product cards. It is decorative (`aria-hidden`), with no new artwork. |
| CF-11b | Transparent versions of all four product logos are made from the files in `design-media/`, same size and colours, no white fringe on a tinted background. A human uploads them in the admin. |
| CF-11c | The five recruitment stages on For agencies and SAMS CRM are compared for names, order and text. Differences are reported to the human, not rewritten. |
| CF-12 | On About at 1024px and wider, the first line of the opening copy lines up with the top of the "Our story" heading, and both columns share the page's left and right edges. The phone order is unchanged. |
| CF-08 | Locally, with test data: all four product brochure forms validate, submit and download the right PDF. All four product demo buttons open the demo form with the right product selected. |
| CF-14 | Until our own pages are ready, `/agent-maturity-programme/` redirects temporarily (307) to `https://agent-maturity-programme.lovable.app/`. Every existing link to it then works, with no content edits. |
| CF-15 | Every page touched here passes at 375px and 1440px: no sideways scroll, all controls reachable by keyboard with visible focus, AA contrast on changed elements, working links and forms. |

## Waiting for the client (out of scope, do not guess)
| Ref | Needed |
| --- | --- |
| 01 | The agreed registration or invitation journey, and event times, programme and summary text |
| 03 | Approved legal wording to replace the "SAMS CRM platform" text (found in Terms, Privacy and DPA) |
| 04 | Approved figures, labels and reporting dates. Staging still shows illustrative Manage 480, Planner 125, CRM 85 and 129. These stay as they are |
| 07 | Videos, captions and transcripts. The player is already built (spec 19) |
| 08 | Booking links per product, including David's CRM appointment page, and confirmation of the contact details. Demo buttons open our own form today |
| 09 | New hero photos for the product pages, or approval to source them |
| 10 | Confirmed workflows for the three to four examples on each product page |
| 12 | Which extra figures to show on About and the audience pages (after 04) |
| 13 | Past event attendance, themes, takeaways, recordings and resources. Event pages already have fields for a write-up, recording, article and slides |
| 14 | The Agent Maturity Programme pages (Q-10), and whether it gets a navigation entry |

## Design sources
- `SAMS-canvas-build-1796807497-796e/project/Main.dc.html`: hero (79–96), count-up (326–354)
- `…/ProductPage.dc.html`: count-up (166–181)
- `…/About.dc.html`: Our story (93–102)

## Decisions
| Decision | Why |
| --- | --- |
| Client feedback overrides the design for hero spacing and the CRM animation | The client asked for both after seeing the staging site. This changes spec 17 QA-2 and the static CRM rule in spec 15. |
| The partners link goes to the new page | The client asked for it. This replaces the human decision of 2026-12-14 (`/about/#say-title`). |
| Count-up is added | It is in the design and the client asked for it. This reverses the spec 13 scope line. |
| Fix all four logos, not only CRM | All four have the same white background. |
| Registration is `none` for now | The `interest` option tells visitors "Places are free", which nobody has confirmed. |

## Answers from the human (2026-12-25)
| Question | Answer |
| --- | --- |
| Broken links to `/agent-maturity-programme/` | Point to the external site for now (CF-14) |
| Operational Maturity 2027 before registration is confirmed | Publish now with title, dates and venue, and no registration option (CF-01b) |
| Gate 1 | Approved; write the plan |

## Client boundaries
- `CountUp` (new atom): needs `IntersectionObserver`, `requestAnimationFrame` and the reduced-motion setting.
- `PreviewCarousel`: already a client component, no new boundary.

## Verify
- [ ] Unit tests: count-up end value equals `formatStat()` for all four formats; CRM preview steps end in the current final state; event card button text for `none` and for the other modes.
- [ ] Existing tests that expect a static CRM preview (`tests/int/previews.int.spec.ts:96-97`) are updated on purpose, and noted.
- [ ] Home at 1440×900, 1366×768 and 375×812 meets CF-06a and CF-06b, with screenshots.
- [ ] Count-up on Home and all four product pages: runs once, no layout shift. Final figures show with reduced motion and with JavaScript off.
- [ ] Both partners buttons open `/what-our-partners-say/`.
- [ ] CRM preview animates; Replay and Pause work; reduced motion shows the final state.
- [ ] Illustrations on Home and For institutions cards, and transparent logos on a tinted background, at 375px and 1440px.
- [ ] About "Our story" at 375, 1024 and 1440px.
- [ ] Brochure and demo journeys for all four products, locally.
- [ ] CF-15 checks on every touched page.
- [ ] After the human redeploys: `node scripts/check-seo.mjs https://sams-web.revinr.com` finds no `localhost`; links from Home and Events & Insights work. Repeat on the live domain after launch.
- [ ] After the human adds the event: it shows on Home and Upcoming, and both links open its page.
- [ ] `/agent-maturity-programme/`, with and without the trailing slash, returns 307 to the external site. The homepage, For institutions, For agencies and footer links open it.
- [ ] All footer links on staging return 200 after redirects.
- [ ] `pnpm lint`, `tsc --noEmit`, `pnpm test:int` and `pnpm build` pass.
