# 17-design-parity — Close the code-level gaps between the live site and the design

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 4 — implementing. Gate 3 approved 2026-12-15 (human: "start the spec 17 tasks") | New row "QA design parity fixes (QA sheet)" (added 2026-12-15). Touches #4, #5, #6, #8, #9, #12, #13, #14, #34 (all Gate 5) | QA sheet "SAMS Global Web Issue" rows marked "Code fix" (QA-1 … QA-32 below); constitution §2–5 | Q-10 (Agent Maturity page, out of scope); QA-19 and QA-32 need answers (see Open questions) | 03-site-shell, 04-hero, 05-homepage, 06-product-pages, 07-audience-pages, 08-contact, 09-about-legal, 10-events, 11-brochures, 15-cms-core (product previews, preview cards) |

## Goal
Make every public page match its design artboard at 1440px, with phone layouts derived mobile-first (Q-5). The QA team listed the gaps in the "SAMS Global Web Issue" sheet. A design-vs-live comparison on 2026-12-15 found more gaps. This spec fixes those that need code. Content gaps are listed separately; an editor fixes them in the admin.

## Sources
- QA sheet: Google Sheet `1ZeAf1rpdHrao-WZ1gZsJfNkSwC7mEgteXmDxkl9dG6g` ("SAMS Global Web Issue"). Column F "Status" = "Code fix" marks the rows in scope. The "Right Now" column has a screenshot per row.
- Live site compared: `https://sams-web.revinr.com`, desktop width 1480px, on 2026-12-15.
- Design: the claude.ai artifact "SAMS Global Website Redesign", play mode. The local copy is under `SAMS-canvas-build-1796807497-796e/project/`.

