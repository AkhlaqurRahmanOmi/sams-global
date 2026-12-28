# 15-cms-core — Animated product previews, preview cards, admin navigation, and closing the CMS core

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 4 — approved by human 2026-12-13 | #27 Build the homepage product previews and their admin; #28 Build custom preview cards with destination validation; #30 Group the Payload admin navigation to match the designs; close #17 (site_pages), #18 (revalidateTag), #69 (rate limiting), which earlier specs already delivered | FR-ST-9, FR-PB-9, FR-PB-12, FR-EV-5, FR-FM-3, FR-AC-2, Q-25; constitution §2–5, §6 | Q-25 (animation): answered here by the human (2026-12-12): build the full animated version | 05-homepage (InAction, Products `preview` copy), 12-access (guards), 13-statistics (sample figures stay separate), 14-seo (only if 14 lands first: preview cards are not SEO records) |

## Goal
The homepage section **See SAMS in action** shows the designed **product preview panel**. The panel holds four sample data views (Pay, CRM, Planner, Manage), each labelled "Sample data". It rotates and animates as drawn, can be paused, respects reduced motion, and is fully readable without JavaScript. Editors change the sample rows and figures in the admin, with draft and publish.

Editors can also make reusable **preview cards** (a photo, text and one button) and show them on the homepage and on any built-in page. A card's button can only point to a published page or an https address.

The admin navigation is grouped as the designs show. The three CMS-core tasks that earlier specs already built are confirmed and closed.

