# 16-admin-ui — A friendlier admin in the SAMS theme (sidebar, Overview, Help, clearer screens)

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 4 — implementing (Gate 3 approved 2026-12-13) 2026-12-13; waiting for human approval | New: no Task Breakdown row covers admin look and usability (#30 grouping closed with 15). Create a row "Admin UI: SAMS theme, sidebar, Overview, Help" at the next Notion sync | FR-AC-1/2 (roles decide what shows), constitution §2–5; PRODUCT.md (admin users) | — (Notion not connected this session: sync row and notes after approval) | 12-access (`can()`, roles, audit log), 15-cms-core (admin groups, previews, cards) |

## Goal
Staff who are not technical can find their task, see what needs doing, and get help on the screen they are on, in an admin that looks like SAMS Global, in light and dark mode.

This is level 2 from the 2026-12-13 discussion: Payload's own edit forms, saving, drafts, versions and validation stay. We change the theme, the sidebar, the start screen, the help, and the words and columns on each screen.

## Decisions (human, 2026-12-13)
| Question | Answer |
| --- | --- |
| Who uses the admin | Non-technical staff (marketing, sales), a few times a week |
| Overview | Task shortcuts + "Needs attention" + recent changes, each filtered by the user's access |
| Help | A Help screen with the guides and search, plus a short tip and guide link at the top of each screen |
| Theme | Full SAMS look on Payload's screens, **light and dark** |
| Level | Option 2: no custom edit views (option 3 out) |
| Motion | Add Framer Motion (package `motion`, `motion/react`) for admin animation, before the build starts (human, 2026-12-13) |
| Confirmations | Delete asks for confirmation; Publish (and Unpublish) also ask, in an animated modal (human, 2026-12-13) |

## Scope
- **In — theme (level 1):**
  - SAMS colours, Poppins, radii, pill buttons, calmer inputs and tables on every Payload screen, mapped from `theme.css` tokens.
  - The teal header bar with the orange underline (`admin-ui.css` `.adm-top`).
  - A dark palette derived from the same brand hues; Payload's own light/dark/auto switch in Account stays.
  - SAMS logo on the login screen, SAMS icon in the sidebar, admin title "SAMS Global admin".
- **In — sidebar:** a custom `Nav` as `AdminNav.dc.html`: Overview; **Website content** (Homepage › Product previews, Preview cards, Website statistics, Statistic placements; Pages › Site pages, Products, Our partners, Testimonials; Events & Insights; Brochures); **Enquiries** (Form submissions, Event registrations, Brochure requests); **Media**; **Settings**; **Administration** (Users, Roles, Audit log); **Help**. Each link shows only if the user can read it. "Signed in as <name> · <role>", "View website ↗", and Log out at the foot.
- **In — Overview (replaces Payload's dashboard):**
  - "What would you like to do?" shortcuts from `Admin.dc.html`: Create an event, Replace a brochure, Edit website copy, Add a preview card, Update a statistic. Each shows only with the needed area.
  - "Needs attention": draft changes not yet published (per collection and Product previews), new enquiries, event registrations and brochure requests in the last 7 days, events starting in the next 14 days, statistics still marked placeholder. Each row links to the filtered list. Empty → "Nothing needs attention."
  - "Recent changes": last 8 audit-log entries (item, who, when, action), only for users with `audit.view`. Others don't see the section.
- **In — Help:**
  - A Help screen at `/admin/help`: guides grouped by area, search over titles and text (server-rendered GET form, works without JavaScript), one guide open at a time with steps, "How to check" and a link to the screen.
  - Guides ported from `help-data.js`, rewritten for the real admin. Guides for features not built (page builder pages, registration emails, prototype-only storage) are left out until their spec.
  - Per-screen tip: one or two sentences and "Read the guide" at the top of each list and edit screen (collection `Description`).
- **In — motion (Framer Motion, admin only):**
  - `motion` is used in the admin only; the public site bundle does not load it.
  - Animations convey state, 150–250 ms, no page-load sequences: confirmation modals (fade + small scale in, fade out), Overview cards and Needs-attention rows (hover/press lift, count change), sidebar groups (open/close height), Help guide switch (cross-fade), toasts (slide + fade).
  - `MotionConfig reducedMotion="user"`: visitors who prefer reduced motion get instant state changes.
  - Durations, easings and distances are tokens in `theme.css` (`--admin-motion-*`), read once at runtime; no motion numbers in TSX.
- **In — confirmations:**
  - **Publish:** a custom `PublishButton` on every draft collection and Product previews opens an animated modal: "Publish "<title>"?" + "Visitors will see this version straight away." + [Cancel] [Publish]. Confirm runs Payload's own publish (same validation, hooks and access); Cancel or Esc closes with nothing changed. If the form has unsaved errors, Payload's own error flow runs instead.
  - **Unpublish:** the same modal via `UnpublishButton`: "Unpublish "<title>"? Visitors will no longer see it."
  - **Delete:** Payload already asks before deleting (single and bulk). Its modal gets the same look and animation (CSS, same tokens) and plainer words via `i18n.translations.en`: "Delete "<title>"? This can't be undone." Bulk: "Delete <n> items? This can't be undone." There is no Payload slot to replace the delete button, so no custom delete component (deviation recorded if wording slots differ).
  - Modals: `role="alertdialog"`, labelled and described, focus moves to Cancel, focus trapped, Esc and backdrop click cancel, focus returns to the button; destructive action button in the danger tone.
- **In — clearer screens:** plain field labels, descriptions and placeholders where they are missing or technical; list columns, default sort and search fields per collection (table in plan); empty-list text that says what to do next.
- **In — site header fix (human, 2026-12-14):** on the public site header, "Book a demo" wrapped to a second row under the logo at 1280px and 1440px+ (logo 239 + nav 775 + button 146 + gaps 40 = 1200px > 1176px content width). Fix: the header stays one row like `SiteHeader.dc.html`: logo left, nav, "Book a demo" at the right end. Below the width where it fits, the Menu button and drawer show instead, as the prototype does below 1080px. Active-page underline unchanged.
- **In — Trusted by: illustrative figures and partners link (human, 2026-12-14):** match `Main.dc.html` / `Institutions.dc.html`. The human chose to **change FR-ST-5** (spec 13, Q-8): an illustrative figure may now be published and placed, and it renders with the note "<products> figures are illustrative." after the group (prototype `S.statSet` `illustrative` list). Its spoken form ends "(illustrative figure)". Touches: `Statistics` public read and publish hook, `validateSlot`, `statistics-data.ts`, `statSet`, `StatGroup`, `StatTiles`. "Trusted by institutions" gets the pill "What our Partners Say →" to `/about/#say-title` (homepage and For institutions). The data step (publish 480 / 125, place them in `homeManage` / `homePlanner`) is done in the admin, not by DB writes (constitution §6).
- **Out:** custom edit views (option 3); a live side-by-side preview; changes to saving, drafts, versions, validation or access rules; email; page builder screens; analytics.

## Requirements
| ID | Criterion |
| --- | --- |
| R1 | Every Payload screen uses SAMS tokens only: no hex, rgb or px outside `theme.css`; Payload's variables are mapped in one admin stylesheet |
| R2 | Light and dark both meet WCAG 2.2 AA contrast for text, controls and focus rings; switching in Account → Theme changes the whole admin |
| R3 | The sidebar shows exactly the collections and globals the signed-in user can read; nothing else is linked; the current screen is marked (`aria-current="page"`) |
| R4 | Overview shortcuts and "Needs attention" rows appear only for areas and data keys the user has (`can()`); counts come from server queries with the user's access, never `overrideAccess` |
| R5 | Help works without JavaScript; search returns matching guides or "No guides match"; every guide link points to a screen that exists |
| R6 | Every content collection and global has a screen tip linking to its guide |
| R7 | List columns and search fields as in the plan table; every list has sensible default sort |
| R8 | Usable at 375px: sidebar collapses to Payload's mobile menu, Overview and Help stack to one column, no sideways scroll |
| R9 | Client components only for: the motion provider, the confirm modal, the Publish/Unpublish buttons and the animated sidebar groups/Help switch; each has a justification comment and is listed under Client boundaries |
| R10 | Payload upgrades: only official slots are used (`admin.components.*`, `views.dashboard`, a custom root view, collection `Description`); no imports from Payload's internal `dist` paths |
| R11 | Upgrade guard: our design lives in `--admin-*` tokens; `admin.css` is the only file that names Payload variables or classes, and lists every Payload class it targets at its top |
| R12 | Upgrade guard: a unit test fails, naming the variable, if any Payload variable mapped in `admin.css` no longer exists in `@payloadcms/ui/dist/styles.css` |
| R13 | Upgrade guard: committed Playwright reference screenshots of login, Overview, Events list, Preview cards edit and Help, light and dark, at 1440px; a script compares current screens against them |

## Design sources
- `SAMS-canvas-build-1796807497-796e/project/Admin.dc.html` (Overview), `AdminNav.dc.html` (sidebar), `Admin-Help.dc.html` + `help-data.js` (Help), `admin-ui.css` (header bar), the other `Admin-*.dc.html` for tips and wording.
- Tokens: `src/styles/theme.css`. The artboard hex values map onto existing tokens (brand, brand-strong, deep-teal, deep-ink, pale-blue-grey, warm-orange, muted, line, status tones).

## Phone layout (derived, mobile-first)
| Screen | 375px | ≥ 1024px |
| --- | --- | --- |
| Sidebar | Payload's mobile menu button opens it full height | Fixed left column |
| Overview | Shortcuts one column; Needs attention list; Recent changes as stacked rows | Shortcuts 3–4 columns; table for recent changes |
| Help | Search, then guide list; opening a guide scrolls to it | Guide list left, open guide right |

## Client boundaries
| Component | Why it must be client |
| --- | --- |
| `AdminMotionProvider` | `MotionConfig` (reduced motion) and runtime token reading need React context in the browser |
| `ConfirmDialog` | Open/close state, focus trap, Esc, `AnimatePresence` exit animation |
| `ConfirmPublishButton`, `ConfirmUnpublishButton` | Use Payload's form hooks (`useForm`, `useDocumentInfo`) to run the real publish after confirming |
| `NavGroup` | Animated open/close of a sidebar group (state + motion); the list itself is server-rendered and works without JS (open by default) |
| `HelpGuideSwitch` | Cross-fade between guides; without JS the `?guide=` link reload still works |

Sidebar shell, Overview data, Help content and screen tips stay server components.

## Verify
1. `pnpm lint:css`, `pnpm lint`, `tsc --noEmit`, `pnpm test:int`, `pnpm build` pass.
2. Unit tests: guide search, sidebar item filtering by permissions, "Needs attention" query builder per role.
3. Browser, light and dark, 1440px and 375px: login, Overview, a list (Events), an edit screen (Preview cards), Help; screenshots; contrast spot checks on text, pills, focus ring.
4. Role check (human, signed in): Administrator sees everything; Content editor sees no Administration or Enquiries data it lacks; a user with only Brochures sees only Brochures, Media, Help.
5. Help without JavaScript: search "brochure" returns the brochure guides; every "Go to screen" link resolves.
6. `impeccable detect` over the changed admin files: no findings left unexplained.
7. Confirmations (browser): Publish → modal → Cancel leaves the document draft; Publish → modal → Publish makes it published; Unpublish same; Delete shows the restyled modal with the new words; Esc and backdrop cancel; focus starts on Cancel and returns to the button; keyboard only works end to end.
8. Motion: modal enter/exit and the listed transitions run at the token durations; with reduced motion they are instant; the public site's JS does not include `motion` (build output check).
9. Upgrade guards: the variable test passes and fails when a mapped name is changed to a fake one (checked once, then reverted); the screenshot comparison passes against fresh references and reports a difference after a deliberate one-token change (checked once, then reverted).
10. Site header (browser, `/brochures`): at 1240px, 1440px and 1920px the logo, nav and "Book a demo" sit on one row (same top within 4px), button right-aligned; below the switch width the Menu button shows and no row wraps; at 375px `scrollWidth` = 375.
11. Trusted by (browser, `/` and `/institutions/`, 1440px and 375px): heading row shows the "What our Partners Say →" pill linking to `/about/#say-title`; SAMS Pay 53,458, SAMS Manage 480, SAMS Planner 125 in one row at 1440; the note "SAMS Manage and SAMS Planner figures are illustrative." under the group; unit tests cover the illustrative list and slot rule.
