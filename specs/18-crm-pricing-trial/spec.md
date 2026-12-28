# 18-crm-pricing-trial — SAMS CRM pricing and free-trial pages

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 4 — implementing. Gates 1–3 approved 2026-12-15 (human: "start the 18 task") | New row "SAMS CRM pricing and free trial pages" (added 2026-12-15) | CP-1 … CP-9, CT-1 … CT-12, CL-1 … CL-4 below (new; no FR-* rows exist in Notion). FR-FM-3, FR-FM-4, FR-FM-5, FR-SE-1, FR-SE-2, FR-SE-3, FR-SE-7, FR-AC-5 apply | Q-CRM-2 to Q-CRM-5 block launch copy, not the build. Q-CRM-1 answered 2026-12-15 | 03-site-shell, 06-product-pages, 08-contact, 12-access, 14-seo, 17-design-parity |

## Goal
Build the two pages the client added to the design: `/products/sams-crm/pricing/` (plans, cost estimate, plan comparison, FAQs) and `/products/sams-crm/free-trial/` (14-day trial sign-up). Prices and plan contents are CMS-editable, so sales can change them without a code change. The CRM product page links to both.

## Sources
- Design artboards (local copy updated from the artifact on 2026-12-15; every project file matches the artifact's sha256):
  - `SAMS-canvas-build-1796807497-796e/project/CrmPricing.dc.html` — pricing page.
  - `SAMS-canvas-build-1796807497-796e/project/CrmTrial.dc.html` — free-trial page.
  - `SAMS-canvas-build-1796807497-796e/project/ProductPage.dc.html` — CRM CTA band buttons (`isCrm`, `pricingHref`, `trialHref`).
  - `SAMS-canvas-build-1796807497-796e/project/site-data.js:870–925` — `S.routes.crmPricing`, `S.routes.crmTrial`, `S.crmPricing` (plans, comparison groups, FAQs) and the "TO CONFIRM" note. Grep it; never read it whole.
- The design's own source note: prices from samscrm.co.uk/sams-crm-software-price/ (December 2026).
- Notion: no FR-* or Task Breakdown row covers these pages (searched 2026-12-15). Q-11 (where form submissions go) is the nearest open question.

## Scope
- **In:**
  - The pricing page and its CMS data (one global).
  - The free-trial page: form, validation, storage, confirmation, admin list with data permissions.
  - "See pricing" and "Start a free trial" on the CRM product page CTA band.
  - Metadata, sitemap entries, breadcrumbs JSON-LD, analytics conversion event.
- **Out:**
  - Creating the account in `app.samscrm.co.uk`, or any call to the SAMS CRM sign-up service. Human decision 2026-12-15 (Q-CRM-1): trial requests are stored in this site's database and the team sees them in the admin.
  - Online payment or checkout. The design has none.
  - Email to the visitor or the team. FR-EM sending is blocked by Q-12.
  - Pricing for Pay, Manage and Planner. The design draws only CRM.

## Requirements
New IDs. `CP` = pricing page, `CT` = trial page, `CL` = links and site integration.

### Pricing page (`CrmPricing.dc.html`)
| ID | Criterion |
| --- | --- |
| CP-1 | Route `/products/sams-crm/pricing/`. Header active item "For agencies" (design `active="agencies" product="crm"`). Breadcrumb Home › For agencies › SAMS CRM › Pricing. |
| CP-2 | Hero: blended photo hero (`.hero-in.tall`, the CRM hero photo), eyebrow "SAMS CRM pricing", title "Simple per-user pricing for education agencies", intro text, buttons "Start a 14-day free trial" (to CT route) and "Book a demo" (`/contact/?type=demo&product=sams-crm`). |
| CP-3 | "Choose a plan": billing line plus "Add users at any time at your plan's per-user price."; one card per CMS plan, then the fixed "Need more?" card (dark, "Tailored quote", three points, "Talk to us about a quote" to `/contact/?type=enquiry&product=sams-crm`). Each plan card: name, fit text, price (`£12.50` style: 2 decimals only when there are pence), "per user / month", minimum-users line ("From 1 user · billed annually" or "Minimum 4 users · billed annually"), points with a check icon, "Start a free trial" button. A plan flagged featured gets the badge text, the 2px border and the primary button; others get the outline button. 3 columns at `--bp-lg`, 1 column below. |
| CP-4 | "Estimate your cost": plan toggle (`aria-pressed`), users input 1–500 with − and + buttons, live result (`aria-live="polite"`): "{Plan} · {n} users" (with "(minimum)" when raised), annual total "a year", "{monthly} a month ({billable} × {unit})", and the note "An estimate, billed annually. Your quote confirms the final price." Billable users = max(users, plan minimum). Annual = billable × price × 12. Default: the featured plan, 6 users. The server renders the default result, so the page works without JavaScript. |
| CP-5 | "Compare plans": a real `<table>` with caption, a header column per plan (name + "£x / user / month"), group rows (`scope="colgroup"`), feature rows (`scope="row"`). A cell is a check (visually hidden "Included"), a dash (visually hidden "Not included"), or a text value (e.g. "500"). Phones: the table fits 375px without page overflow (it may scroll inside its own wrapper). |
| CP-6 | "Questions about pricing": FAQ list as native `<details>`/`<summary>`, no JavaScript. |
| CP-7 | Closing band "Not sure which plan fits?" with "Book a demo" and "About SAMS CRM" (to `/products/sams-crm/`). |
| CP-8 | All prices, plan names, minimum users, email allowance, fit text, plan points, badge, featured flag, comparison groups and rows, FAQs, billing line and currency come from one CMS global. No price is written in code. Values seeded from `S.crmPricing`. |
| CP-9 | The hero intro's "from £12.50" is not hard-coded: it reads the lowest plan price from the global (or the editor writes the intro in the global). |

### Free-trial page (`CrmTrial.dc.html`)
| ID | Criterion |
| --- | --- |
| CT-1 | Route `/products/sams-crm/free-trial/`. Header active "For agencies". Breadcrumb Home › For agencies › SAMS CRM › Free trial. |
| CT-2 | Dark hero band: eyebrow "SAMS CRM free trial", title "Try SAMS CRM free for 14 days", text with "Log in" link to the CRM login URL from the global (opens the external app). |
| CT-3 | Layout: form card (main) and a sidebar; 2 columns at `--bp-lg` (design `1.35fr / 1fr`), one column below. Sidebar cards: "What's included" (5 points), "After 14 days" (plan prices from the global + "Compare plans" link), "Need help setting up your free trial?" (dark card, orange top edge, "Get in touch" to `/contact/?type=enquiry&product=sams-crm`, phone and email from site settings), "Prefer a guided tour?" ("Book a demo"). |
| CT-4 | Under the main row: "How your free trial is set up", 4 numbered step cards (Register, Set your password, Complete your business profile, Your account goes live). 4 columns at `--bp-lg`, 2 at `--bp-md`, 1 on phones. |
| CT-5 | Form fields, in order. "Your agency": Agency or business name (full width), City, Country (select, all countries, English names, sorted), Number of staff (1 to 10, 11 to 20, 21 to 40, More than 40), Website (optional, `https://` hint). "About you": First name, Last name, Job title (full width), Work email (hint "Your login details go here."), Phone number (hint "Include your country code, for example +44."). Terms checkbox linking Terms and Conditions and Privacy Policy. Submit "Start my free trial". Note "We'll use these details to set up your account and contact you about your trial." Two field columns at `--bp-md`, one on phones. Correct `autocomplete` values per the design. |
| CT-6 | Validation runs on the server (the source of truth) and mirrors the design's messages word for word: each required field, email format, phone `^\+?[\d\s()-]{7,}$`, website must start `https://` when given, terms must be ticked. Errors show inline next to each field (FR-FM-5), plus the design's error summary at the top ("There is a problem" / "There are N problems") with links to the fields, and focus moves to the summary. Entered values are kept. |
| CT-7 | Spam and abuse: rate limit per IP using the existing contact limiter (FR-FM-3); a honeypot field that is not named `website` (the real form has a Website field). |
| CT-8 | A valid submission is stored in a new `crm-trials` collection: agency, city, country, staff size, website, first name, last name, job title, email, phone, terms accepted (timestamp), source (`?src=` if present), status (`new`, `set up`, `declined`; editable in admin), hashed IP. |
| CT-9 | The confirmation shows only after the server confirms the row is stored (same rule as FR-EV-7). This site sends no email and creates no account (Q-CRM-1), so it must not promise an automatic email. Text: "Thanks, {first name}. We've received your trial request for {agency}. Our team will set up your SAMS CRM account and send your login details to {email}." followed by the design's 3 steps and the "See plans and pricing" / "Book a walkthrough with our team" links. The prototype's "Simulated" notice is never shown. |
| CT-10 | A failed save shows the design's message "We couldn't start your trial just now. Nothing was set up. Please try again; your details are still filled in." with the values kept. |
| CT-11 | Admin: "CRM trials" list under the Enquiries group. View, export (CSV) and delete need new data permissions `crmTrials.view`, `crmTrials.export`, `crmTrials.delete`, checked on the server (FR-AC-5, FR-FM-4). Never created in the admin. |
| CT-12 | The page does not create a user of this site. Constitution §7 "No public signup" refers to accounts on this site; a trial request is a lead record, like a demo request. (Human to confirm, Q-CRM-6.) |

### Links and site integration
| ID | Criterion |
| --- | --- |
| CL-1 | CRM product page CTA band: after "Book a CRM demo" and "Download the SAMS CRM brochure", add "See pricing" and "Start a free trial" (design `ProductPage.dc.html` `isCrm`). The CRM hero gets the same two outline buttons after its own buttons (`ProductPage.dc.html:44`; added 2026-12-15 after the design cross-check). Only on CRM. Removes the spec 17 "out of scope" note. |
| CL-2 | `generateMetadata` on both routes (title as the design `<title>`, description, canonical with trailing slash, Open Graph). Both routes in the sitemap. `BreadcrumbList` JSON-LD on both (FR-SE-1 to 3). |
| CL-3 | Analytics: a successful trial request is a conversion (`crm_trial_request`, FR-SE-7 pattern). The repo has no GA4 code yet (checked 2026-12-15), so this spec records `source` on the row and leaves a single named hook for the event; wiring GA4 belongs to the consent work (Q-17). |
| CL-4 | Both pages follow `theme.css` tokens only; the orange buttons use the existing primary-on-dark button tokens; the comparison table, segmented toggle, stepper and FAQ get tokens added to `theme.css` where none fit. |

## Design sources
- `…/project/CrmPricing.dc.html` lines 15–61 (CSS), 66–85 (hero), 88–129 (plans), 131–161 (estimator), 163–179 (table), 181–186 (FAQ), 188–195 (closing band), 203–232 (logic: money format, billable users, points per plan).
- `…/project/CrmTrial.dc.html` lines 15–53 (CSS), 56–63 (hero), 65–119 (form + confirmation), 121–144 (sidebar), 146–157 (setup steps), 164–222 (countries, fields, validation, messages).
- `…/project/ProductPage.dc.html` CTA band `isCrm` block; `site-data.js` `S.crmPricing`.

## Decisions
| Decision | Why |
| --- | --- |
| One Payload global `crm-pricing` holds plans, comparison, FAQs, billing line, currency, trial and login URLs | The design note: "keep these values in the CMS so sales can update prices without a code change". One record, one product. |
| Plan points ("Everything in Micro", …) are stored per plan in the global, not built in code | The design builds them in code from plan data; the CMS makes them editable without a deploy. |
| The trial is stored in this site's database and listed in the admin; nothing is sent to `app.samscrm.co.uk` | Human decision 2026-12-15 (Q-CRM-1): "just store the data in db and admin can see those". Same pattern as contact submissions (Q-11 interim answer). |
| Routes live under `products/[slug]/pricing` and `products/[slug]/free-trial`, returning 404 for any product other than SAMS CRM | Keeps the existing `[slug]` product route intact; avoids a static `sams-crm` folder shadowing it. |
| Editing the pricing global needs the `pages` area; the trial list uses new `crmTrials.*` data permissions | Product pages are already in `pages`; trial rows are personal data like submissions. |
| Phone layouts derived mobile-first from the 1440px design (Q-5) | The design draws desktop only (its own max-width rules are reference). |

## Client boundaries
- `CostEstimator` (organism): plan toggle and user count update the total live. The server renders the default state first.
- `CrmTrialForm` (organism): `useActionState` for server-validated errors, kept values and focus on the error summary, same pattern as `ContactForm`.
- Nothing else. The FAQ uses `<details>`; the plan cards, table and sidebar are server components.

## Open questions
| ID | Question | Answered by | Blocks |
| --- | --- | --- | --- |
| Q-CRM-1 | Where does a trial request go? Options: (a) this site stores it and the SAMS team creates the account by hand (Phase 1 default); (b) post to the SAMS CRM sign-up service at `app.samscrm.co.uk` (needs its API, auth and error contract); (c) send visitors straight to `app.samscrm.co.uk/sign-up`. | **Answered 2026-12-15 (human): (a), store in the database; the admin lists them.** | — |
| Q-CRM-2 | Which features does Micro include? The live samscrm.co.uk page shows unlabelled tick/cross images (design note "TO CONFIRM"). | SAMS | Comparison table content |
| Q-CRM-3 | Which plan does the trial run on? The trial page says "The full SAMS CRM" and lists portals (Enterprise features). | SAMS | Trial sidebar copy |
| Q-CRM-4 | Is the email allocation per month or per year? | SAMS | Plan points and table |
| Q-CRM-5 | Do the prices exclude VAT? If so, the billing line must say so. | SAMS | Billing line, estimator note |
| Q-CRM-6 | Confirm that constitution §7 "No public signup" does not forbid a trial-request form (it creates no account on this site). | Omi | CT-12 |

## Verify
The checks that close gate 5. Browser checks at 375px and 1440px; record URL, what was seen, `scrollWidth` and screenshot path in `tasks.md`.
- [ ] `/products/sams-crm/pricing/` at 1440 matches `CrmPricing.dc.html` section by section (hero, 3 plan cards with badge on Enterprise, estimator, table, FAQ, closing band); at 375 one column, table inside its wrapper, `scrollWidth` 375 (CP-1 to CP-7).
- [ ] Estimator: Enterprise × 6 users shows £1,080 a year and "£90 a month (6 × £15)"; Enterprise × 2 shows "Enterprise · 4 users (minimum)"; Micro × 1 shows £150 a year. With JavaScript off, the default result renders (CP-4).
- [ ] Changing a price in the `crm-pricing` global (draft → publish) changes the plan card, estimator, table header, trial sidebar and hero "from" price; no code change (CP-8, CP-9).
- [ ] `/products/sams-pay/pricing/` and `/products/sams-pay/free-trial/` return 404 (Decisions).
- [ ] `/products/sams-crm/free-trial/` at 1440 matches `CrmTrial.dc.html` (form + sidebar, 4 steps); at 375 one column, `scrollWidth` 375 (CT-1 to CT-5).
- [ ] Empty submit shows the summary "There are 10 problems" with links and every inline message; a bad email, phone and website each show the design message; values are kept (CT-6).
- [ ] A valid submit stores one `crm-trials` row and only then shows the confirmation; a forced save failure shows the CT-10 message; the 6th submit in 10 minutes from one IP is refused; a filled honeypot stores nothing (CT-7 to CT-10).
- [ ] Admin: a role without `crmTrials.view` cannot list or read trials through the REST API (403); with `crmTrials.export` the CSV downloads (CT-11).
- [ ] `/products/sams-crm/` CTA band shows 4 buttons with the right links; Pay, Manage and Planner unchanged (CL-1).
- [ ] View source on both pages: title, description, canonical with trailing slash, `BreadcrumbList`; both in `/sitemap.xml` (CL-2).
- [ ] `pnpm lint`, `pnpm test:int`, `pnpm build` pass; only the two client components above add `"use client"`; no hex or px outside `theme.css` (CL-4).
- [ ] The migration file for `crm-pricing` and `crm-trials` is generated and reviewed by a human, who applies it (constitution §6).