## Scope
- **In — product previews (#27):**
  - A **Product previews** global with drafts, one tab per product: panel title, text, link label, figures, and the product's sample rows (Pay claims, CRM students, Planner trip and activities, Manage agencies). Seeded from the prototype.
  - A server-rendered panel in `InAction`. It replaces the product illustration on the right. The intro copy stays on Products (05).
  - One client component, `PreviewCarousel`, adds:
    - rotation in the order Pay, CRM, Planner, Manage;
    - step animations for Pay, Planner and Manage;
    - a pause/resume button and a replay button;
    - tabs as a real ARIA tablist.
- **In — preview cards (#28):**
  - A **Preview cards** collection with drafts.
  - Fields: admin name, eyebrow, title, details (lines), body (rich text: bold, italics, lists, links), photo with alt and phone crop, button label and destination (a published internal record or an https URL), where to show it (homepage and/or built-in page keys), and order.
  - Rendered by a `PreviewCards` organism above the footer.
- **In — admin (#30):** admin groups and labels as drawn in `AdminNav.dc.html`, and the Notion note on #30.
- **In — close-out:**
  - Confirm #17, #18 and #69 against the code. Record the evidence and set them to Gate 5 with this spec.
  - Fix any collection that has no revalidation hook.
- **Out:**
  - Cards on page-builder pages (the page builder adds that placement).
  - The admin's live side-by-side "Desktop / Phone" card preview. Payload's own draft preview button and the published page are enough.
  - Pasting from Word into the card body (FR-PB-10, page builder). Lexical's own paste is used.
  - The admin **Overview** dashboard from the design (Payload's default dashboard stays).
  - Replacing the hero with the preview (the `HeroPreview` hero variant).

## Requirements
| ID | Criterion |
| --- | --- |
| Notion #27 | Build the homepage product previews and their admin. "Heaviest client component on the site. Sample figures are counted from the rows, never stored." FR-ST-9, Q-25. **See Decisions: Pay counts; the others are drawn as stored sample figures.** |
| Notion #28 | Build custom preview cards with destination validation. "An internal button may only point to a published page." FR-PB-9. |
| Notion #30 | Group the Payload admin navigation to match the designs. "Homepage, Pages, Brochures, Events, Social proof, Settings." |
| Notion #17 | Build the site_pages collection with hero and section overrides. "Field-by-field merge over page defaults. Empty override keeps the default." **Delivered by 04–09; close with evidence.** |
| Notion #18 | Wire draft and publish to revalidateTag. "afterChange and afterDelete hooks. One tag per content type." FR-EV-5. **Delivered by 04–13; close with evidence.** |
| Notion #69 | Add rate limiting to the three public write endpoints: contact submission, event registration, brochure request. FR-FM-3. **Delivered by 08, 10, 11; close with evidence.** |
| FR-ST-9 | Sample figures inside the homepage product previews are a separate concern and must never be confused with approved statistics. |
| FR-PB-9 | An internal button or download may only point to a published, non-archived target. A page with a broken internal reference cannot be published, and the error names the target. |
| FR-PB-12 | Only `https`, `mailto`, `tel`, in-page anchors and internal routes are accepted as hrefs. Anything else is rejected. |
| FR-EV-5 | Public pages read only published versions. |
| Q-25 | Does the preview animation need to match the prototype? **Answered 2026-12-12 (Omi): yes, the full animated version.** |

## Design sources
- `SAMS-canvas-build-1796807497-796e/project/HeroPreview.dc.html` (21 KB): the panel markup (lines 13–80), rotation and step timing (lines 119–170), per-product views (lines 170–245), and the tab, pause and replay controls (lines 245–280).
- `…/project/Admin-ProductPreviews.dc.html` (27 KB, grep only): seeds (`panelSeed`, lines 118–146), row schema and limits (`schema`, lines 148–172), and help text.
- `…/project/site-data.js` lines 350–380 (grep only): `payPreviewDefault`, `payMaxClaims`, `payFigures` (counted figures).
- `…/project/PromoCards.dc.html` (13 KB): card markup, grid (image beside text, stacked on narrow), details rule, button.
- `…/project/Admin-CustomPreviews.dc.html` (36 KB, grep only): card fields, help text, placement choices, the publish rule.
- `…/project/AdminNav.dc.html` (9 KB): admin groups and labels.
- `…/project/Main.dc.html`: the "See SAMS in action" section (line 107) and where "Featured" cards go (line 313).

## Decisions
| Decision | Why |
| --- | --- |
| **Product previews global** (`product-previews`, drafts, `homepage` area): tabs `pay`, `crm`, `planner`, `manage`, each with `title`, `text`, `linkLabel` (link always to the product page), and rows: Pay `claims[]` (claimId, studentRef, amount, status; max 5); CRM `students[]` (name, course, stage; max 5) + `figures[]` (value, label; max 3); Planner `trip` (name, dates, approval) + `activities[]` (date, activity, type, cost; max 5) + `figures[]` (max 3); Manage `agencies[]` (name, region, contract, review; max 5) + `figures[]` (max 3). Help text copied from the artboard ("Use first names and an initial only", "Use sample names, not real partners"). | Matches the drawn admin; one record, one publish for the whole section. |
| **Figures:** Pay's figures are **counted from its rows** (Claims checked = total, then one figure per distinct status in first-seen order), never stored. CRM, Planner and Manage figures are **entered by the editor**, as drawn ("The estimated cost figure above is not calculated automatically"). | The prototype's own rule; the Notion note generalised Pay's behaviour. Recorded on #27. |
| Every panel shows a "Sample data" pill and its figures come only from this global, never from Statistics (13). | FR-ST-9. |
| **Server first:** `InAction` server-renders the panel for the selected product (`?preview=` link tabs, as now) in its **final state** (all rows, all figures). With no JavaScript the section is complete and the tabs work as links. | Constitution: server components by default; progressive enhancement. |
| **`PreviewCarousel`** (client, justification: timers, rotation, pause and reduced-motion need the browser): receives all four panels' data (serialisable, small), takes over the tabs as `role="tablist"`/`tab`/`tabpanel` with arrow-key navigation, and runs: dwell Pay 11 s, others 9 s; order Pay → CRM → Planner → Manage; step sequence 0–7 at 1000/700/550 ms for Pay, Planner, Manage (CRM static); fixed panel height so nothing shifts. **Stops rotating** when the visitor picks a tab, presses Pause, focuses inside the panel, or the page is hidden (`visibilitychange`); **no rotation and no steps** under `prefers-reduced-motion` (final state). `aria-live="off"` while rotating, `polite` after a user pick. Pause/Resume and Replay buttons as drawn. No animation library. | WCAG 2.2.2 (pause), 2.3.3, the drawn behaviour (Q-25). |
| **Preview cards** collection (`preview-cards`, drafts, `homepage` area): `name`\* (admin only), `eyebrow`, `title`\*, `details` (textarea; one line per row, e.g. date and venue), `body` (Lexical rich text limited to paragraph, bold, italic, ordered/unordered list, link), `image` (→ media; media `alt` required), `crop` (x, y, zoom; reuse the hero crop fields), `buttonLabel`\*, `link` (group: `type` internal / external; `internal` → polymorphic relationship to site-pages, products, events, brochures; `external` → https URL via `validateHref` restricted to https), `showOnHome` (checkbox), `showOnPages` (select `hasMany` of the built-in page keys except `home`), `sortOrder`. | As drawn; a card is reusable across places. |
| **Destination rule (server):** `beforeChange` refuses publishing when the internal target is not published or is archived: "The button goes to "<target title>", which isn't published. Publish it first or choose another page." Built-in site pages count as published when their row is published. The public query also hides a published card whose target has since been unpublished or archived, so the site never shows a broken link. External links must be `https://`. Rich-text links follow FR-PB-12 (Lexical link validation). | FR-PB-9, FR-PB-12. |
| **Placement:** a `PreviewCards` organism renders, above the footer, the published cards for that place in `sortOrder` (homepage: `showOnHome`; built-in page: key in `showOnPages`), section `aria-label="Featured"`, warm-white, as `Main.dc.html` line 313. No cards → no section. | As drawn ("Cards appear near the end of the page, above the footer"). |
| **Admin groups** (`admin.group` + labels): **Homepage**: Product previews, Preview cards, Website statistics, Statistic placements; **Pages**: Site pages, Products, Organisations ("Our partners"), Testimonials; **Events & Insights**: Events, Registrations; **Brochures**: Brochures, Brochure files, Brochure requests; **Enquiries**: Submissions; **Media**: Media; **Settings**: Site settings, Navigation; **Administration**: Users, Roles, Audit log. Order fixed by collection order in `payload.config.ts`. | AdminNav.dc.html and the #30 note; "Social proof" maps to Organisations + Testimonials under Pages, as drawn ("About › Our partners", "Testimonials"). |
| **Close-out evidence:** #17: SitePages fields (hero + named content tabs) and the merge helpers in `src/lib/*` (link to 04–09 specs); #18: every collection/global has an afterChange/afterDelete revalidation hook (list them; add any missing, e.g. Media, Navigation); #69: the three Server Actions call `isOverLimit` (08, 10, 11), plus one test each already present. | Notion rows still show Gate 0; the work exists. |

## Phone layout (derived, mobile-first; the plan gives the full table)
- Preview panel: full width under the intro on phones, fixed height for the tallest panel (Pay on phones, per artboard), rows compressed to two lines; beside the intro from `--bp-lg`.
- Tabs: wrap, 40px targets. Pause/Replay in the panel footer.
- Preview card: image (16:9, using the phone crop) above text on phones; image beside text (≈ 1 : 1.2) from `--bp-md`, by container query as drawn.

## Client boundaries
`PreviewCarousel` only (rotation, timers, reduced-motion and visibility listeners). Preview cards and every other new part are server components.

## Verify
- [ ] One migration adds `product_previews` (+ `_v`, arrays), `preview_cards` (+ `_v`, rels) and seeds the four previews from the prototype as published. Changes no existing column. Not applied by an agent.
- [ ] Unit tests: Pay figure counting (total + statuses in first-seen order, case-insensitive), row limits, destination validation (published / draft / archived / external non-https).
- [ ] No-JS: `/` with JavaScript disabled shows the Pay panel in its final state with "Sample data", tabs as links switch panels (`?preview=crm#in-action`); figures never come from Statistics.
- [ ] With JS: rotation order and dwell times; step animation on Pay, Planner, Manage; picking a tab, Pause, focus inside, or hiding the tab stops rotation; Resume restarts; Replay replays the steps; arrow keys move between tabs; reduced motion shows final states with no rotation.
- [ ] No layout shift while rotating (panel height fixed; CLS ≈ 0 in a Lighthouse run on `/`).
- [ ] Editing a preview row as a draft changes nothing; publishing updates the homepage.
- [ ] A preview card shown on the homepage and on `/about/` renders above the footer in order; a card pointing to a draft event cannot be published (message names it); an `http://` URL is refused; unpublishing the target afterwards hides the card on the site.
- [ ] Admin navigation shows the groups and labels in the Decisions table; hidden items still follow 12's guards.
- [ ] #17, #18, #69 evidence recorded (file paths, hook list, tests).
- [ ] 375px and 1440px for `/` (in-action + cards) and `/about/` (cards): no horizontal scroll, matches the plan table.
- [ ] `"use client"` only in `PreviewCarousel`. No hex in TSX. `pnpm lint`, `pnpm lint:css`, `pnpm build`, `pnpm test:int` pass.