## Scope
- **In:** the QA rows and comparison findings in the table below. Layout, styling and missing UI that needs code.
- **In:** reading existing CMS fields in new places, e.g. brochure links on product pages and the next upcoming event on the homepage.
- **Out:**
  - Content an editor adds in the admin (list under "Content, not code").
  - The Agent Maturity Programme page (#11, blocked by Q-10). The footer link points to the external site for now.
  - New CRM pricing and free-trial pages. The design has them, but no Task Breakdown row does. They need their own spec, and their buttons stay out until then. (Superseded 2026-12-15: spec 18 adds both pages and the buttons, CL-1.)
  - Page builder, email, video testimonials.

## Requirements
IDs `QA-n` are the QA sheet's "No" column. IDs `DP-n` are new findings from the 2026-12-15 comparison.

### Site shell
| ID | Page | Criterion |
| --- | --- | --- |
| QA-1 | Header (all pages) | The header is always one row: below `--bp-nav` (1240px) logo + menu button; from 1240px logo, nav and "Book a demo", never wrapping. Human decision 2026-12-15: the full row measures 1232px, so the design's 1081px switch cannot fit. The active nav item is marked (underline + `aria-current="page"`), including product and audience sub-pages under their parent. |
| QA-8 | Header menu (product pages) | Menu font family, size, weight and colour match `SiteHeader.dc.html` on every page. Product pages do not change the nav font or bold colour. |
| QA-7 | CTA band above footer | `CtaBand` layout matches the design: heading, text and the button block in the design's order and alignment (`Institutions.dc.html` "Book a demo" card, `Main.dc.html`). |
| QA-32 | Footer | Footer matches `SiteFooter.dc.html` columns, spacing and bottom line. The bottom line links "Admin" to `/admin` (answered 2026-12-15). |
| DP-1 | All pages (deploy) | Canonical, `og:url`, `og:image`, the events "Link to this view" box and Copy link use the public origin, never `localhost`. Live staging today shows `http://localhost:9301/…`. Fix: set `NEXT_PUBLIC_SERVER_URL` on the server. An agent never reads `.env` (constitution §6); a human sets it. Code change only if `getServerSideURL()` needs a guard. |

### Homepage
| ID | Criterion |
| --- | --- |
| QA-2 | The hero matches `Main.dc.html`: height, photo blend, text width and button row at 1440px. The phone layout comes from the same tokens. |
| QA-4 | The "What's coming up" featured card renders under the institution counters. Rule, same as the design's `S.featuredCard`: the next upcoming published event (type `event`, end date ≥ today) shows as an event card, with "Find out more and register". If there is none, the `sams-global` brochure shows (`featured.fallback = 'brochure'`, `S.brochureCard()`, `site-data.js:638`). Drafts never show (FR-EV-5). This replaces the "featured slot" deferred in 05-homepage. |


### Product pages (one template, all four)
| ID | Criterion |
| --- | --- |
| QA-11, QA-13, QA-18 | The detail section ("Contracts, records and reviews in one place" / "Built for agency teams") is a full-width heading and intro, then the cards in 3 columns at 1024px+ (`ProductPage.dc.html`). Today the heading is on the left with a 2-column grid. |
| QA-12, QA-15 | The bottom CTA band shows "Book a {product} demo" plus a secondary "Download the {product} brochure". It links to the product's own brochure, else `sams-global` (`ProductPage.dc.html:152–155`, `site-data.js` `brochureFor`). Text: "A walkthrough tailored to your team, or the brochure to share with colleagues." `CtaBand` already takes `secondaryButton`; `ProductPage` passes it. |
| DP-3 | Under the detail cards: check icon + "{product} can be adopted on its own, with no integration required." (`ProductPage.dc.html:138`). Shown on Pay, Manage and Planner; hidden on CRM, as in the design (`independent: audience === 'institutions'`, `ProductPage.dc.html:252`). No new field. |
| DP-4 | Beside the steps and "{product} in numbers" (wrapping under them on narrow screens, design `flex:1 1 440px; max-width:560px`): the sample-data product preview panel, as the design draws it (agency table on Manage, student pipeline on CRM, and so on). It reuses the 15-cms-core product preview rows and the `PreviewPanel` molecule, server-rendered and static. |
| DP-5 | CRM "In practice" block: add "Download the CRM brochure" text link next to "Book a CRM demo" (`ProductPage.dc.html:86/118`, `example.brochure`). It shows on any product with its own brochure. |
| QA-16 | CRM step flow ("Follow a student from enquiry to enrolment") uses the design's colours for card border, step label and arrows, from the product accent tokens. |

### Events and Insights
| ID | Criterion |
| --- | --- |
| QA-20 | Hero image, crop and height match `EventsInsights.dc.html`. |
| QA-21 | Tabs are underline tabs aligned left, not pills spread across the width. The active tab is marked (`aria-current`). |
| QA-22 | Past events: 3 columns at 1024px+, grouped by year. The featured (inaugural conference) card spans 2 columns, with the next card beside it. |
| QA-23 | Webinars tab layout matches the design's webinar cards. |

### Contact
| ID | Criterion |
| --- | --- |
| QA-25 | Hero image and crop match `Contact.dc.html`. |
| QA-26 | Form-type tabs use the design's pill style and wrap when they do not fit. The layout follows `Contact.dc.html`: form card with a right sidebar ("What happens next", "Contact us directly"). Human decision 2026-12-15: design, not one column. |

### Brochures
| ID | Criterion |
| --- | --- |
| DP-6 | Group grids follow `Brochures.dc.html` (`auto-fill`, min 300px: 3 columns at 1440px). The "Brochures" eyebrow is plain text, not a pill. Human decision 2026-12-15: design, not 2 columns. |

### Legal pages
| ID | Criterion |
| --- | --- |
| QA-28 – QA-31 | Terms, Privacy, DPA and Data Security heroes match `PolicyPage.dc.html`: band colour, height, title size. No updated-date line: the design band has none (human decision 2026-12-15). |

## Content, not code (editor does these in the admin; listed so they are not mistaken for bugs)
- Upcoming event "Conference – Operational Maturity 2027" (26–27 Jan 2027, Sheffield Hallam University) is not in Events. QA-4's card has nothing to show until it is added.
- Preview cards collection is empty, so the "Annual Conference" promo card does not show on Home and For institutions.
- Brochure PDFs for SAMS Global, Planner and CRM are not uploaded. A human uploads them; they are over the 10 MB tool limit.
- QA-19 (About, third strategic collaboration) is content once QA names the organisation.
- DP-2 (For institutions adoption note, `Institutions.dc.html:222`): the field `institutions.products.independence` exists and renders when filled. An editor enters "Each platform can be adopted on its own, with no integration required."

## Design sources
- `SAMS-canvas-build-1796807497-796e/project/SiteHeader.dc.html`, `SiteFooter.dc.html`
- `…/Main.dc.html`: hero, featured slot (lines 313, 365–372)
- `…/Institutions.dc.html`: adoption note (line 222), CTA band
- `…/ProductPage.dc.html`: hero buttons (43), in-practice links (86, 118), adoption note (138), CTA band (152–155), page copy (180+)
- `…/SamsCrm.dc.html`, `SamsManage.dc.html`, `SamsPay.dc.html`, `SamsPlanner.dc.html`
- `…/EventsInsights.dc.html`, `Contact.dc.html`, `Brochures.dc.html`, `PolicyPage.dc.html`
- `…/site-data.js`: grep `featuredCard`, `brochureFor`, `brochureLink` (lines ~258, ~873). Never read it whole.

## Code areas (expected)
`organisms/SiteHeader`, `MainNav`, `SiteFooter`, `CtaBand`, `Hero`/`HeroBlend`, `StatGroup` (featured slot), `AudienceProducts`, `ProductDetail`, `ProductHow`, `CrmWorkflow`, `EventTabs`, `EventList`, `ContactForm`/`ContactAside`, `BrochureGroup`, `templates/ProductPage`, `app/(site)/page.tsx`, `app/(site)/_legal/policy-page.css`, `lib/getURL.ts`.

## Decisions
| Decision | Why |
| --- | --- |
| One spec for all QA parity fixes | Each fix is small and touches closed specs; one spec keeps the QA sheet traceable. |
| Featured slot follows the design rule (next event, else brochure) | Matches `S.featuredCard`; no new admin field. |
| CRM pricing and free-trial buttons stay out | Their target pages are not built; a dead button is worse than none. Superseded by spec 18 (CL-1). |
| Product adoption note is derived from the product name and audience | Same rule as the design; no schema change. The institutions note is the existing CMS field. |

## Open questions (flag, don't guess)
- **QA-19:** QA asks for 3 strategic collaborations on About. The design has 2 (ICEF, TransferMate). QA must name the third. It is content only, once known.
- **QA-32 (answered 2026-12-15):** yes. The footer bottom line links "Admin" to `/admin`.
- **Q-14:** the Manage page has a pre-release state for 2.0. It is unchanged here.

## Client boundaries
None new. Tabs stay links, read on the server from `?tab=`. The product preview panel on product pages is static. `PreviewCarousel` (homepage only) is unchanged.

## Verify
Browser checks at 375px and 1440px for every page touched. Record the URL, what you saw, `scrollWidth`, and the screenshot path in `tasks.md`.
- [ ] Header on one row at 1024 (menu button), 1280 and 1440px. The active item is marked on Home, Institutions, a product page and Events (QA-1, QA-8).
- [ ] Home: hero matches the design. With a published upcoming event, the featured card shows it. With none, the `sams-global` brochure shows. A draft event never shows (QA-2, QA-4).
- [ ] Pay, Manage and Planner show the adoption note. CRM does not (DP-3).
- [ ] All four product pages:
  - the detail section is full-width with 3 columns;
  - the CTA band has the demo and brochure buttons, with the right brochure link;
  - the preview panel renders (QA-11, 12, 13, 15, 18, DP-4).
- [ ] CRM: in-practice brochure link shows; step flow uses design colours (DP-5, QA-16).
- [ ] Events:
  - underline tabs, aligned left;
  - Past events are 3 columns, with the featured card 2 columns wide;
  - the Webinars tab matches the design (QA-20–23).
- [ ] Contact: hero matches; form card with the right sidebar; type tabs wrap when they do not fit (QA-25, QA-26).
- [ ] Brochures: group grids `auto-fill`, min 300px (3 columns at 1440px); plain eyebrow (DP-6).
- [ ] 4 legal pages: the hero matches `PolicyPage.dc.html` (QA-28–31).
- [ ] Footer matches `SiteFooter.dc.html`, with the "Admin" link (QA-32).
- [ ] View source on any page: canonical and `og:url` start with the public origin. No `localhost` (DP-1, after a human sets the env).
- [ ] `pnpm lint` (ESLint + Stylelint) passes on changed files. No hex or px outside `theme.css`. Media queries are `min-width` only.
- [ ] `pnpm build` exit 0.
