# 19-admin-design-match — tasks

Gate 3: written 2026-12-18 and waiting for human approval. Each task is small enough to finish and check in one sitting; tick it when its check passes.
**Verify tasks are ticked only with evidence under `## Notes`** (AGENTS.md, Checks). For a browser check, record the URL, the viewport (375px and 1440px for layout), what was seen, and the screenshot path. A check that could not be run stays unticked, with the reason.
**Stages:** gate 4 runs stage by stage (plan.md, Stage plan). Each stage ends with a human check, and the next stage does not start until the human has passed it.
**Migrations:** generated only, never applied (constitution §6). The human applies each one before that stage's browser checks.
**Design differences:** anything found in the design that is not in plan.md goes to the human. It is not dropped.

## Stage A — Shell, Overview, Homepage feature
- [x] A1: Check the props that Payload 3.95 passes to `views.list.Component`, `views.edit.default.Component`, `edit.root`, custom root views, `header`, `beforeNavLinks` and global edit views. Read the type definitions in `node_modules/@payloadcms/{ui,next,payload}`, and record the props each slot gets under Notes. · owner: `payload-expert` · check: notes written
- [x] A2: Add `--admin-*` tokens for card, status bar, pill tones, table, chips, grid, drop zone and page header. Each needs a light value and a `[data-theme='dark']` value in `theme.css`. · owner: `theme-css-expert` · check: `pnpm lint:css`; contrast table in Notes
- [x] A3: Build the shared atoms (`Pill`, `Button`, `StatusDot`) and molecules (`StatusBar`, `FieldCard`, `FilterChips`, `Tabs`, `ReorderList`, `DataTable`, `EmptyState`), each with CSS in `src/styles/admin/*.css`. · check: `pnpm lint:css`, `tsc --noEmit`
- [x] A4: Build the header: logo, "Website admin", orange rule, the "Demo" pill and dev-only banner ("Development build: sign-in is still required."), and a "View … ↗" link set per screen. AD-S1, AD-S6, Q-AD-1 · check: `tsc --noEmit`; the banner is absent when `NODE_ENV=production` (unit test)
- [x] A5: Write the new sidebar tree in `src/lib/admin/nav.ts`, with the P-7 placement, and update its test so every collection and global still appears. Rewrite `Nav.tsx` to match. Add `NavPagesToggle`, which lists built-in and created pages. AD-S2, AD-S3 · check: `pnpm test:int`
- [x] A6: Build the signed-in card and "View as":
  - `POST /api/admin/view-as` (admin only), which sets or clears the HttpOnly `sams_view_as` cookie;
  - the banner while the cookie is set;
  - sidebar and Overview computed from the chosen role;
  - a `beforeOperation` write guard added by `applyAdminUi.ts`, returning 403.

  Q-AD-1 · check: int test (a write under view-as is refused; a non-admin can't set the cookie)
- [x] A7: Build the `AdminPageHeader` organism: breadcrumb, H1, "Help with this screen", intro, actions. AD-S4 · check: `tsc --noEmit`
- [x] A8: Restyle the Overview to `Admin.dc.html`:
  - the four shortcut cards, with a live state pill on "Update homepage feature";
  - the "Shared site content" card showing the last publish, who did it, and the drafts note (Q-AD-3);
  - the "Needs attention" cards (Q-AD-7);
  - the Recent changes table (Item, Edited by, When, Status).

  AD-1 · check: `pnpm test:int` (overview data)
- [x] A9: Create the `homepage-feature` global (drafts, `homepage` area): `fallbackKind`, `fallbackEvent`, `fallbackBrochure`. Change `pickFeatured` to the P-1 rule (next upcoming event marked featured, otherwise the fallback) and update `featured.int.spec.ts`. AD-13, P-1 · owner: `payload-expert` · check: `pnpm test:int`
- [x] A10: Build the root view `/admin/homepage-feature`:
  - status bar;
  - live card preview at `/_preview/homepage-feature`;
  - upcoming events with a "Featured on homepage" toggle, which needs `events.edit`;
  - the fallback choice.

  AD-13, P-9 · check: `tsc --noEmit`
- [x] A11: Generate migration `admin_design_a` with `pnpm payload migrate:create`. **Do not apply it.** · check: file is in `migrations/`; the human applies it
- [x] A12: Run `pnpm generate:importmap` and `pnpm generate:types`. · check: `tsc --noEmit`
- [x] A13: Verify Stage A:
  - header, sidebar, Overview and Homepage feature against the artifact at 1440px, light;
  - dark at 1440px and 375px.

  Send the Homepage feature screenshot to the human for P-9 approval. · check: screenshots + list of differences in Notes
- [x] A14: **Human check of Stage A.** · check: human sign-off recorded (who, date)

## Stage B — List screens
- [x] B1: Events & Insights list view:
  - chips All / Events / Articles / Drafts / Archived, kept in `?filter=`;
  - date badge, type, status;
  - "who · when" from the audit log, or "Imported from the live site";
  - "Create an event" and "Create an article".

  AD-8 · check: `tsc --noEmit`
- [x] B2: Events & Insights edit view, laid out as drawn: event type, Edit link / Use automatic link, image, rich text (the shared Lexical factory from B3), speakers, agenda days and sessions with ↑ ↓, write-up, status bar, "Preview: public page", registrations with Export CSV, and tracking links (`trackingLinks`: Create link, Copy, Remove). The email panels are added in Stage D. AD-8, FR-EV-8/9 · check: `tsc --noEmit`
- [x] B3: Shared Lexical factory `src/payload/fields/richText.ts`: Bold, Italic, the two list types, Subheading where drawn, and Link. Links are checked by `validateHref`. Apply it to every rich-text field this spec touches. FR-PB-10/11/12 · check: int test for the href rule; paste fixtures (Word, Docs, plain text with bullets)
- [x] B4: Brochures `edit.root` screen:
  - table (brochure and link, section, status, PDF version · size, requests, edit);
  - "Create a brochure";
  - inline editor (Title, Permanent URL locked after publish, PDF, cover, "Use page one of the PDF", Discard changes, Save draft, Publish, Unpublish).

  AD-9 · check: `tsc --noEmit`
- [x] B5: Add `pdfjs-dist` and `@napi-rs/canvas` at exact versions (P-5). Write the `brochure-files` upload hook: read the page count, render page one with pdfjs, make a JPEG with sharp, and store it on `media`. A failure rejects the upload with a clear message. FR-BR-3 · owner: `payload-expert` · check: int test with a fixture PDF (page count is right, a cover is made); a broken PDF is rejected
- [x] B6: Covers and versions:
  - `useCoverFromPdf` (FR-BR-4);
  - collection `brochure-versions`;
  - a publish with a new file creates version n+1, reads the stored file back, then switches the live file in one transaction (FR-BR-5).

  · check: int test (v1 → v2, v1 is kept, requests keep their version)
- [x] B7: "Requests: <brochure>" panel with Export CSV for one brochure and for all. Both check `brochureRequests.export`. · check: int test (403 without the permission)
- [x] B8: Testimonials (written):
  - the global `testimonial-order` (drafts) holds the order;
  - list view "Order on the site": ↑ ↓, Save order, Publish order, Discard order changes;
  - "Add a written testimonial";
  - the edit view as drawn, with confirmations for Archive, Restore and Delete draft.

  The public reads switch to the published order. AD-7, FR-TS-1…4, FR-TS-10 · check: int test (a draft order does not change the public order)
- [x] B9: About › Our partners root view:
  - status bar;
  - warning when a testimonial is in `check`;
  - the "What our customers say" link card;
  - development partner cards (logo, Up, Down, Remove, Add);
  - strategic collaborations (Move up, Move down, Add);
  - "SAMS Pay figure" picker;
  - `partnerOrder`.

  AD-6 · check: `tsc --noEmit`
- [x] B10: `src/lib/access/grid.ts`: map the grid to role + `extraPermissions` and back. Custom roles show as locked boxes. AD-10 · check: unit test, round trip for every combination
- [x] B11: Users & access screen:
  - "People with access" list (initials, name, summary, role pill);
  - person panel (Role, the Content areas grid, Contact data boxes, Discard changes);
  - Remove access with "Yes, remove access", which suspends the user and writes an audit row;
  - "Only administrators can manage users".

  AD-10 · check: `tsc --noEmit`
- [x] B12: Invitations:
  - `accountStatus: 'invited'`;
  - "Invite someone" creates the user with an unusable password, then calls `forgotPassword` with the invitation template;
  - "Pending invitations" with Resend and Cancel;
  - an `afterLogin` hook sets the user to active.

  Mail goes through the email adapter from D1, so build D1 first if it is not done; until then, log to the console. · check: int test (invite → reset token → active)
- [x] B13: Generate migration `admin_design_b`. **Do not apply it.** · check: file exists; the human applies it
- [x] B14: Verify Stage B: every Stage B screen at 1440px light against the artifact; dark at 1440px and 375px; tables stack under 768px. · check: screenshots + differences in Notes
- [x] B15: **Human check of Stage B.** · check: sign-off recorded

## Stage C — Editors with live previews
- [x] C1: `PreviewBridge` and `EditorWithPreview` (client), and the preview routes under `%5Fpreview`. The routes need a session and send `noindex` and `Cache-Control: private, no-store`. FR-PB-13 · owner: `nextjs-expert` · check: int test (signed-out request is refused)
- [x] C2: Product previews:
  - per-product `homepageIntro` group (Heading, Introduction, In practice example);
  - edit view with product tabs and status pills, "Panel text", the computed "Summary", "Example claims" rows (status dot, remove);
  - sticky "Draft preview" ("As it appears in the hero");
  - "Create a preview card".

  AD-2 · check: `tsc --noEmit`
- [x] C3: Preview cards: "Your cards" list beside the editor, "Create a preview", fields as drawn, and the photo chooser (existing or upload). Build `FocalPointPicker`, zoom, and `CropPreview` (16:9 phone crop and desktop). "Button goes to", "Show this card on", Save draft, Publish, Archive. AD-3 · check: `tsc --noEmit`
- [x] C4: Website statistics:
  - tabs Library / Homepage / Product pages / About us;
  - Library grouped by product ("Used in N places", status);
  - editor fields as drawn, with the "Used on" list and "Edit placement";
  - a preview of every section that uses the figure;
  - placement tabs with ↑ ↓ Remove and "Add to section", within the `maxItems` limit.

  AD-4 · check: int test (the slot limit is enforced on the server)
- [x] C5: Generate migration `admin_design_c`. **Do not apply it.** · check: file exists; the human applies it
- [x] C6: Verify Stage C: the three screens against the artifact at 1440px light; dark at 1440px and 375px; the live preview updates while typing and matches the public page. · check: screenshots + Notes
- [x] C7: **Human check of Stage C.** · check: sign-off recorded

## Stage D — Email core and event email
- [x] D1: Email adapter in `src/lib/email/adapter.ts`, registered as `email:`. With no sender configured, it writes an `email-log` row with status `logged` and delivers nothing. Add `EMAIL_FROM` and `EMAIL_TRANSPORT_URL` to `.env.example`, empty, with a comment. FR-EM-8 · owner: `payload-expert` · check: int test (a send in logged mode creates a row, no transport call)
- [x] D2: `email-log` collection; read access needs `registrations.email` or admin. Add the "Send log" panel to the event editor. · check: int test (403 without the permission)
- [x] D3: `src/lib/email/render.ts` fills `{first_name}` and `{event}`. `src/lib/email/ics.ts` writes `TZID`, or `VALUE=DATE` when there are no times. FR-EM-3, FR-EM-6 · check: unit tests (webinar with times; in-person event without times)
- [x] D4: `src/lib/email/schedule.ts` computes the FR-EM-4 offsets and default times in the event's time zone, using 09:00 when there is no time. FR-EM-4/5 · check: unit tests (BST/GMT change; no-time event)
- [x] D5: Event email fields: confirmation subject and body, reminder offsets with defaults by type, reminder body, `meetLink`. `meetLink` is restricted to `events.edit` and kept out of every public query. Panels as drawn. FR-EM-1, FR-EM-7 · check: int test (`meetLink` is absent from public data)
- [x] D6: `email-reminders`:
  - rows are written when a registration is stored, for a published event only;
  - a reschedule deletes pending rows and rewrites them, and leaves sent rows alone;
  - saving a draft schedules nothing.

  FR-EM-2, FR-EM-9 · check: int tests
- [x] D7: Job task `sendDueReminders` on queue `email`. It claims each row with an atomic `UPDATE … WHERE status='pending' RETURNING` inside a transaction. Dev uses `autoRun`; production uses `/api/payload-jobs/run?queue=email` with `CRON_SECRET`. FR-EM-10 · check: int test (two parallel runs send once)
- [x] D8: Send the confirmation email after a registration is stored, with the ICS attached. The webinar email includes the Meet link and the "do not share" line. FR-EV-7, FR-EM-6/7 · check: int test (log row written, ICS attached)
- [x] D9: "Send the new joining link" and "Send a one-off update" endpoints: they need `registrations.email`, show a confirm with the recipient count, and write the log and an audit row. · check: int test (403 without the permission; the count is right)
- [x] D10: Generate migration `admin_design_d`. **Do not apply it.** · check: file exists; the human applies it
- [x] D11: Verify Stage D: the event editor email panels against the artifact at 1440px and 375px; one registration in dev gives log rows for the confirmation and the reminders. · check: screenshots + log rows in Notes
- [x] D12: **Human check of Stage D.** · check: sign-off recorded

## Stage E — SAMS Pay savings calculator
- [x] E1: `src/lib/calculator/formulas.ts` and its unit test with the CA-6 check values: 3,000; 2,358; 500 h; £10,000; 393 h; £7,860; 52 days. · check: `pnpm test:int`
- [x] E2: `currencies.ts` (country list, currency code, symbol and name; suggested currency per country). `email-domain.ts` (exact and subdomain match against the settings list; seed list of free-mail and disposable domains). Q-AD-4 · check: unit tests
- [x] E3: Global `calculator-settings`:
  - benchmark, assumptions and the starting values with min/max;
  - `staffCostRanges` (P-3), seeded GBP 5–60 (20) and INR 100–3,000;
  - `blockedDomains`;
  - help text from plan.md § G;
  - "Using the default settings.", Reset to defaults, Save settings;
  - needs `settings.manage`; audited.

  CA-A3 · check: int test (403 without the permission; audit row written)
- [x] E4: `calculator-codes` collection (hashed code, 10 min expiry, 5 attempts, 60 s resend, no admin read access) and `calculator-enquiries` collection (CA-9 fields, including `settingsSnapshot`). · owner: `payload-expert` · check: `tsc --noEmit`
- [x] E5: Endpoints `code`, `verify`, `demo` (dev only, 404 in production) and `enquiry`. Rate limits as plan.md § G. Results are recomputed on the server. Verification sets a signed HttpOnly cookie for 2 hours. CA-2/3/9, FR-FM-3, Q-AD-2 · check: int tests (expiry, attempt limit, resend wait, blocked domain, no enquiry without verification, demo 404 in production)
- [x] E6: Route `products/[slug]/savings-calculator/page.tsx`:
  - 404 unless `sams-pay`;
  - `generateMetadata` with `noindex` while no sender is set (P-6);
  - breadcrumb and SAMS Pay strip.

  CA-1 · owner: `nextjs-expert` · check: `tsc --noEmit`; `/products/sams-crm/savings-calculator/` returns 404
- [x] E7: `--calc-*` tokens and the `CalculatorAccess` client organism:
  - details form;
  - error summary plus inline errors (P-2);
  - code step with countdown, attempts left, "Use a different email address", "Can't verify your institutional email?";
  - dev-only demo box;
  - wording from plan.md § G.

  CA-2/3 · owner: `theme-css-expert` for CSS · check: `pnpm lint:css`, `tsc --noEmit`
- [x] E8: `CalculatorInputs`, `CountryCombobox`, `CalculatorResults`:
  - sliders and number fields;
  - currency change message, with cost results showing "Enter cost";
  - per-currency ranges from settings;
  - results tiles, dark panel and disclaimers;
  - benchmark box with "What this benchmark means";
  - "The savings don't stop here".

  CA-4/5/6/7 · check: `pnpm lint:css`; the default values show the CA-6 figures
- [x] E9: Buttons:
  - "Request a personalised business case" goes to Contact › Ask a question, with the message, name, work email and institution prefilled (P-4);
  - "Book a SAMS Pay demonstration" goes to the demo form with SAMS Pay;
  - both record `askedFor` on the enquiry.

  CA-8 · check: int test (`askedFor` stored)
- [x] E10: "Unavailable" state when no sender is configured ("temporarily unavailable — contact us"). Links from the SAMS Pay page and For institutions, and the sitemap entry, appear only when a sender is set. P-6, Q-AD-6 · check: unit test (link and sitemap follow the sender setting)
- [x] E11: Calculator Enquiries root view:
  - breadcrumb, header link and intro as drawn;
  - "Qualified enquiries" table with all 15 columns;
  - filters for country, institution and date range;
  - Export CSV of the filtered list;
  - the settings card below;
  - permission keys `calculatorEnquiries.view` and `calculatorEnquiries.export`, which appear in the Users grid.

  AD-12, CA-A1/A2 · check: int test (403 without the keys; the CSV matches the filter)
- [x] E12: Generate migration `admin_design_e`. **Do not apply it.** · check: file exists; the human applies it
- [x] E13: Verify Stage E:
  - the public page at 375px and 1440px against the artifact, in each state (details, errors, code, wrong code, open, INR);
  - the admin screen at 1440px light and dark;
  - one full run in dev with the code read from the send log.

  · check: screenshots + Notes
- [x] E14: **Human check of Stage E.** · check: sign-off recorded

## Stage F — Page builder
- [x] F1: `src/lib/pages/slug.ts`: the reserved list, built-in routes, policy routes, other created pages (drafts and archived included); the error names who holds the slug. FR-PG-8/9/10 · check: unit tests
- [x] F2: `fill.ts` (filled-block rules, hint-line filter), `layout.ts` (switch to full width and back keeps `splitAt`), `refs.ts` (internal targets must be published and not archived). FR-PB-5/6/7/8/9 · check: unit tests
- [x] F3: `pages` collection (drafts) with hero, sections and the seven blocks, starters copied from `page-builder.js`, `archived`, `everPublished`, `replacementOf`. Publishing runs the `refs` check. FR-PB-1…4, FR-PG-2 · owner: `payload-expert` · check: `tsc --noEmit`
- [x] F4: Lifecycle endpoints, all administrator only and audited:
  - remove a draft (409 if it was ever published, 403 for an editor);
  - archive and restore;
  - create a replacement;
  - publish a replacement (copy into the original as a new version, keep the URL and ID, clear archived, delete the replacement).

  Editors may save a replacement but not publish it. Built-in pages are refused. FR-PG-1, FR-PG-3…7, FR-AC-7 · check: int tests for each case
- [x] F5: `PageRenderer` organism used by both the public route `src/app/(site)/[slug]/page.tsx` and `/_preview/page/[id]`. Unfilled blocks and hidden sections never render. FR-PB-7, FR-PB-13 · owner: `nextjs-expert` · check: int test (the same output from both paths)
- [x] F6: Archived pages answer 410. First read `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md`. Then add `src/proxy.ts`, which rewrites archived slugs to the `/_gone` route handler (status 410), using a cached lookup tagged `pages`. FR-PG-4 · check: int/e2e (an archived slug returns 410, never 404)
- [x] F7: Pages root view: built-in and created pages, link, where it is linked from, status, Edit; "Show archived pages"; "Create a page" with the starter choice. AD-5 · check: `tsc --noEmit`
- [x] F8: Page editor view:
  - status bar (Save draft, Publish, View page, Archive, Restore, Replace at this link);
  - Hero (thumbnails, upload, focal point, zoom, "Use the page's own photo and crop", headline and copy);
  - Optional sections;
  - `SectionBuilder` and `BlockEditor` (↑ ↓ Duplicate Remove, layout, background, ← Left / Right →, Add block, Add section, agenda days and sessions, speakers, Add a statistic);
  - Desktop / Mobile preview.

  AD-5 · check: `tsc --noEmit`
- [x] F9: Generate migration `admin_design_f`. **Do not apply it.** · check: file exists; the human applies it
- [x] F10: Verify Stage F: the Pages list and editor against the artifact at 1440px light and dark; at 375px; a page made from each starter and published, archived (410), restored, replaced. · check: screenshots + Notes
- [x] F11: **Human check of Stage F.** · check: sign-off recorded

## Stage G — Video testimonials (YouTube links only; changed 2026-12-20)
- [x] G1: `src/lib/testimonials/youtube.ts`: parse watch, youtu.be, shorts and embed links to an 11-character ID; reject everything else. Build the nocookie embed URL and the thumbnail URL. FR-TS-7 · check: unit tests (each link form; Vimeo and random URLs rejected)
- [x] G2: `testimonials` fields: `type`, `youtubeUrl` → `youtubeId` (hook), optional `speakerName`, `speakerRole`, `duration` (m:ss), optional `cover` (jpeg/png/webp), `coverAlt`, `transcript` (textarea, as drawn), `captionsOnYouTube`; `quote` optional for a video. No video or `.vtt` upload. FR-TS-5 (as changed) · owner: `payload-expert` · check: int test (a bad link is refused with "Paste a YouTube link")
- [x] G3: Publish gate: a video testimonial needs a `youtubeId`, `coverAlt`, a transcript and `captionsOnYouTube` ticked; the message names each missing item. FR-TS-8 (as changed) · check: int test
- [x] G4: CSP (human, 2026-12-20: frame-only): header `Content-Security-Policy: frame-src 'self' https://www.youtube-nocookie.com` on every route in `next.config.ts`. Add `i.ytimg.com` to `images.remotePatterns`. FR-TS-7 · check: `curl -I` shows the header; admin previews still load
- [x] G5: `VideoTestimonial` molecule: cover (uploaded, else YouTube thumbnail) and play button first; the iframe (`autoplay=1&cc_load_policy=1&rel=0`) is inserted only on press; transcript disclosure; "This video is no longer available" when YouTube reports the video gone. FR-TS-9 · check: e2e (no youtube-nocookie request before the press)
- [x] G5b: Public placement (human, 2026-12-20: both): a "Video testimonials" block in About › Our partners above the written quotes, and the new page `/what-our-partners-say/` as drawn (videos, then written quotes, then "Want to talk to one of our partners?" with Book a demo); `generateMetadata`, sitemap entry, admin "View What our Partners Say ↗" now resolves. FR-TS-1 · owner: `nextjs-expert` · check: `/what-our-partners-say/` HTTP 200; int test (both read the same published rows)
- [x] G6: Editor: "Add a video testimonial" opens with `type: video`. A "YouTube link" field shows the video title and thumbnail once valid (server oEmbed). Cover, alt text, transcript and the captions checkbox are laid out in the design's style. AD-7 · check: `tsc --noEmit`
- [x] G7: Generate migration `admin_design_g`. **Do not apply it.** · check: file exists; the human applies it
- [x] G8: Verify Stage G: the editor and the public player at 375px and 1440px. · check: screenshots + Notes
- [ ] G9: **Human check of Stage G.** · check: sign-off recorded

## Stage H — Help and full verification
- [ ] H1: Help screen restyled to `Admin-Help.dc.html`: search, suggested searches, "N guides in N areas", "Browse by area" with counts, guide on the right. AD-11 · check: `tsc --noEmit`
- [ ] H2: A guide for every feature in this spec: homepage feature, product previews, preview cards, statistics, pages and the page builder, partners, testimonials (written and video), events and email, brochures (covers, versions), users and invitations, View as, calculator enquiries and settings. Every "Help with this screen" link resolves. Verify 7 · check: unit test (every screen's guide id exists)
- [ ] H3: Spec 16 upgrade guards: extend the admin variable test to the new CSS, and re-take the reference screenshots for the new screens (light and dark at 1440px). Verify 8 · check: `pnpm test:admin-visual`
- [ ] H4: `pnpm lint:css`, `pnpm lint`, `tsc --noEmit`, `pnpm test:int`, `pnpm build` all pass. Verify 1 · check: commands and results in Notes
- [ ] H5: Every screen AD-1 … AD-13, light at 1440px, side by side with its artboard. Remaining differences are fixed or approved by the human. Verify 2 · check: screenshots + list
- [ ] H6: Dark at 1440px and 375px on every screen: no sideways scroll, AA contrast spot checks. Verify 3 · check: screenshots + Notes
- [ ] H7: Role checks, done by the human signed in: Administrator, a Content editor with mixed levels, and a user with Brochures only. Each sees and can do only what the grid allows, and direct API calls outside it return 403. Verify 4 · check: human record (who, date)
- [ ] H8: Confirm the unit and integration tests from Verify 5–6 are all present and passing. · check: list in Notes
- [ ] H9: `spec-reviewer` pass, then ask the human for Gate 5. · check: no failures

## Notes

### A1 — Payload 3.95.0 view slot props (checked 2026-12-18)
Verified via `node_modules/@payloadcms/ui/dist/elements/RenderServerComponent/index.js`, `node_modules/payload/dist/...`, and `node_modules/@payloadcms/next/dist/...`:
- **RSC vs Client boundary:** RSC receives `{ ...clientProps, ...serverProps, ...component.serverProps, ...component.clientProps }`. Client components receive only `{ ...clientProps, ...component.clientProps }`.
- **Base `ServerProps`** (`payload/dist/config/types.d.ts` L317–333): `{ documentSubViewType?, i18n, id?, locale?, params?, payload, permissions?, searchParams?, user?, viewType?, visibleEntities? }`.
- **`collections.<slug>.admin.components.views.list.Component`:** `ListViewServerProps` (`payload/dist/admin/views/list.d.ts`). Runtime (`@payloadcms/next/dist/views/List/index.js` L274–342) wraps in `DefaultTemplate` + `ListQueryProvider` and passes `serverProps` `{ collectionConfig, data, i18n, limit, listPreferences, listSearchableFields, locale, params, payload, permissions, searchParams, user }` (`req`, `initPageResult`, `visibleEntities`, `id` are **not** passed) and `clientProps` `{ ...listViewSlots, collectionSlug, columnState, disableBulkDelete, disableBulkEdit, disableQueryPresets, enableRowSelections, hasCreatePermission, hasDeletePermission, hasTrashPermission, listPreferences, newDocumentURL, queryPreset, queryPresetPermissions, renderedFilters, resolvedFilterOptions, Table, viewType }`.
- **`collections.<slug>.admin.components.views.edit.default.Component`:** `DocumentViewServerProps` (`payload/dist/admin/views/document.d.ts`). Runtime (`@payloadcms/next/dist/views/Document/index.js`) wraps in `DefaultTemplate`, `DocumentInfoProvider`, `LivePreviewProvider` with `<DocumentHeader>`. Passes `serverProps` `{ doc, hasPublishedDoc, i18n, initPageResult, locale, params, payload, permissions, routeSegments, searchParams, user, versions }` and `clientProps` `{ formState, ...documentSlots, documentSubViewType, viewType }`. Read `req`, `collectionSlug`/`globalSlug`, `docID` via `initPageResult` on the server or `useDocumentInfo()` on the client.
- **`collections.<slug>.admin.components.views.edit.root.Component`:** Must be under `views.edit.root.Component` (`EditConfigWithRoot` forbids `default`, `versions`, etc.). Intercepts all document sub-routes, hides `<DocumentHeader>` (`showHeader = false`), and receives identical `DocumentViewServerProps`/`DocumentViewClientProps`.
- **Global edit views (`globals.<slug>.admin.components.views.edit.default.Component` and `edit.root.Component`):** Both supported in TS (`payload/dist/globals/config/types.d.ts` L163–169) and at runtime; receive the same `DocumentViewServerProps` with `initPageResult.globalConfig` set.
- **Custom root views (`admin.components.views.<name>.Component`):**
  - `dashboard`: wrapped in `DefaultTemplate` automatically; receives `DashboardViewServerProps` (`{ globalData, Link?, navGroups? } & AdminViewServerPropsOnly`).
  - Custom `<name>` (e.g. `help`, `homepage-feature`): **not** wrapped in `DefaultTemplate`, and `RootPage` (`@payloadcms/next/dist/views/Root/index.js` L125–140) does **not** redirect unauthenticated users when `isCustomAdminView(...)` matches. View must check `initPageResult.req.user` / permissions itself and wrap content in `<DefaultTemplate>`. Receives `AdminViewServerProps` (`clientConfig`, `initPageResult`, `importMap`, `params`, `searchParams`, `viewType`, etc.).
- **`admin.components.header` (`CustomComponent[]`):** Rendered inside `DefaultTemplate` above nav-toggler and `<Wrapper>`. Receives `serverProps` `{ collectionSlug, docID, globalSlug, i18n, locale, params, payload, permissions, req, searchParams, user }` and `clientProps` `{ documentSubViewType, viewType, visibleEntities }`.
- **`admin.components.Nav` & `beforeNavLinks`:** `Nav` receives the exact same `serverProps`/`clientProps` as `header`. Replacing `Nav` replaces `DefaultNav` completely, so `beforeNavLinks` does not run unless rendered manually (`beforeNavLinks` normally gets `serverProps` `{ i18n, locale, params, payload, permissions, searchParams, user }` and `clientProps` `{ documentSubViewType, viewType }`).

### A2 — `--admin-*` tokens & WCAG 2.2 AA contrast (`src/styles/theme.css`, `pnpm lint:css` pass)
| Token pair | Light (fg / bg) | Light ratio | Dark (fg / bg) | Dark ratio |
| --- | --- | --- | --- | --- |
| `--admin-text` / `--admin-card-bg` | `#162C35` / `#FFFFFF` | 14.52:1 | `#E7EFF2` / `#12252D` | 13.58:1 |
| `--admin-text-muted` / `--admin-card-bg` | `#4A5F68` / `#FFFFFF` | 6.71:1 | `#92A6AF` / `#12252D` | 6.25:1 |
| `--admin-card-border-hover` / `--admin-card-bg` | `#3A718B` / `#FFFFFF` | 5.36:1 | `#8FB7C9` / `#12252D` | 7.37:1 |
| `--admin-card-accent` / `--admin-card-bg` | `#26495A` / `#FFFFFF` | 9.57:1 | `#6593AA` / `#12252D` | 4.75:1 |
| `--admin-ok-fg` / `--admin-ok-bg` | `#1F6B40` / `#DDF0E4` | 5.46:1 | `#9ED8B2` / `#173A28` | 7.73:1 |
| `--admin-draft-fg` / `--admin-draft-bg` | `#2B4F7A` / `#E3ECF6` | 7.03:1 | `#A8CBEF` / `#183047` | 8.02:1 |
| `--admin-pending-fg` / `--admin-pending-bg` | `#4A5F68` / `#EEF2F4` | 5.96:1 | `#C1D1D8` / `#162C35` | 9.25:1 |
| `--admin-review-fg` / `--admin-review-bg` | `#8A4512` / `#FBE3CF` | 5.78:1 | `#F6C49A` / `#4A2A12` | 8.14:1 |
| `--admin-scheduled-fg` / `--admin-scheduled-bg` | `#2C5568` / `#E7EFF2` | 6.92:1 | `#B5D0DC` / `#1C3844` | 7.67:1 |
| `--admin-archived-fg` / `--admin-archived-bg` | `#4A5F68` / `#EEF2F4` | 5.96:1 | `#C1D1D8` / `#162C35` | 9.25:1 |
| `--admin-alert-fg` / `--admin-alert-bg` | `#A3361F` / `#FBE8E4` | 5.72:1 | `#F5AE9E` / `#4A1E16` | 7.68:1 |
| `--admin-alert-border` / `--admin-alert-bg` | `#E2B9A9` / `#FBE8E4` | 1.54:1 (decorative edge) | `#C76B58` / `#4A1E16` | 3.81:1 |
| `--admin-table-head-fg` / `--admin-card-bg` | `#4A5F68` / `#FFFFFF` | 6.71:1 | `#92A6AF` / `#12252D` | 6.25:1 |
| `--admin-text` / `--admin-table-row-selected-bg` | `#162C35` / `#F2F8FA` | 13.55:1 | `#E7EFF2` / `#1C3844` | 10.62:1 |
| `--admin-chip-fg` / `--admin-chip-bg` | `#2C5568` / `#FFFFFF` | 8.06:1 | `#E7EFF2` / `#12252D` | 13.58:1 |
| `--admin-chip-active-fg` / `--admin-chip-active-bg` | `#FFFFFF` / `#2C5568` | 8.06:1 | `#0A181E` / `#8FB7C9` | 8.43:1 |
| `--admin-tab-fg` / `--admin-bg` | `#4A5F68` / `#FFFFFF` | 6.71:1 | `#92A6AF` / `#0E1F26` | 6.68:1 |
| `--admin-tab-active-fg` / `--admin-bg` | `#162C35` / `#FFFFFF` | 14.52:1 | `#F4F7F8` / `#0E1F26` | 15.71:1 |
| `--admin-tab-underline` / `--admin-bg` | `#2C5568` / `#FFFFFF` | 8.06:1 | `#8FB7C9` / `#0E1F26` | 7.88:1 |
| `--admin-locked-fg` / `--admin-locked-bg` | `#4A5F68` / `#F4F7F8` | 6.24:1 | `#9FB3BC` / `#162C35` | 6.67:1 |
| `--admin-banner-demo-fg` / `--admin-banner-demo-bg` | `#8A4512` / `#FBE3CF` | 5.78:1 | `#F6C49A` / `#4A2A12` | 8.14:1 |
| `--admin-banner-viewas-fg` / `--admin-banner-viewas-bg` | `#162C35` / `#E7EFF2` | 12.47:1 | `#F4F7F8` / `#1C3844` | 11.49:1 |
| `--admin-switcher-fg` / `--admin-switcher-bg` | `#162C35` / `#FFFFFF` | 14.52:1 | `#E7EFF2` / `#0E1F26` | 14.51:1 |
| `--admin-switcher-active-fg` / `--admin-switcher-active-bg` | `#162C35` / `#E7EFF2` | 12.47:1 | `#F4F7F8` / `#1C3844` | 11.49:1 |

### A3 — Shared atoms & molecules (2026-12-18)
- Atoms (`src/payload/admin/atoms/`): `Pill`, `Button`, `StatusDot` + `src/styles/admin/atoms.css`.
- Molecules (`src/payload/admin/molecules/`): `StatusBar`, `FieldCard`, `FilterChips`, `Tabs`, `ReorderList`, `DataTable`, `EmptyState` + `src/styles/admin/molecules.css` (imported by `src/styles/admin.css`).
- `pnpm lint:css` exit 0; `npx tsc --noEmit` exit 0.

### A4–A12 — Shell, Overview, Homepage feature & Stage A migration (2026-12-18)
- **A4:** `src/lib/admin/header.ts`, `src/payload/admin/organisms/AdminHeader.tsx` (`admin.components.header`), `src/styles/admin/shell.css`. `buildHeaderState({ nodeEnv: 'production' }).showDemo === false` verified in `admin-ui.int.spec.ts`.
- **A5:** `src/lib/admin/nav.ts` (AD-S2 + P-7 placement + `canReadNavKey`), `src/payload/admin/Nav/Nav.tsx`, `src/payload/admin/organisms/NavPagesToggle.tsx`. All collections/globals accounted for in `admin-ui.int.spec.ts`.
- **A6:** `src/lib/admin/viewAs.ts`, `src/lib/admin/viewAsServer.ts`, `src/payload/endpoints/viewAs.ts` (`POST /api/admin/view-as`), `ViewAsBanner.tsx`, `ViewAsMenu.tsx`, `beforeOperation` guards in `src/payload/admin/applyAdminUi.ts`. 403 non-admin endpoint test and 403 write-guard test pass in `admin-ui.int.spec.ts`.
- **A7:** `src/payload/admin/organisms/AdminPageHeader.tsx`.
- **A8:** `src/lib/admin/overview.ts`, `src/payload/admin/Overview/Overview.tsx`, `src/styles/admin/overview.css` (four shortcuts with live `homepage-feature` pill, Shared site content card, Needs attention, Recent changes table with `DataTable`).
- **A9:** `src/payload/globals/HomepageFeature.ts`, `src/lib/home/featured.ts` (P-1 rule: next upcoming featured event else editor fallback), `src/lib/home/featured-data.ts`, `src/components/molecules/FeatureLink/FeatureLink.tsx`, `src/app/(site)/page.tsx`, `tests/int/featured.int.spec.ts` (6/6 pass).
- **A10:** `src/payload/admin/views/HomepageFeatureView.tsx`, `HomepageFeatureClient.tsx`, `src/app/(site)/%5Fpreview/homepage-feature/page.tsx`, `src/styles/admin/homepage-feature.css`.
- **A11–A12:** `migrations/20261218_123643_admin_design_a.ts` generated via `pnpm payload migrate:create admin_design_a` (not applied); `pnpm generate:importmap` and `pnpm generate:types` exit 0.
- **Checks after final edit (2026-12-18):**
  - `pnpm lint:css` exit 0
  - `npx eslint src tests` exit 0 (0 errors; 3 pre-existing unused-arg warnings in `tests/e2e/`)
  - `npx tsc --noEmit` exit 0
  - `npx vitest run --config ./vitest.config.mts tests/int/admin-ui.int.spec.ts tests/int/admin-theme-vars.int.spec.ts tests/int/featured.int.spec.ts` — 3 files, 33 tests pass.
  - Full `pnpm test:int` earlier pass: 15/16 suites (201 tests) pass; `tests/int/api.int.spec.ts` failed with `ECONNREFUSED 127.0.0.1:5434` (no Postgres running inside sandbox).

### A13 — Stage A browser verification (2026-12-18)
Verified on `http://localhost:3000` (signed in as `admin@sams-admin.com`):
- **`/admin/` at `1440x900` (Light):** Header (logo, "Website admin", "Demo" pill, orange rule, "View website ↗"), dev-only demo banner, fixed left sidebar (`Overview`, `Website content`, `Pages` toggle, `Enquiries`, `Administration`, `Support`, `Signed in as`, `View as`), 4 shortcuts (live `Draft` pill on Homepage feature), `Needs attention`, `Shared site content`, and `Recent changes` table. Body width `1425px <= 1440px` (no overflow). Screenshot: `/home/omirahman/.gemini/antigravity/brain/22216890-fc41-49a2-85a5-23bd5c07ce49/browser_sandbox/screenshots/step_73_shot_1.png`.
- **`/admin/homepage-feature/` at `1440x900` (Light — P-9 approval screenshot):** Header link `"View live site ↗"`, breadcrumb, H1 `"Homepage feature"`, `"Help with this screen"`, sticky `StatusBar`, `Upcoming events` card, `Fallback` card, and isolated `<FeatureLink>` card preview iframe (`/_preview/homepage-feature`, `337.95px × 364px`, card `338px × 312.36px`, zero clipping/scrollbar). Body width `1425px <= 1440px`. Screenshot: `/home/omirahman/.gemini/antigravity/brain/22216890-fc41-49a2-85a5-23bd5c07ce49/browser_sandbox/screenshots/step_107_shot_1.png`.
- **`/admin/` & `/admin/homepage-feature/` at `1440x900` (Dark via `/admin/account/`):** Readable contrast across dark cards, callouts, and pills; body width `1425px <= 1440px`. Screenshots: `step_83_shot_1.png`, `step_83_shot_2.png` under `/home/omirahman/.gemini/antigravity/brain/22216890-fc41-49a2-85a5-23bd5c07ce49/browser_sandbox/screenshots/`.
- **`/admin/` & `/admin/homepage-feature/` at `375x812` (Dark):** Single-row mobile header (`51.45px`, no wrapping), hamburger drawer (`View … ↗` inside footer, `Pages` expand works, `View as` tested & `Stop` exits preview), compact stacked `Recent changes` table pills (`width=60.05px`), `StatusBar` pinned at bottom (`y=698`, `342×105px`), body width `360px <= 375px` (no horizontal overflow). Screenshots: `step_83_shot_3.png`, `step_83_shot_4.png`, `step_93_shot_1.png`, `step_56_shot_3.png`.
- **Differences from artboards (`Admin.dc.html` / `AdminNav.dc.html`) — intentional per spec/plan:**
  1. Dev demo banner text reads *"Development build: sign-in is still required."* (`Q-AD-1`).
  2. Sidebar includes `Enquiries` (`Contact submissions`, `SAMS CRM trials`), `Roles`, `Media`, `Site settings`, `Navigation`, `Audit log`, and `Account & theme` (`P-7`).
  3. Sidebar footer uses `"View as"` role preview buttons (`Q-AD-1`) instead of demo user switching; in a `900px` viewport height the bottom of the `View as` list extends near the fold (scrollable inside the sidebar).
  4. Overview keeps `"Needs attention"` cards below the shortcuts (`Q-AD-7`), `"Shared site content"` reports the real last publish from `audit-log` (`Q-AD-3`), and `"Recent changes"` shows real audit rows with no sample note (`AD-1`).
  5. `"Update homepage feature"` shortcut is active with a live status pill (`AD-13`, `Q-AD-8`), and `/admin/homepage-feature/` uses the drawn patterns with an isolated public-component preview iframe (`P-9`).
- **Pending A14:** Human check and sign-off of Stage A (including **P-9** approval of `Homepage feature`).

### A14 — Stage A human check (2026-12-18)
- Approved by human ("Go for stage B", 2026-12-18), including P-9 Homepage feature screen.

### B1–B13 — Stage B list screens & migration (2026-12-18)
- **B1–B3 (Events & shared Lexical factory):** `EventsListView.tsx`, `EventsListClient.tsx`, `EventsEditView.tsx`, `EventsEditClient.tsx`, `src/styles/admin/events.css`, `src/lib/richtext/paste.ts`, `src/payload/fields/richText.ts`, `tests/int/richtext.int.spec.ts` (5/5 pass).
- **B4–B7 (Brochures unified view, PDF cover rendering, versions, CSV exports):**
  - Pinned exact `pdfjs-dist@6.5.438` and `@napi-rs/canvas@1.2.1` + `serverExternalPackages` in `next.config.ts`.
  - `src/lib/brochures/renderCover.ts`, `src/payload/collections/BrochureFiles.ts`, `src/payload/collections/BrochureVersions.ts`, `src/payload/collections/Brochures.ts` (`useCoverFromPdf`, `pageOneCover`, `syncCoverAndPublishVersion`, `recordPublishedBrochureVersion`), `src/payload/endpoints/exportCsv.ts` (`?brochure=<uuid>`).
  - `src/payload/admin/views/BrochuresView.tsx`, `BrochuresClient.tsx`, `src/styles/admin/brochures.css`.
  - `tests/int/brochures-stage-b.int.spec.ts` (5/5 pass: 640px JPEG cover + `pageCount`, broken buffer rejection, auto/custom cover preference, `v1 -> v2` version switch keeping `brochure-versions`, 403 export guard + `?brochure=` filter).
- **B8 (Testimonials written + draft order):** `src/payload/globals/TestimonialOrder.ts`, `src/lib/testimonials.ts` (`sortQuotesByOrder`, published order read), `src/payload/collections/Testimonials.ts`, `TestimonialsView.tsx`, `TestimonialsClient.tsx`, `src/styles/admin/testimonials.css`, `tests/int/testimonials-order.int.spec.ts` (3/3 pass).
- **B9 (About › Our partners):** `src/payload/collections/Organisations.ts` (`partnerOrder`), `src/payload/admin/views/AboutPartnersView.tsx`, `AboutPartnersClient.tsx`, `src/styles/admin/partners.css`, wired at `/admin/about-partners`.
- **B10–B12 (Access grid, Users & access, Invitations):** `src/lib/access/grid.ts`, `src/payload/endpoints/usersInvite.ts`, `src/payload/collections/Users.ts` (`accountStatus: 'invited'`, `refuseSuspendedLogin`, `activateInvitedOnLogin`), `UsersAccessView.tsx`, `UsersAccessClient.tsx`, `src/styles/admin/users-access.css`, `tests/int/access-grid.int.spec.ts` (3/3 pass, all 81 area combos + flags + custom role lock) & `tests/int/users-invite.int.spec.ts` (3/3 pass).
- **B13:** Generated `migrations/20261218_142848_admin_design_b.ts` via `pnpm payload migrate:create admin_design_b` (applied by human 2026-12-18); ran `pnpm generate:importmap` and `pnpm generate:types`.
- **Checks after final edit (2026-12-18):**
  - `npx eslint src tests` — exit 0 (0 errors; 3 pre-existing warnings in `tests/e2e/`).
  - `npx tsc --noEmit` — exit 0.
  - `pnpm lint:css` — exit 0.
  - `npx vitest run --config ./vitest.config.mts tests/int/access-grid.int.spec.ts tests/int/users-invite.int.spec.ts tests/int/testimonials-order.int.spec.ts tests/int/brochures-stage-b.int.spec.ts tests/int/brochures.int.spec.ts tests/int/richtext.int.spec.ts tests/int/admin-ui.int.spec.ts tests/int/admin-theme-vars.int.spec.ts tests/int/featured.int.spec.ts` — 9 files, 57 tests pass.

### B14 — Stage B browser verification (2026-12-18)
Verified on `http://localhost:3000/admin` (signed in as `admin@sams-admin.com`, `22216890-fc41-49a2-85a5-23bd5c07ce49`):
- **`1440×900` Light (`html[data-theme="light"]`, `bodyBox.width = 1425 <= 1440`, zero horizontal overflow):**
  - Events list (`/admin/collections/events/`) & edit (`/admin/collections/events/d9b4a73b-c205-4b23-bf8f-f83dd2654e57/`): filter chips (`All 18`, `Events 16`, `Articles 2`, `Drafts 0`, `Archived 0`), date tiles, StatusBar, tabs (`Details`, `Registrations`, `Tracking links`), rich-text toolbar, right-hand live preview panel. Re-check after `.c-adm-events__item-title` / `__item-slug` `display: block` fix confirmed vertical stacking (`y: 334.05` -> `354.05`). Screenshots: `step_122_shot_1.png`, `step_128_shot_1.png`, `step_128_shot_2.png`, `step_146_shot_2.png`, `step_177_shot_2.png`.
  - Brochures (`/admin/collections/brochures/`): `All brochures` table (5), `+ Create a brochure`, StatusBar, editor fields, PDF/Cover cards, `Requests` panel (`Export CSV`, `Export all`). Screenshots: `step_130_shot_2.png`, `step_132_shot_1.png`.
  - Testimonials (`/admin/collections/testimonials/`): `Order on the site` (`↑` `↓`, Save order, Publish order, Show archived, 8 rows), `+ Add a written testimonial`, row selection opens right-hand editor card + Preview toggle. Screenshots: `step_132_shot_2.png`, `step_138_shot_1.png`, `step_138_shot_2.png`.
  - About › Our partners (`/admin/about-partners/`): sidebar active link, StatusBar, warning banner (`2 testimonials need checking`), `SAMS Pay figure` dropdown (`53,458 — Commission claims recorded` verified after formatting fix), `What our customers say`, Development partners, Strategic collaborations. Screenshots: `step_138_shot_3.png`, `step_146_shot_1.png`, `step_177_shot_1.png`.
  - Users & access (`/admin/collections/users/`): `People with access` (1), `Pending invitations` (0), `+ Invite someone`, `Manage roles`, Role + Content areas radio grid + Contact data / Administration checkboxes. Screenshot: `step_138_shot_4.png`.
- **`1440×900` Dark (`html[data-theme="dark"]`, `bodyBox.width = 1425 <= 1440`):** All 5 screens legible with proper dark surface/card/input/pill contrast. Screenshots: `step_148_shot_1.png`–`step_148_shot_4.png`, `step_150_shot_1.png`, `step_150_shot_2.png`.
- **`375×812` Dark (`bodyBox.width = 360 <= 375`):** All 5 screens fit cleanly with zero horizontal overflow and usable `StatusBar`. Table stacking confirmed under `768px` (`thead` hidden; `.c-adm-table` row 1 `tr` width `314`, 6 `td` cells stacked vertically at distinct `y` offsets on Events `y: 419.8..694.0` and Brochures `y: 342.1..595.7`). Screenshots: `step_155_shot_1.png`–`step_155_shot_6.png` under `/home/omirahman/.gemini/antigravity/brain/22216890-fc41-49a2-85a5-23bd5c07ce49/browser_sandbox/screenshots/`.
- **Differences & uncovered empty-DB states noted:**
  1. Brochure requests table renders `"No requests yet"` empty state because DB currently has `0` brochure requests.
  2. Users & access displays the self-protection banner (hiding `Remove access`) because only the signed-in Administrator exists in DB (`Remove access` / `usersInvite` flows verified in `tests/int/users-invite.int.spec.ts`).
- **Pending B15:** Human check and sign-off of Stage B before advancing to Stage C.

### B15 — Stage B human check (2026-12-18)
- Approved by human ("Start stage c", 2026-12-18).

### C1–C5 — Stage C editors with live previews & migration (2026-12-18)
Picked up a half-finished Stage C from an earlier session (it had 13 `tsc` errors and 7 ESLint errors). Fixed and finished it:
- **C1:** `src/lib/previews/bridge.ts` (`usePreviewBridge` receiver, same-origin `postMessage` only; moved out of `src/payload/admin` because `app` may not import `admin`); `src/payload/admin/organisms/PreviewBridge.tsx` (`PreviewBridgeFrame` sender; no ref writes during render); `EditorWithPreview.tsx`; `src/app/(preview)/` bare layout (`robots: noindex`), `_lib/guard.ts` (404 when signed out or without the right permission), `next.config.ts` headers for `/_preview/:path*` (`X-Robots-Tag: noindex, nofollow`, `Cache-Control: private, no-store`). Test: `tests/int/preview-routes.int.spec.ts` — signed out gives 401, no permission gives 403, and every preview page is guarded and `noindex`. 3/3 pass.
- **C2:** `ProductPreviews` global `homepageIntro` group; `ProductPreviewsView.tsx` / `ProductPreviewsClient.tsx` (product tabs with status pills, Homepage introduction, Panel text, Summary, Example claims, sticky "Draft preview / As it appears in the hero", "Create a preview card"). Page intro now uses the artboard text, including the "Counters" link. The preview frame `/_preview/product-preview/[product]` now renders the public `InAction` organism (FR-PB-13). Before, it used its own copy of the markup. `src/lib/previews/frame.ts` holds the shared payload type. `InAction` reads `homepageIntro`, falling back to the product's own copy.
- **C3:** `PreviewCardsView.tsx` / `PreviewCardsClient.tsx` rebuilt to the drawn layout of `Admin-CustomPreviews.dc.html`:
  - "Your cards" panel with "Create a preview";
  - one editor panel with the drawn fields, hints and placeholder;
  - Body toolbar B / I / • List / 1. List / Link, with the inline "Link address / Apply link / Remove link / Cancel" panel. This is the new `RichTextBar` molecule, and it replaces `window.prompt`;
  - Photo: "Choose an existing photo", "Or upload your own", the recommendation line, alt text, focal point and zoom (`Zoom: 100%`), and "Phone crop (16:9)" with the drawn help text;
  - "Button goes to", with "The page I need doesn’t exist yet" and the "Create a page" / "Open that page" notes;
  - "Show this card on": the homepage checkbox and an "A page" select;
  - status labels and publish problems worded as the artboard's `statusOf` / `problems()`;
  - bottom actions: Discard (new card / changes / card), Save draft, Publish, Archive, Restore;
  - "Preview (Desktop/Mobile)" through `/_preview/preview-card/[id]` (public `PreviewCards`).

  The collection adds `subtitle`, `crop.zoom` and `archived`, and the body uses the shared `richTextField`.
- **C4:** New `StatisticsView.tsx` / `StatisticsClient.tsx`, used as the list view and the edit root of `statistics`.
  - Tabs: Library / Homepage / Product pages / About us, kept in `?view=`.
  - Library grouped by product, with large figure, label, "Used in N places" and status pills.
  - Editor as drawn: Product, Display format, Value with help per format, Shows as, Label, Reporting note, Illustrative, and "Used on" with "Edit placement" / "(chosen in Pages)".
  - Actions: Discard, Save draft, Preview toggle, Publish, Archive (confirm "Archive and remove from these places"), Restore to the library.
  - The Preview panel renders every published section that uses the figure, with the unsaved edits.
  - Placement tabs: status bar (Discard changes / Save draft / Publish), drawn intro text, and per section ↑ ↓ Remove (`ReorderList`), "Add to section" (hidden at the limit, `SLOT_FULL_MESSAGE`), About swap select, "No other published … figures", and "Section preview · <layout>".

  New: `src/lib/statistics/sections.ts` (section groups, copy, layouts, format help) and `src/lib/statistics/admin-data.ts` (loader and public-render inputs). Preview routes `/_preview/statistic/[id]` and the new `/_preview/statistic-slot/[key]` render through `src/app/(preview)/_lib/SlotPreview.tsx`, which uses the organism each page uses: `StatGroup` (homepage), `StatTiles` card (CRM), panel (product pages), list (institutions), and `StatStrip` or `StatTiles` inverse (About). The header link is now "View website ↗", as drawn. Test: `tests/int/statistics-placement-limit.int.spec.ts` runs the `placement-slots.statistics` server `validate`: over the limit is refused with `SLOT_FULL_MESSAGE`, within the limit passes, and another product's figure is refused. 3/3 pass.
- **C5:** `migrations/20261218_170915_admin_design_c.ts` generated with `pnpm payload migrate:create admin_design_c` (applied by human 2026-12-19). It is additive only: `preview_cards.subtitle`, `crop_zoom`, `archived`, and 12 `product_previews.<product>_homepage_intro_*` columns, plus the version tables. `pnpm generate:importmap` (no new imports) and `pnpm generate:types` exit 0.
- Also fixed a Stage B type error in `src/lib/richtext/paste.ts` (`FullLexicalNode.format` is `number | string`), and stripped trailing slashes on `media.url` in [PreviewCardsView.tsx](file:///home/omirahman/office-project/sams-global/src/payload/admin/views/PreviewCardsView.tsx) and [PreviewCardsClient.tsx](file:///home/omirahman/office-project/sams-global/src/payload/admin/views/PreviewCardsClient.tsx) so `/_next/image` resolves `/api/media/file/...` cleanly.
- **Checks after the final edit (2026-12-19):**
  - `pnpm lint:css` exit 0
  - `npx eslint src tests` exit 0 (0 errors; 3 known warnings in `tests/e2e/`)
  - `npx tsc --noEmit` exit 0
  - `npx vitest run --config ./vitest.config.mts tests/int/statistics-placement-limit.int.spec.ts tests/int/preview-routes.int.spec.ts tests/int/statistics.int.spec.ts tests/int/previews.int.spec.ts tests/int/richtext.int.spec.ts tests/int/admin-ui.int.spec.ts tests/int/admin-theme-vars.int.spec.ts tests/int/featured.int.spec.ts` — 8 files, 83 tests pass.

### C6 — Stage C browser verification (2026-12-19)
Verified on `http://localhost:3000/admin` (signed in as `admin@sams-admin.com`, `4f374bf7-7f9e-4875-9818-a510a7da02ae`), without saving or publishing test changes:
- **`1440×900` Light (`html[data-theme="light"]`, `htmlBox.width = 1265 <= 1440`, zero horizontal overflow):**
  - **Product previews (`/admin/globals/product-previews/`):** Verified 4 product tabs with `Published` pills, `Homepage introduction`, `Panel text`, `Summary (computed)`, `Example claims`, and sticky `Draft preview` (`/_preview/product-preview/pay`). Appending `" LIVE TEST"` to `Homepage introduction → Heading` live-updated the preview iframe to `"See which claims need a closer look LIVE TEST"` matching the public `InAction` markup (`Sample data` pill, figures, `"In practice"`); switching to `SAMS CRM` updated both editor and preview.
  - **Preview cards (`/admin/collections/preview-cards/`):** Verified `"Your cards"` left panel + `"Create a preview"`, editor fields + `RichTextBar`, Focal X/Y & Zoom sliders + `"Phone crop (16:9)"`, and Desktop (`552.58×364`) / Mobile (`276.25×364`) preview switching (`/_preview/preview-card/...`). Typing `"Preview Card LIVE CARD"` updated the iframe heading live. After fixing trailing slash on media URLs, selecting `photo-fair-desktop.webp` rendered cleanly in `"Phone crop (16:9)"` (`218.64×122.11px`, HTTP `200`) and `"Preview (Desktop)"` (`508.20×285.86px`, `/_next/image/...` HTTP `200`, zero `500` errors), and focal X/Y/Zoom slider edits updated live.
  - **Website statistics (`/admin/collections/statistics/`):** Verified 4 tabs (`Library`, `Homepage`, `Product pages`, `About us`), Library grouped by product, live `Shows as`, `"Used on"` jump links, and live placed-section preview (`/_preview/statistic/...`). Editing `53,458 Commission claims recorded` (`Value=99999`, `Label=... LIVE STAT`) updated `Shows as` (`99,999`) and all 4 placed section previews live inside the iframe (`About us`, `Homepage`, `For institutions`, `SAMS Pay product page`). Verified `Homepage` / `Product pages` / `About us` placement tabs, `↑`/`↓` reorder updating `Section preview`, and `maxItems` limit message `"This section is full. Remove a figure to add another."` on `Homepage, SAMS Pay`.
- **`1440×900` Dark (`html[data-theme="dark"]`, `htmlBox.width = 1265 <= 1440`):** Clean contrast and zero overflow across all 3 screens.
- **`375×812` Dark (`htmlBox.width = 360 <= 375`):** Zero horizontal overflow across all 3 screens; single-row mobile header (`51.45px`), stacked editor panels and `296px`-wide preview iframes, and usable sticky `StatusBar`.
- **Screenshots (`browser_evidence` / `browser_sandbox`):** `step_22..38`, `step_47..59`, `step_82_shot_1_light-1440-preview-card-phone-crop.png`, `step_82_shot_2_light-1440-preview-card-desktop-photo.png` under `/home/omirahman/.gemini/antigravity/brain/4f374bf7-7f9e-4875-9818-a510a7da02ae/browser_sandbox/screenshots/` (`latest_screenshot` host-verified: `final_step_59.png` and `final_step_82.png`).
- **Pending C7 / Design differences for the human:**

### C7 — Stage C human check (2026-12-19)
- Approved by human ("can you start now stage D tasks", 2026-12-19).
- **Design differences reviewed:**
  1. Preview cards "Details" is drawn with the formatting toolbar. Here it is a plain textarea (one line per row), because the field is stored as lines and rendered as lines (spec 15). Making it rich text needs a schema change and a public render change.
  2. Preview cards keeps the existing "Sort order" field. It is not drawn, but it is the only way to order cards.
  3. "Show this card on → A page" is a single select, as drawn. The model still allows several pages: extra pages on existing cards are kept and listed under the select.
  4. Statistics: the "Illustrative figure" help line is reworded to "Published illustrative figures show with a note that they are illustrative." The drawn line ("…left out of the live-site build") describes the prototype and contradicts FR-ST-5 as changed on 2026-12-14.
  5. Statistics: the drawn page intro, tab and section texts are used as written. In "Published. The homepage now show these figures." the grammar is fixed to "shows".
  6. "Create a page" (Preview cards) links to Built-in pages until the Stage F Pages screen exists.

### Stage D (`D1`–`D10`) (2026-12-19)
- **D1 & `.env.example`:** Added empty `EMAIL_FROM=` and `EMAIL_TRANSPORT_URL=` with comment to `.env.example`, implemented `samsEmailAdapter` in `src/lib/email/adapter.ts`, and wired `email: samsEmailAdapter()` in `src/payload.config.ts`. When unconfigured, sends write to `email-log` with `status: 'logged'` without calling any transport (`FR-EM-8`).
- **D2:** Added `src/payload/collections/EmailLog.ts` (`read: hasPermission('registrations.email')`, immutable via API, `meetLink` field gated by `fieldAccess('registrations.email')`). Registered in `src/payload.config.ts`, `src/lib/admin/nav.ts`, `src/lib/admin/tips.ts`, and `tests/int/admin-ui.int.spec.ts`.
- **D3 & D4:** Added `src/lib/email/render.ts` (`{first_name}` / `{event}` substitution, `Please do not share` webinar notice), `src/lib/email/ics.ts` (`TZID` local datetimes or `VALUE=DATE` when untimed), and `src/lib/email/schedule.ts` (DST-aware timezone conversion across BST/GMT, 09:00 local default when untimed, webinar `['1d', '1h']` / in-person `['1d']` defaults).
- **D5 & Events Emails UI:** Added `meetLink` (`fieldAccess('events.edit')`, webinar-only in UI) and `email` group (`confirmationSubject`, `confirmationBody` richText, `reminderOffsets`, `reminderSubject`, `reminderBody`) to `src/payload/collections/Events.ts` (and kept both omitted from public serializers in `src/lib/events-data.ts`). Built `src/payload/admin/views/EventsEmailPanel.tsx` + styles in `src/styles/admin/events.css` wired from `EventsEditView.tsx` and `EventsEditClient.tsx` (`Emails` tab: Confirmation editor with `RichTextBar`, Scheduled reminders checkboxes with local send times, Preview switcher, Reminder schedule card, Stale joining link alert, One-off update sender with recipient count confirmation, and Send log table).
- **D6 & D7:** Added `src/payload/collections/EmailReminders.ts` and `src/lib/email/reminders.ts` (`scheduleRemindersForRegistration` published-only, `reschedulePendingRemindersForEvent` deleting only `pending` rows and never touching `sent` or drafts; hooked on `Events.afterChange`). Added `src/payload/jobs/sendDueReminders.ts` using atomic `UPDATE … WHERE id IN (… FOR UPDATE SKIP LOCKED) RETURNING` on queue `email` with dev `autoRun` and existing `CRON_SECRET` cron guard.
- **D8 & D9:** Updated `src/app/(site)/events-and-insights/[slug]/actions.ts` (`registerForEvent`) to send confirmation mail with `.ics` attachment (and webinar `meetLink` + notice) and schedule reminders. Added `src/payload/endpoints/eventEmail.ts` (`POST /api/events/:id/send-joining-link` and `POST /api/events/:id/send-update`, gated by `registrations.email` and writing `email-log` + `'email.send'` `audit-log` rows).
- **D10:** Ran `pnpm generate:importmap && pnpm generate:types` (exit 0) and generated `migrations/20261219_172627_admin_design_d.ts` via `pnpm payload migrate:create admin_design_d` (**not applied**).
- **Checks after the final edit (2026-12-19):**
  - `pnpm lint:css` exit 0
  - `npx eslint src tests` exit 0 (0 errors; 3 pre-existing warnings in `tests/e2e/`)
  - `npx tsc --noEmit` exit 0
  - `pnpm exec vitest run tests/int/email-adapter-log.int.spec.ts tests/int/email-core.int.spec.ts tests/int/email-events-reminders.int.spec.ts tests/int/email-delivery-jobs.int.spec.ts tests/int/admin-ui.int.spec.ts tests/int/events.int.spec.ts` — 6 files, 47/47 tests passed.

### D11 — Stage D browser verification & fixes (2026-12-19)
- Migration `migrations/20261219_172627_admin_design_d.ts` applied by human (`pnpm payload migrate`).
- Fixed 3 issues surfaced during live dev verification:
  1. **Payload dev HMR `email` re-binding** ([src/lib/payload.ts](file:///home/omirahman/office-project/sams-global/src/lib/payload.ts), `hooks.afterHotReload` in [src/payload.config.ts](file:///home/omirahman/office-project/sams-global/src/payload.config.ts)): Payload's HMR `reload()` replaces collections/globals without re-initializing `payload.email` / `payload.sendEmail`, which previously kept the pre-Stage-D `consoleEmailAdapter` in a running `pnpm dev` process; re-binding `samsEmailAdapter` ensures `email-log` writes on long-running dev sessions too.
  2. **Unpublish action** ([EventsEditClient.tsx](file:///home/omirahman/office-project/sams-global/src/payload/admin/views/EventsEditClient.tsx)): `Unpublish` now sends `PATCH /api/events/:id` without `?draft=true` so live `_status` transitions to `'draft'` and public listings immediately drop the event.
  3. **Webinar default reminder offsets** ([EventsEditClient.tsx](file:///home/omirahman/office-project/sams-global/src/payload/admin/views/EventsEditClient.tsx)): Switching `Event type` on a new event before manual offset edits updates `email.reminderOffsets` to `defaultReminderOffsets(kind)` (`['1d', '1h']` for webinars).
- Verified on `http://localhost:3000` (`1f381a4c-3abd-4bfa-82dc-eccb4845ec3f`):
  - **Layout & live preview (`Emails` tab on `/admin/collections/events/b71fd58a-0ac3-4a25-b239-d73e97c04bd1/`):**
    - `1440×900` Light & Dark (`htmlBox.width = 1425 <= 1440`, single-row header `45.5px`, single-row tablist `40.875px`, zero clipping or horizontal overflow) and `375×812` Dark (`scrollWidth = 375 <= 375`, stacked cards, legible contrast).
    - Confirmed `Google Meet joining link` visibility is gated to `SAMS webinar`, `Preview` live-updates while typing Confirmation subject, toggles between Confirmation and `Reminder · 1 day before` (`30 Jun 2023, 09:00 BST`), and shows `invite.ics · VALUE=DATE (all-day)`.
  - **Registration → `Send log` & `Reminder schedule` + One-off Update + Unpublish:**
    - Published temporary webinar `Stage D Test Webinar` (`/admin/collections/events/de0f4940-3549-4b82-b9bf-a2ddb5390256/`, `meetLink = https://meet.google.com/abc-defg-hij`), confirmed `meet.google.com` absent from public HTML on `/events-and-insights/stage-d-test-webinar/`.
    - Submitted registration (`Stage D Two <staged.verify2@university.ac.uk>`) → rendered confirmation screen; Event `Emails` tab showed `Reminder schedule` (`1 day before · 29 Sept 2099, 14:00 BST · 2 registrants · 2 pending` and `1 hour before · 30 Sept 2099, 13:00 BST · 2 registrants · 2 pending`) and `Send log` (`19 Dec, 23:39 | Confirmation | staged.verify2@university.ac.uk | https://meet.google.com/abc-defg-hij | logged`).
    - Executed `Send update to 2 registrants` via ConfirmDialog (`Send this update to 2 registrants?` → `POST /api/events/de0f4940-3549-4b82-b9bf-a2ddb5390256/send-update/` HTTP `200`, flash `"Sent update to 2 registrants."`), adding 2 `Update` (`logged`) rows in `Send log`.
    - Clicked **Unpublish** (`Unpublished and returned to Draft.`): confirmed `/events-and-insights/` returned `No events are scheduled right now.` and `/events-and-insights/stage-d-test-webinar/` returned HTTP `404`.
- **Screenshots:** `step_22_shot_1/2.png` (1440 Light), `step_29_shot_1/2.png` (1440 Dark), `step_31_shot_1/2.png` (375 Dark), `step_113_shot_1.png`, `step_115_shot_1.png`, and `final_step_117.png` under `/home/omirahman/.gemini/antigravity/brain/1f381a4c-3abd-4bfa-82dc-eccb4845ec3f/browser_sandbox/screenshots/` (`latest_screenshot` host-verified: `final_step_48.png`, `final_step_99.png`, `final_step_117.png`).
- **D12:** Signed off by human ("go for e", 2026-12-19).

### Stage E (`E1`–`E12`) (2026-12-19)
- **E1 & E2 (`src/lib/calculator/`):** Added `formulas.ts` (CA-6 math verified on 5,000 / 60% / 0 / 10m / £20 / 78.6% / 7.5h → 3,000; 2,358; 500 h; £10,000; 393 h; £7,860; 52 days), `currencies.ts` (countries, currency metadata, GBP £5–£60 / INR ₹100–₹3,000 / fallback 1–10,000), `email-domain.ts` (exact + subdomain blocklist), `session.ts` (HMAC-SHA256 signed 2h HttpOnly cookie + SHA-256 verification code hash), and `settings.ts` (normalization + `"Using the default settings."` detector).
- **E3 & E4 (Schema):** Added `src/payload/globals/CalculatorSettings.ts` (`settings.manage` gated + `'settings.update'` audited), `src/payload/collections/CalculatorCodes.ts` (hashed code, 10m expiry, 5 attempts, 60s resend, `never` API access), and `src/payload/collections/CalculatorEnquiries.ts` (`calculatorEnquiries.view` gated, `settingsSnapshot`, `askedFor`). Added `calculatorEnquiries.view` and `calculatorEnquiries.export` in `src/lib/access/permissions.ts` (`Users` grid "Contact data").
- **E5 (Endpoints):** Added `src/payload/endpoints/calculator.ts` (`POST /api/calculator/code`, `POST /api/calculator/verify`, `POST /api/calculator/demo` returning 404 in production, `POST /api/calculator/enquiry` recomputing results server-side and requiring signed cookie, `GET /api/calculator-enquiries/export` filtered CSV + `'export'` audit, `POST /api/calculator-settings/reset`).
- **E6–E10 (Public Calculator & Links):** Added `--calc-*` tokens in `src/styles/theme.css`, `src/styles/calculator.css`, `CountryCombobox`, `CalculatorAccess`, `CalculatorInputs`, `CalculatorResults`, and `src/app/(site)/products/[slug]/savings-calculator/page.tsx` (404 unless `sams-pay`; `noindex` when sender unset). Wired P-4 prefill (`name`, `email`, `organisation`, `message`) on `ContactRoute.tsx` / `ContactPage.tsx` / `ContactForm.tsx`. Gated sitemap entry (`src/lib/sitemap-data.ts`) and links from SAMS Pay product page & `/institutions/` on `isEmailSenderConfigured()`.
- **E11 (Admin Screen):** Added `CalculatorEnquiriesView.tsx`, `CalculatorEnquiriesClient.tsx`, and `src/styles/admin/calculator.css` (15-column qualified enquiries table, country/institution/date filters, filtered CSV export, settings editor with `"Using the default settings."` badge, Reset to defaults & Save settings). Registered collections, global, endpoints, view, nav & tips.
- **E12 (Types & Migration):** Ran `pnpm generate:importmap && pnpm generate:types` (exit 0) and created `migrations/20261219_174856_admin_design_e.ts` via `pnpm payload migrate:create admin_design_e` (**not applied**).
- **Checks after final edit (2026-12-19):**
  - `pnpm lint:css` exit 0
  - `npx eslint src tests` exit 0 (0 errors; 3 pre-existing warnings in `tests/e2e/`)
  - `npx tsc --noEmit` exit 0
  - `pnpm exec vitest run tests/int/calculator-core.int.spec.ts tests/int/calculator-endpoints.int.spec.ts tests/int/calculator-links-sitemap.int.spec.ts tests/int/access-grid.int.spec.ts tests/int/admin-ui.int.spec.ts tests/int/admin-theme-vars.int.spec.ts tests/int/contact.int.spec.ts` — 7 files, 53/53 tests passed.
### E13 — Stage E browser verification (2026-12-19)
- Migration `migrations/20261219_174856_admin_design_e.ts` applied by human (`pnpm payload migrate`).
- Verified on `http://localhost:3000` (`2acd4f4a-2cf6-40ae-85d0-8f49f499b483`):
  - **Public routes (`1440×900` & `375×812`):**
    - `/products/sams-crm/savings-calculator/` returned HTTP `404`.
    - `/products/sams-pay/savings-calculator/` returned HTTP `200`, breadcrumb `Home / For institutions / SAMS Pay / Savings calculator`, H1 `What does manual commission verification cost your university?`, `STEP 1 · YOUR DETAILS`, `STEP 2 · CALCULATOR` locked preview, `What this benchmark means` disclosure, zero horizontal overflow (`body` width `1425 <= 1440` and `360 <= 375`).
  - **Full verification flow & CA-6 / INR / Business case:**
    - Empty submit showed `"There are 4 problems"` summary + all 4 inline errors; `priya@gmail.com` showed personal-domain rejection `"Enter your work email address, not a personal one"`.
    - Submitting `Dr Priya Shah <priya.shah@northbridge.ac.uk>` reached `"Check your email"` (`5 attempts left`, `60 seconds` countdown); wrong code `000000` showed `"That code isn't right. Check the email and try again."` and `4 attempts left`.
    - Read logged code `820185` from `/api/email-log?sort=-sentAt&limit=5` (`Your SAMS Pay savings calculator code: 820185`), verified it, and unlocked Step 2 displaying CA-6 defaults (`3,000`, `2,358`, `500 h`, `£10,000`, `393 hours`, `£7,860`, `52 working days`), zero horizontal overflow at `375×812`.
    - Switched Country to `India (INR)`: displayed currency-change warning banner and `"Enter cost"` in cost tiles; entering `800` updated costs to `₹400,000` and `₹314,400`.
    - Clicking `"Request a personalised business case"` navigated to `/contact/?type=enquiry&product=sams-pay...` with `Name`, `Work email`, `Institution`, and `Message` prefilled (`P-4`).
  - **Admin `/admin/calculator-enquiries/` & Users grid (`1440×900` Light/Dark, `375×812` Dark):**
    - Verified breadcrumb `SAMS Pay / Commission processing savings calculator`, H1 `Calculator Enquiries`, `"View the calculator"` header link, 15-column `Qualified enquiries` table displaying `Dr Priya Shah` (`priya.shah@northbridge.ac.uk`, `Verified`, `India`, `INR`, `3,000`, `393 h`, `₹314,400`, `Business case`, `78.6%`), and `Calculator settings` with `"Using the default settings."` pill; zero horizontal overflow on desktop and mobile (`360 <= 375`).
    - Verified `/admin/collections/users/` displays `View calculator enquiries (from role)` and `Export calculator enquiries (from role)` checkboxes under `Contact data`.
  - **Screenshots:** `step_14_shot_1.png` (1440 locked), `step_16_shot_1.png` (375 locked), `step_18_shot_1.png` (errors), `step_20_shot_1.png` (wrong code), `step_24_shot_1.png` (1440 open), `step_26_shot_1.png` (375 open), `step_30_shot_1.png` (INR), `step_32_shot_1.png` (contact prefill), `step_39_shot_1.png` (admin 1440 Dark), `step_39_shot_2.png` (admin 375 Dark), `step_43_shot_1.png` (admin 1440 Light), `step_47_shot_1.png` (Users grid) under `/home/omirahman/.gemini/antigravity/brain/2acd4f4a-2cf6-40ae-85d0-8f49f499b483/browser_sandbox/screenshots/` (`latest_screenshot` host-verified: `final_step_47.png`).
- **E14:** Signed off by human ("go for F", 2026-12-19).

### Stage F (`F1`–`F9`) (2026-12-20)
- **F1 & F2 (`src/lib/pages/`):** Added `types.ts`, `slug.ts` (FR-PG-10 reserved slugs, built-in & policy routes, created-page conflicts including drafts & archived naming the holder), `fill.ts` (FR-PB-6/8 filled-block rules & bracketed hint-line stripping), `layout.ts` (FR-PB-5 layout switching preserving `splitAt`), `refs.ts` (FR-PB-9 published non-archived internal link/brochure/statistic validation), and `starters.ts` (4 starters: `blank`, `event`, `launch`, `programme`).
- **F3 & F4 (`src/payload/collections/Pages.ts`, `src/payload/blocks/pageBlocks.ts`, `src/payload/endpoints/pagesLifecycle.ts`):** Added `pages` collection with drafts, hero fields, sections, 7 blocks (`text`, `image`, `button`, `download`, `agenda`, `speakers`, `statistic`), `'page.replace'` in `src/payload/hooks/audit.ts`, `serialize.ts`, and admin-only audited endpoints (`remove-draft`, `archive`, `restore`, `replace`, `publish-replacement`).
- **F5 (`PageRenderer` & routes):** Added `src/components/organisms/PageRenderer/`, `src/lib/pages/load-render.tsx`, public route `src/app/(site)/[slug]/page.tsx`, and live preview route `src/app/(preview)/%5Fpreview/page/[id]/page.tsx` + `PageFrameClient.tsx` over `PreviewBridge` (`channel="page"`).
- **F6 (HTTP 410 for archived pages & sitemap):** Added `src/lib/pages/archived.ts` (`pages`-tagged cached slug lookup), `src/app/(site)/%5Fgone/route.ts` (HTTP 410), `src/proxy.ts` (mapped under `app` in `eslint.config.mjs`), and updated `src/lib/sitemap-data.ts`.
- **F7 & F8 (Admin Pages list & Page builder UI):** Added `PagesListView.tsx`, `PagesListClient.tsx` (built-in + created pages, link, where linked from via navigation & preview cards, status pills, `"Show archived pages"`, starter-based `"Create a page"`), `PagesEditView.tsx`, `PagesEditClient.tsx` (`StatusBar`, lifecycle actions, Hero + photo upload + `FocalPointPicker` + `CropPreview`, `SectionBuilder`, `BlockEditor`, `EditorWithPreview` Desktop/Mobile live iframe), and `src/styles/admin/pages.css` (imported in `src/styles/admin.css`).
- **F9 (Wiring & migration):** Registered `Pages` in `src/payload.config.ts`, updated `src/lib/admin/nav.ts`, `src/payload/admin/Nav/Nav.tsx`, `src/lib/admin/tips.ts`, `src/lib/admin/overview.ts`, and `tests/int/admin-ui.int.spec.ts`. Ran `pnpm generate:importmap && pnpm generate:types` (exit 0) and created `migrations/20261219_182641_admin_design_f.ts` via `pnpm payload migrate:create admin_design_f`.

### F10 — Stage F browser verification & fixes (2026-12-20)
- Migration `migrations/20261219_182641_admin_design_f.ts` applied by human (`pnpm payload migrate`).
- Fixes caught & applied during F10 browser verification:
  - Removed `admin.hidden: true` on `Pages` (`src/payload/collections/Pages.ts`) so `/admin/collections/pages/` serves HTTP `200` (was `404`), and pointed Overview `"Edit website copy"` to `/admin/collections/pages` (`src/lib/admin/overview.ts`).
  - Rendered `Save draft`, preview toggle, and `Publish` inside `StatusBar`'s `actions` prop in `PagesEditClient.tsx` (passing `actions` overrode `StatusBar` defaults).
  - Renamed private App Router folder `src/app/(site)/_gone` -> `src/app/(site)/%5Fgone/route.ts` so `src/proxy.ts` rewrites to `/_gone` answer **HTTP 410 Gone** instead of 404.
  - Updated `publishReplacementHandler` (`src/payload/endpoints/pagesLifecycle.ts`) to strip nested section/block `id`s via `stripNestedIds` when replacing the original page, fixing HTTP 400 `"The following field is invalid: id"`.
- Verified on `http://localhost:3000` (`8b392e33-88ee-456b-846f-0022c92eb119`):
  - **Pages list (`/admin/collections/pages/`):** HTTP `200`, all 12 built-in pages with links, `"Linked from"`, status pills, `Edit`; `"Show archived pages"` toggle; all 4 starters + live slug conflict rejection on `"About"`; zero horizontal overflow at `1440×900` Light/Dark (`htmlBox.width = 1425 <= 1440`) and `375×812` Dark (`360 <= 375`).
  - **Page Builder & all 4 starters (`f10-blank-test`, `f10-event-test`, `f10-launch-test`, `f10-prog-test`):** All created, edited (`Hero` + `"Use the page's own photo and crop"` + `FocalPointPicker`/`CropPreview`, `SectionBuilder`/`BlockEditor` with layout/bg, column moves, Agenda/Speakers/Statistic/Text, Desktop/Mobile live iframe updates), saved, published (`Save draft` / `Publish` / `Remove draft`), and verified live at `/<slug>/` (HTTP `200`, unfilled `[placeholder]` blocks hidden, zero overflow at `1440×900` and `375×812`).
  - **Lifecycle (`f10-launch-test`):** `Archive` -> `/f10-launch-test/` returned **HTTP 410** (`"This page has been archived..."`, also confirmed with `curl -i` alongside `/_gone/`); `Restore` -> republished; `Replace at this link` (Event starter) -> edited `"Replacement Headline Live"` -> `Save draft` -> `Publish replacement` (`POST .../publish-replacement/` HTTP `200`) -> redirected back to original ID and rendered `"Replacement Headline Live"` live at `/f10-launch-test/`. Re-archived temporary `f10-*` pages cleanly.
- **Checks after final edit (2026-12-20):**
  - `pnpm lint:css` exit 0
  - `npx eslint src tests` exit 0 (0 errors; 6 warnings — 3 `no-img-element` in `PageRenderer.tsx`, 3 pre-existing unused-vars in `tests/e2e/`)
  - `npx tsc --noEmit` exit 0
  - `pnpm exec vitest run tests/int/pages-rules.int.spec.ts tests/int/pages-lifecycle.int.spec.ts tests/int/pages-renderer.int.spec.ts tests/int/pages-archived-410.int.spec.ts tests/int/admin-ui.int.spec.ts tests/int/admin-theme-vars.int.spec.ts` — 6 files, 38/38 passed.
- **Screenshots:** `step_65.png`, `step_71_shot_1_pages-list-1440-dark.png`, `step_71_shot_2_pages-list-375-dark.png`, `step_108_shot_1_page-builder-1440-dark.png`, `step_114_shot_1_page-builder-1440-light.png`, `step_135_shot_1/2.png`, `step_137_shot_1.png`, `step_139_shot_1.png`, `step_141_shot_1.png`, `step_186_shot_1.png` (410), `step_200_shot_1/2.png` (replacement live), `step_202.png` under `/home/omirahman/.gemini/antigravity/brain/8b392e33-88ee-456b-846f-0022c92eb119/browser_sandbox/screenshots/` (`latest_screenshot` host-verified: `final_step_202.png`).
- **Pending F11:** Human check & sign-off for Stage F.

### F11 — Stage F human check (2026-12-20)
- Signed off by human ("Signed off, start G", 2026-12-20).
- G4 answer (human, 2026-12-20): frame-only CSP, site-wide header `Content-Security-Policy: frame-src 'self' https://www.youtube-nocookie.com`.

### Stage G (`G1`–`G7`) (2026-12-20)
- **G1:** `src/lib/testimonials/youtube.ts`: `parseYouTubeId` takes https watch, youtu.be, Shorts, Live and embed links (also on youtube-nocookie.com) and returns the 11-character ID. It refuses http, Vimeo, look-alike hosts, channel links and short IDs. Also `youtubeEmbedUrl` (`autoplay=1&cc_load_policy=1&rel=0&modestbranding=1`, nocookie), `youtubeThumbnailUrl`, `youtubeWatchUrl` and `normaliseDuration`. Test: `tests/int/testimonials-youtube.int.spec.ts`, 23/23 pass.
- **G2:** New fields in `src/payload/collections/Testimonials.ts`:
  - `type` (quote / video, default quote), `speakerName`, `speakerRole`, `youtubeUrl`, `youtubeId` (read-only, indexed), `duration`;
  - `cover`: upload to `media`, with `filterOptions` set to jpeg/png/webp;
  - `coverAlt`, `transcript` (textarea, as drawn), `captionsOnYouTube`.

  The `deriveYouTubeId` `beforeValidate` hook stores the ID. On every save, drafts included, it refuses a bad link with "Paste a YouTube link" and a bad length with `DURATION_ERROR`. `quote` is no longer required by the schema; `enforceVideoBeforePublish` still requires it for a written quote. The seed sets `type: 'quote'`. `src/lib/testimonials/routes.ts` holds the page path.
- **G3:** `videoPublishProblems` / `videoPublishMessage`. When `_status: 'published'`, a video needs a YouTube link, cover alt text, a transcript and the captions confirmation. The message names each missing item. Test: `tests/int/testimonials-video.int.spec.ts`, 9/9 pass.
- **G4:** `next.config.ts` sends `Content-Security-Policy: frame-src 'self' https://www.youtube-nocookie.com` on `/:path*`, and `images.remotePatterns` now allows `https://i.ytimg.com/vi/**`. `curl -D -` on the dev server (2026-12-20) shows the header on `/` (200), `/contact/` (200) and `/admin/login/` (200), and on `/about/` and `/what-our-partners-say/`, which return 500 until migration `g` is applied. The admin preview iframes are same-origin, so `'self'` keeps them working. Re-check them in G8.
- **G5 (built; the browser network check is in G8):**
  - `src/components/molecules/VideoTestimonial/` (client; listed in plan § Client components).
  - Before the press: cover (the uploaded cover, else the YouTube thumbnail through `next/image`) and a play button reading "2:14 · Play video", with `aria-label` "Play video: <institution>, <speaker>". The iframe is added only on press.
  - Under the player: "Read the transcript" disclosure (`white-space: pre-line`) and "Plays from YouTube. Watch on YouTube (opens in a new tab)".
  - When YouTube oEmbed answers 400/401/403/404, the card shows "This video is no longer available". This comes from `src/lib/testimonials/availability.ts`, which builds the request from the ID only and caches it for a day; a network failure counts as available.
  - Tokens `--video-*` added in `theme.css`.
  - Test: `tests/int/testimonials-placement.int.spec.ts`. The server markup has no `<iframe>` and no `youtube-nocookie.com`. After a click, the iframe is the nocookie origin with `cc_load_policy=1`.
- **G5b (built; HTTP 200 needs migration `g`):**
  - `fetchPublishedTestimonials` returns `{ quotes, videos }` from one query, in the published order. About (`src/lib/about.ts` → `AboutPartners` "Video testimonials" block above the written quotes) and the new `src/app/(site)/what-our-partners-say/page.tsx` (`PartnersSay` organism + `CtaBand` "Want to talk to one of our partners?") both use it.
  - The page has `generateMetadata`, a breadcrumb JSON-LD and a `STATIC_ROUTES` sitemap entry.
  - Incomplete videos are never shown, and a written quote never shows a video row.
  - Test (same file): 5/5 pass. Page and About loaders give equal results; only the oEmbed host is called; the video section is hidden when none is published.
- **G6:** Admin Testimonials editor (`TestimonialsClient.tsx`, `TestimonialsView.tsx`, `src/styles/admin/testimonials.css`):
  - "+ Add a video testimonial" (also `?new=1&type=video`), the Type radio (Written quote / Video), and the drawn quote label and help for videos.
  - Speaker name and role (optional). YouTube link with live recognised / not-a-link text and a thumbnail + title card from `GET /api/testimonials/youtube-info` (`src/payload/endpoints/youtubeInfo.ts`, `pages.edit`, 403 otherwise).
  - Video length, cover upload (jpeg/png/webp to `media`) with "Use the YouTube thumbnail instead", cover alt text, transcript, and the captions checkbox.
  - The publish-problem list mirrors the server gate. Video preview with press-to-play. Discard restores the video fields.
  - Page intro now uses the artboard text, adding "About and" because videos show there too (human, 2026-12-20).
- **G7:** `migrations/20261220_125407_admin_design_g.ts` generated with `pnpm payload migrate:create admin_design_g`. **Not applied.** Additive only:
  - enums `enum_testimonials_type` and `enum__testimonials_v_version_type`;
  - 10 new `testimonials` columns plus their `_testimonials_v` copies, with `type` defaulting to `'quote'` for existing rows;
  - `cover_id` foreign keys to `media`, `ON DELETE set null`;
  - `youtube_id` and `cover_id` indexes.

  `pnpm generate:importmap` (no new imports) and `pnpm generate:types` exit 0.
- **Not reused:** `src/lib/events/youtube.ts` (events recordings) stays as it is. It accepts http links and is covered by `events.int.spec.ts`, so it was left alone.
- **Checks after the final edit (2026-12-20):**
  - `pnpm lint:css` exit 0
  - `npx eslint src tests` exit 0 (0 errors; 6 known warnings: 3 `no-img-element` in `PageRenderer.tsx`, 3 in `tests/e2e/`)
  - `npx tsc --noEmit` exit 0
  - `pnpm exec vitest run tests/int/testimonials-youtube.int.spec.ts tests/int/testimonials-video.int.spec.ts tests/int/testimonials-placement.int.spec.ts tests/int/testimonials-order.int.spec.ts tests/int/about-legal.int.spec.ts tests/int/seo.int.spec.ts tests/int/admin-ui.int.spec.ts tests/int/admin-theme-vars.int.spec.ts tests/int/events.int.spec.ts`: 9 files, 98/98 pass.
- **Pending G8:** the human applies migration `g`. Then: the browser check of the editor and the public player at 375px and 1440px; no `youtube-nocookie.com` request before the press; `/what-our-partners-say/` and `/about/` HTTP 200; admin previews still load under the CSP.

### G8 — Stage G browser verification (2026-12-20)
- Migration `migrations/20261220_125407_admin_design_g.ts` applied by the human (`pnpm payload migrate`, 2026-12-20 19:00).
- `curl -D -` on the dev server: `/about/`, `/what-our-partners-say/`, `/admin/` and `/sitemap.xml` all HTTP 200, each with `Content-Security-Policy: frame-src 'self' https://www.youtube-nocookie.com`. The sitemap lists `/what-our-partners-say/`.
- **Admin editor** (`/admin/collections/testimonials/`, signed in by the human):
  - "+ Add a video testimonial" opens with Type = Video.
  - A Vimeo link shows "Not a YouTube link…", and Save draft is refused by the server with "Paste a YouTube link".
  - `https://www.youtube.com/watch?v=aqz-KE-bpKQ` shows "Recognised YouTube video…" and the oEmbed card "Big Buck Bunny 60fps 4K… · Blender · ID aqz-KE-bpKQ".
  - The saved draft stores `youtubeId: aqz-KE-bpKQ`, and length `02:14` is stored as `2:14`.
  - A direct `PATCH {_status:'published'}` returned HTTP 400: "Before publishing this video testimonial, add alternative text for the cover image, a transcript and confirmation that captions are switched on for this video on YouTube."
  - After filling those fields, the problem list cleared and Publish gave "Testimonial published on About and What our Partners Say."
  - The preview shows the YouTube-thumbnail cover with the alt text. Pressing play loads the `youtube-nocookie.com/embed/aqz-KE-bpKQ?autoplay=1&cc_load_policy=1&rel=0&modestbranding=1` iframe and it plays: the same-origin admin page works under the CSP, with no console errors.
  - At 375×812: `scrollWidth = 375`, editor fields stacked.
- **`/what-our-partners-say/` at 1440×900:**
  - Headings in order: "What our Partners Say", "Video testimonials", "From the teams using SAMS", "Want to talk to one of our partners?". 6 quote cards.
  - Before the press: 0 iframes, and no request matching `youtube` in the network log (the cover goes through `/_next/image`). Play button `aria-label` "Play video: University of Leeds, G8 TEST Speaker, Head of Partnerships", text "2:14 · Play video".
  - The transcript opens with line breaks kept.
  - After the press: one iframe, `title` "Video testimonial: University of Leeds", nocookie origin with `cc_load_policy=1`, playing, no console errors.
  - `scrollWidth = 1425 <= 1440`.
- **`/what-our-partners-say/` at 375×812:** `scrollWidth = 375`, card 335px wide, 0 iframes.
- **`/about/`:** at 375×812, the `#our-partners` h3 order is "Video testimonials", "What our customers say", "Development partners", "Strategic collaborations", with 1 video card, `scrollWidth = 375` and 0 iframes. At 1440×900, `scrollWidth = 1425`.
- **Clean-up:** the test row `f0fd8000-d532-4c36-af95-0ec81bad6a65` was deleted (`DELETE` HTTP 200; 0 rows left). `curl` of `/about/` and `/what-our-partners-say/` finds no "G8 TEST" text. The testimonial order global was not changed.
- **Screenshots** under `/tmp/claude-1000/s/103599851626/scratchpad/g8/`: `admin-1440-video-preview.jpg`, `admin-1440-preview-playing.jpg`, `admin-375-video-editor.jpg`, `partners-say-1440-before-play.jpg`, `partners-say-1440-playing.jpg`, `partners-say-375.jpg`, `about-1440-videos.jpg`, `about-375-videos.jpg`.
- **Not checked:** an uploaded cover (only the YouTube-thumbnail fallback was exercised in the browser) and the "This video is no longer available" state (covered by `testimonials-placement.int.spec.ts`). Dark mode does not apply: the public site has no dark theme, and the admin was checked in its current theme only.
- **Pending G9:** human check and sign-off of Stage G.

### Fix 2026-12-21 — admin content width cap
- Live admin (https://sams-web.revinr.com/admin/, 1900px window) left the right half blank: every custom view set `max-width: var(--admin-content-max-w)` = 72rem, which is 936px at Payload's 13px root.
- Design `.adm-main` has no max-width (`flex:999 1 680px`), so it fills the window. `--admin-content-max-w` in `src/styles/theme.css` is now `none`. The overview shortcut grid (`auto-fill`) and the shared box (880px in design) are unchanged.
- Checked on live, with a temporary in-page style override, nothing saved: Overview, Testimonials, Events & Insights, Brochures, Calculator Enquiries and Users & access each fill 1684px (the full main column). `npx stylelint src/styles/theme.css` exit 0. Not deployed yet.

### Check 2026-12-21: admin mobile (375px) and light-theme field borders
- Mobile: each admin nav route (21 of them, from `/admin/` to `/admin/account/`) loaded on localhost:3000 in a 375px same-origin iframe in Chrome, signed in. `documentElement.scrollWidth` = 375 on every route. The only element past the right edge is the closed off-canvas `nav__header` (absolute). Spot screenshots: Overview, Testimonials, Events, Users & access.
- Light theme: the custom views and cards already match the design (`--line` #D3E0E6 on white cards, inputs #B7C8D0, page #F3F5F6). Payload's native fields (Site settings, Navigation, collection edit screens) used `--theme-elevation-150` (#D3E0E6), the faint card line. `src/styles/admin.css` now gives those fields `--admin-input-border` (#B7C8D0), hover `--admin-input-line` and focus `--admin-focus`. Measured after the fix on `/admin/globals/site-settings/`: input border rgb(183, 200, 208). `npx stylelint src/styles/admin.css src/styles/theme.css` exit 0.

### Fix 2026-12-21: admin root size and sidebar (user choice: "Admin root 16px", "Teal, as designed")
- Cause: Payload pins the admin root to 13px, while every --fs-*, --space-* and --admin-* rem token assumes 16px. The whole admin drew at 81% of the design: nav links 11.375px instead of 14px, nav 202px instead of 240px.
- `src/styles/admin.css`: `html { font-size: var(--fs-body) }` (16px) plus `--base-body-size: 16`, so Payload's `--base` stays 20px and only its rem text grows from 13px to 16px. Payload settings dividers are fixed below 1024px (Payload draws them 100% + 100px, which pushed /admin/account/ to scrollWidth 428 at 375px). Payload's field classes are added to the guarded class list.
- Sidebar, matched to AdminNav.dc.html:
  - `--admin-nav-w` 15rem (240px); `.nav__scroll` padding 0, so `.c-adm-nav` carries the design's 20px 12px;
  - links 14px, padding 9px 12px (sub-links 8px 12px 8px 26px), line-height 1.4, stretched full width (Payload's `align-items: flow-start` overridden);
  - headings 11px, 0.09em tracking, 14px above;
  - active item: inset 3px #2C5568 bar, #26495A bold text (it was an orange bar).
- `PermissionMatrix.tsx`/`.css`: the table sits in `.permission-matrix__scroll` (`overflow-x: auto`).
- Evidence (localhost:3000, Chrome, signed in, 1900px): `.nav` 240px; links 12..227 (216px wide), 14px, weights 700 active / 600 parent / 500 sub, padding 9px 12px, row height 38px; heading 11px, 600, letter-spacing 0.99px. At 375px (iframe) all 21 admin routes have scrollWidth 375 (/admin/account/ re-measured after the divider fix: 375). Wide tables (submissions, roles, media, audit log) scroll inside their own wrappers. `npx stylelint` on admin.css, theme.css, shell.css and PermissionMatrix.css: exit 0. `tests/int/admin-theme-vars.int.spec.ts`: 3/3 pass. `npx tsc --noEmit`: exit 0. `npx eslint PermissionMatrix.tsx`: exit 0.
- Status-bar actions (user: "Yes, wrap them", 2026-12-21): `.c-adm-statusbar__actions` in molecules.css now wraps at every width; the old sideways-scrolling row below 768px is gone. At 375px, product previews: Save draft 31-142 and Hide preview 150-280 on row 1, Publish 31-121 on row 2 (+48px), inside box 31-329. Homepage feature: Save draft and Publish on one row. scrollWidth 375 on product-previews, homepage-feature, preview-cards, statistics and about-partners. `npx stylelint src/styles/admin/molecules.css` exit 0.

### Fix 2026-12-22: Preview cards gap, sticky panels, page gutter (user: "ok apply it")
- The gap: on `/admin/collections/preview-cards/`, the short "Your cards" column left an empty area beside the 2,300px editor, the sidebar links scrolled away, and Payload's `--gutter-h` was 60px (design `.adm-main` padding: 32px).
- `preview-cards.css`: from 1024px the list column is `minmax(0, var(--admin-pcards-list-w))` (380px, as Admin-CustomPreviews `max-width:380px`), and `.c-adm-pcards__listpanel` (new class in PreviewCardsClient.tsx) is sticky at `--admin-sticky-top` (16px), with its own scroll past `calc(100vh - 2rem)`.
- `admin.css`: `--gutter-h` is `--admin-gutter` (16px), and 32px from 768px. From 1024px `.nav__scroll` has `overflow: visible` (Payload's `auto` trapped the sticky), and `.nav__scroll > .c-adm-nav` is sticky at top 0, 100vh tall, with its own scroll. Sticky list and sticky sidebar are not in the design; the user approved them.
- Evidence (localhost:3000, Chrome, signed in, 1900px, scrolled 1000px): `--gutter-h` 2rem; `.c-adm-pcards` left 272 (240 nav + 32); list panel 380px wide at top 16; editor left 672; `.c-adm-nav` top 0, height 885. Screenshots checked at the top and scrolled. `npx stylelint` (admin.css, theme.css, preview-cards.css) exit 0. `npx eslint PreviewCardsClient.tsx` exit 0. admin-theme-vars test 3/3 pass. The Next dev "1 Issue" badge is a hydration warning from the Grammarly extension's `data-gr-*` attributes on `<body>`, not our code.

### Fix 2026-12-22: Account page (self-delete, ⋮ menu, alignment)
- Security (constitution: server-side checks): an administrator could delete their own account from /admin/account/ (⋮ → Delete) whenever another admin existed. `src/payload/collections/Users.ts`:
  - `access.delete` is now `manageOthers`, which returns `{ id: { not_equals: user.id } }`; Payload then hides Delete on your own account.
  - New `protectSelfDelete` beforeDelete hook throws `SELF_DELETE_MESSAGE` (403) on every path, overrideAccess included. The existing last-admin hook stays.
  - New `tests/int/users-self-delete.int.spec.ts` (4 tests) passes; users-invite and admin-ui pass too (31 total).
- ⋮ menu (Payload `.popup__content`, `.popup-button-list__button`), light theme, design card style: white, 1px `--admin-line` border, `--radius-md`, `--admin-card-shadow-hover`; items 14px, padding 8px 12px, hover `--admin-nav-hover-bg`; Delete (`#action-delete`) in `--admin-alert-fg` (rgb(163, 54, 31)).
- Alignment on /admin/account/ (1900px):
  - `.auth-fields` lost Payload's grey box with 40px padding; it is now a section with a rule underneath. Email, Name, the permission table's first column, the group legends and the checkboxes all start at x=272 (Email was 312, table text 282, legends/checks 274–276).
  - The sidebar's horizontal scrollbar is gone (scrollWidth 548 = clientWidth 548): the Role "+" tooltip is anchored to the button's right edge.
  - "Effective access: Full access" has its space back (wrapped in one span, because Payload's `.field-description` is flex).
- Checked in Chrome (signed in): /admin/account/ ⋮ shows only "Create New"; a role edit page's ⋮ shows Create New, Duplicate, Delete (red), with the hover state checked. Delete was not clicked. `npx stylelint` (admin.css, PermissionMatrix.css) exit 0. `npx eslint` (Users.ts, AccessSummary.tsx, PermissionMatrix.tsx, new test) exit 0. `npx tsc --noEmit` exit 0. `vitest tests/int`: 322/323 pass. The one failure is pre-existing and unrelated: access.int.spec.ts › "global payload-jobs-stats: update needs settings.manage" (Payload's built-in jobs global has no project access guard).
