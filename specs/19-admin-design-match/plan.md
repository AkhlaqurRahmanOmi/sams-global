# 19-admin-design-match — plan

Gate 2: `plan.md` written 2026-12-18. P-1…P-9 answered and Gate 2 approved by the human on 2026-12-18 ("Approve, write tasks"). Gate 1 was approved 2026-12-18. Changed 2026-12-20 (human): video testimonials are YouTube links only (§ I, P-8).
Stack: Payload 3.95.0, Next 16.4.6. Approach rules come from `spec.md` and the constitution.

## Plan questions (answered by the human, 2026-12-18)
The spec rule is that nothing drawn is left out, and nothing is decided without asking. These points came up while writing the plan.

| ID | Question | Proposal | Answer |
| --- | --- | --- | --- |
| P-1 | Rules for the homepage "What's coming up" card. `site-data.js:257` says it shows "the next upcoming event **marked featured**". Spec 17 (`src/lib/home/featured.ts`) ignores the `featured` flag and uses the next upcoming event. | Follow the design. Show the next upcoming event marked featured. If there is none, show the editor's fallback: an event, an article or the brochure. Spec 17's card test is updated to match. | Follow the design (as proposed) |
| P-2 | The calculator form shows a "There are 3 problems" box above the fields, as well as the inline errors. FR-FM-5 says errors appear inline, "not as a page-level banner". | Build it as drawn. The box sits inside the form card, not at page level, and it links to each field. The inline errors stay. | As drawn (as proposed) |
| P-3 | The staff-cost slider range changes with the currency. The artifact shows GBP £5–£60 and INR ₹100–₹3,000. The ranges for other currencies can't be read from the artifact. | Keep a currency table in code (ISO code, symbol, name, slider min/max) for every country in the list. Use the two ranges the design shows. Fill the rest from the human's list, or mark them "range to confirm" and give them a wide default (1–10,000) until then. | Editable in admin: a "Staff cost ranges" table in Calculator settings (currency, min, max, illustration value), seeded GBP £5–£60 (£20) and INR ₹100–₹3,000. A currency with no row uses 1–10,000 until staff add one |
| P-4 | "Request a personalised business case" opens Contact › Ask a question with the message filled in ("I'd like a personalised SAMS Pay business case for commission verification."). The design leaves name, email and organisation empty. | Prefill those three from the verified details, and tell the human it's an addition. Or leave them empty, as drawn. | Prefill name, work email and institution (as proposed) |
| P-5 | Reading the page count and rendering page one as the cover (FR-BR-3) needs a PDF library. | `pdfjs-dist` (Apache-2.0) with `@napi-rs/canvas` (MIT), on the server only. Sharp makes the JPEG. Not `mupdf`, which is AGPL. | `pdfjs-dist` + `@napi-rs/canvas` (as proposed) |
| P-6 | Until Q-12 is answered, emails are only logged (FR-EM-8). Real visitors would never get a calculator code, so they could not open the calculator. | Build it fully, but keep the public page off the sitemap and out of navigation (`noindex`) until a sender is configured. The page says "temporarily unavailable — contact us" when no sender is set. "Use demo access" works in dev. | Hidden until email works (as proposed) |
| P-7 | Where the kept sidebar extras go (AD-S2). | WEBSITE CONTENT stays as drawn. A new ENQUIRIES group holds Contact submissions and SAMS CRM trial requests. Event registrations open from Events & Insights, and Brochure requests from the Brochures screen, as drawn; neither gets its own sidebar row. ADMINISTRATION holds Users & access, Roles, Media, Site settings, Navigation and Audit log. SUPPORT holds Help & Support. | As proposed |
| P-8 | Uploaded video needs a CDN or a hosted player (FR-TS-6). The video host is Q-22, and R2 is out of scope (#29). | Build both "Upload" and "Link" (YouTube nocookie or Vimeo). Uploads up to 200 MB go to Media storage and are served with byte ranges by the app until Q-22 is answered. The admin shows a note that a CDN is pending. | Upload + link (as proposed). **Replaced 2026-12-20:** YouTube links only; no upload, no Vimeo, no app storage (§ I) |
| P-9 | The homepage feature editor isn't drawn; it is "Being built next" in `Admin.dc.html:95`. | Use the drawn patterns: page header, status bar, cards. The screen shows what the homepage shows today (the live card through the public component), the featured events with a toggle each, and the fallback choice. Gate 4 shows a screenshot for approval before the work moves on. | Drawn patterns + screenshot for approval in Stage A (as proposed) |

## Phone layout (decided before any CSS)
| Part | 375px | ≥ 768px | ≥ 1024px |
| --- | --- | --- | --- |
| Header bar | Logo, "Website admin", menu button; "View … ↗" goes into the menu | Logo, title, "View … ↗" | As drawn |
| Sidebar | Payload mobile drawer | Drawer | Fixed column, as drawn |
| Page header | Breadcrumb, H1, intro, actions stacked full width | Actions to the right of the title | As drawn |
| Status bar (Save draft / Preview / Publish) | Sticky at the bottom, buttons in one row, scrolls sideways if needed | Sticky at the top | As drawn |
| Editor + preview (Product previews, Pages, Preview cards) | Preview below the form, behind a "Show preview" disclosure | Same | Two columns, preview sticky on the right |
| Tables (Events, Brochures, Enquiries, Recent changes) | Stacked rows | Table with sideways scroll inside its card | Table |
| Users & access grid | One card per area, choice as a radio list | Grid | Grid |
| Calculator (public) | Details, inputs, results stacked; results card follows the inputs | Two columns from 1024px | As drawn |

## Approach

### Stage plan (Gate 4 is split; the human checks each stage before the next starts)
| Stage | Content | Spec IDs |
| --- | --- | --- |
| A | Shell, shared admin parts, Overview, Homepage feature | AD-S1…S6, AD-1, AD-13 |
| B | List screens: Events & Insights (list and editor without email), Brochures (with covers and versions), Testimonials (written), About › Our partners, Users & access (grid, invitations) | AD-6…AD-10, FR-BR-*, FR-EV-*, FR-TS-1…4, FR-TS-10 |
| C | Editors with live previews: Product previews, Preview cards, Website statistics | AD-2, AD-3, AD-4 |
| D | Email core and event email | FR-EM-1…10, AD-8 email parts |
| E | SAMS Pay savings calculator, public page and admin | CA-1…9, CA-A1…A3, AD-12 |
| F | Page builder | FR-PG-1…10, FR-PB-1…13, AD-5 |
| G | Video testimonials | FR-TS-5…9, AD-7 video parts |
| H | Help guides, reference screenshots, full verification | AD-11, Verify 1–8 |

### A. How screens are built (all stages)
1. **View slots (Payload's official extension points only).**
   - Collection list: `admin.components.views.list.Component`.
   - Collection edit: `admin.components.views.edit.default.Component`.
   - Global edit: `admin.components.views.edit.default.Component` on the global.
   - Use `edit.root` only where the design drops Payload's document header, tabs and controls: Brochures, which is one screen with an inline editor; Users & access; Calculator Enquiries.
   - Custom root views (`admin.components.views.<name>`) for screens with no single collection behind them: Overview (dashboard), Help, Homepage feature, Calculator Enquiries, Pages (built-in and created pages together).
   - At the start of Stage A, check the props each slot receives against `@payloadcms/ui` / `@payloadcms/next` 3.95 type definitions in `node_modules`. Record what was found under Notes in `tasks.md`.
2. **Forms.** Edit screens run inside Payload's document form (`useForm`, `useField`, `useDocumentInfo` from `@payloadcms/ui`). Saving, validation, drafts, versions, locking and autosave stay Payload's. Draw custom layouts with our own field components, which are `useField` wrappers. Payload's `RenderFields` stays for plain field runs where the design is a simple label/input list. The status bar buttons call the same `submit({ overrides: { _status } })` that spec 16's `ConfirmPublishButton` already uses.
3. **Actions outside a document save** (reorder and publish order, archive/restore, replace at this link, export, send a one-off email, invite, resend code).
   - Each is a Payload custom endpoint under `src/payload/endpoints/`.
   - Each checks permission with `can()` from `src/lib/access/can.ts` against the stored role (FR-AC-5), and writes an audit row through `src/payload/hooks/audit.ts` (FR-AC-7).
   - The client calls it with `fetch`. A 403 shows the field-level or page-level message drawn in the design.
4. **Previews** (FR-PB-13, AD-2, AD-3, AD-4, AD-5).
   - The admin preview renders the public component in an `<iframe>` pointed at the existing `src/app/(site)/%5Fpreview` route.
   - New preview routes are added per screen: `/_preview/product-preview/[product]`, `/_preview/preview-card/[id]`, `/_preview/statistic/[id]`, `/_preview/page/[id]`, `/_preview/homepage-feature`.
   - Draft data reaches the route through Payload's draft API, with the user's session cookie.
   - While typing, the editor posts the form state to the iframe with `postMessage`, and the preview page re-renders with it. This uses a small client bridge, `PreviewBridge`.
   - The admin, mobile preview and public page share one render path.
5. **Lexical.** One shared `src/payload/fields/richText.ts` factory gives Bold, Italic, Bulleted list, Numbered list, Subheading (h3, only where drawn) and Link. Links pass `validateHref` (FR-PB-12; `src/payload/fields/href.ts` exists). Paste from Word and Google Docs (FR-PB-10/11) is handled by Lexical, plus a paste test with saved fixtures.
6. **Styling.**
   - New `--admin-*` tokens for the drawn parts (card, status bar, pill tones, table, chips, grid, drop zones) go in `src/styles/theme.css`, with `[data-theme='dark']` values (§3).
   - Screen CSS goes in `src/styles/admin/*.css`, imported by `admin.css`, BEM, mobile first.
   - Calculator CSS uses new `--calc-*` tokens built from the existing SAMS Pay brand tokens.
7. **Atomic structure (§5).**
   - Admin parts live in `src/payload/admin/`: `atoms/`, `molecules/`, `organisms/` and `views/`.
   - The calculator lives in `src/components/` under the same levels.
   - Pure logic (formulas, validation, mapping) lives in `src/lib/…` and has unit tests.

### B. Shell and shared parts (Stage A)
- **Header.** `admin.components.header` holds the logo, "Website admin" and the orange underline. The "Demo" pill shows in dev only. Each screen passes its own "View … ↗" target (AD-S1).
- **Demo banner (dev only, Q-AD-1).** `admin.components.beforeNavLinks`/`header` shows the drawn banner when `process.env.NODE_ENV !== 'production'`. Its text is changed to "Development build: sign-in is still required."
- **Sidebar.**
  - `Nav.tsx` is rewritten to the drawn tree (AD-S2): Overview; WEBSITE CONTENT; ADMINISTRATION; SUPPORT. The extras are placed as in P-7.
  - "Pages ▸" expands to list every page (built-in and created). It uses a client disclosure, `NavPagesToggle`.
  - `src/lib/admin/nav.ts` holds the new tree, and its test still checks that every collection and global appears.
- **Signed-in card and "View as".**
  - The foot of the sidebar shows "SIGNED IN AS" with the user's card and role description.
  - Administrators also see a read-only "View as" list (one card per role) (Q-AD-1). Choosing one sets an `sams_view_as=<roleId>` HttpOnly cookie, through endpoint `POST /api/admin/view-as`, admin only.
  - While the cookie is set:
    - the sidebar, the Overview and each screen's access summary are computed from that role;
    - a banner says "Viewing as Content editor: read only. Stop";
    - a `beforeOperation` hook, added to every collection and global by `applyAdminUi.ts`, refuses create, update and delete with 403.
  - It never signs in as anyone.
- **Page header.** `AdminPageHeader` (organism) holds the breadcrumb, H1, "Help with this screen" (links to `/admin/help?guide=<id>`), intro and an actions slot (AD-S4).
- **Shared parts:**
  - atoms: `Pill` (tones: published, draft, review, archived, scheduled), `Button` (primary, secondary, danger, link), `StatusDot`, `Kbd`;
  - molecules: `StatusBar`, `FieldCard`, `FilterChips`, `Tabs`, `ReorderList` (↑ ↓ buttons, keyboard; no drag), `DataTable` (stacked under 768px), `EmptyState`, `DropZone`, `FocalPointPicker`, `CropPreview`;
  - organisms: `EditorWithPreview`, `ConfirmDialog` (spec 16, reused).

### C. Screens
| Screen | Slot and data | Notes |
| --- | --- | --- |
| Overview (AD-1) | Dashboard root view; `src/lib/admin/overview.ts` | Four drawn shortcut cards. "Update homepage feature" shows a live state pill. "Shared site content" card (Q-AD-3): last `published` audit row (who, when) and "Drafts are visible only to signed-in staff". "Needs attention" kept (Q-AD-7), restyled as cards. Recent changes table (Item, Edited by, When, Status) from the audit log |
| Homepage feature (AD-13) | Root view `/admin/homepage-feature`; new global `homepage-feature` (drafts) | Fields: `fallbackKind` (brochure / event / article), `fallbackEvent` (relationship to events, filtered by kind), `fallbackBrochure` (relationship, default `sams-global`). Lists upcoming events with a "Featured on homepage" toggle; it saves `events.featured` through the events document API, which needs Events edit. Live card preview. Area: `homepage` |
| Product previews (AD-2) | Global edit view | Product tabs with status pills. New per-product group `homepageIntro` { `heading`, `introduction`, `example` }. "Panel text", "Summary" (computed, read-only), "Example claims" rows. Sticky "Draft preview" iframe ("As it appears in the hero") |
| Preview cards (AD-3) | List and edit views combined: list "Your cards" left, editor right (`edit.root` + list query) | Fields exist (spec 15). Adds the photo chooser (existing or upload), alt text, focal point, zoom, the 16:9 phone crop and the desktop preview, as drawn |
| Website statistics (AD-4) | List view with tabs Library / Homepage / Product pages / About us; edit view | Library grouped by product ("Used in N places", from `usedOn`). The placement tabs edit `placement-slots` with ↑ ↓ Remove and "Add to section" (FR-ST-4 limits from `maxItems`). The editor shows a preview of every section that uses the figure |
| Pages (AD-5) | Root view `/admin/pages`: built-in `site-pages` + created `pages`; edit views per kind | See Stage F |
| About › Our partners (AD-6) | Root view `/admin/about-partners` over `organisations` (kind development partner / strategic collaboration) + About settings | Status bar, the check warning (testimonials in `check` state), "What our customers say" link card, development partner cards (logo, Up, Down, Remove, Add), strategic collaborations, "SAMS Pay figure" (statistic picker). Order is saved to `stripOrder` / new `partnerOrder` |
| Testimonials (AD-7) | List view: "Order on the site" + list; edit view | Separate orders (FR-TS-2): the new global `testimonial-order` (drafts) holds the ordered relationship list. Save order = draft, Publish order = publish, "Discard order changes" restores the published version. "Add a written testimonial" / "Add a video testimonial" open the edit view with `type` set. Archive, Restore, Delete draft use the drawn confirmations |
| Events & Insights (AD-8) | List view with chips All / Events / Articles / Drafts / Archived; edit view | Date badge, type, status, "who · when" from the audit log, or "Imported from the live site" when no audit row. Edit view sections as drawn. Registrations table + Export CSV (existing `exportCsv` endpoint). Tracking links (new array `trackingLinks` {`key`, `label`}). Email panels in Stage D |
| Brochures (AD-9) | `edit.root` list screen with inline editor and "Requests: <brochure>" panel | See Brochures below |
| Users & access (AD-10) | `edit.root` on `users`, root view `/admin/users-access` | See Users below |
| Help & Support (AD-11) | Existing root view, restyled to the drawn layout | Search with suggested searches, "N guides in N areas", "Browse by area" with counts, guide on the right. Guides added for every feature in this spec (Stage H) |
| Calculator Enquiries (AD-12) | Root view `/admin/calculator-enquiries` | See Stage E |

### D. Brochures (Stage B)
- **Upload hook** on `brochure-files`:
  1. Check the `%PDF-` signature and the 30 MB limit (already built).
  2. Read the page count and render page one with pdfjs (P-5), then make a JPEG with sharp.
  3. Store `pageCount` and `pageOneCover` (upload to `media`, alt "<title> cover").
  4. If either step fails, reject the upload with the drawn message (FR-BR-3).
- **Cover.** `useCoverFromPdf` checkbox. An editor-supplied cover is kept unless that box is ticked (FR-BR-4).
- **Versions** (FR-BR-5).
  - New collection `brochure-versions` {`brochure`, `version`, `file`, `pageCount`, `sizeBytes`, `publishedAt`, `publishedBy`}.
  - Publishing with a new file creates version n+1, reads the stored file back, then switches `brochures.file`/`version` in one transaction.
  - Old versions are kept. Requests store `version`, as they already do.
- **Locked URL.** "Permanent URL" is locked after the first publish (`slugLock` hook exists).
- **Requests panel.** Date and file version, name, email, organisation. Export CSV per brochure and "Export all" use the existing export endpoint, which checks `brochureRequests.export`.

### E. Users & access (Stage B)
- **Grid.** The drawn grid maps to the spec 12 model (decision 2026-12-18) in pure module `src/lib/access/grid.ts`:
  - Role "Administrator" is the role with `fullAccess`.
  - Role "Content editor" is the seeded `Content editor` role with no permissions. Each area level becomes `extraPermissions` `<area>.edit` / `<area>.publish`, and the contact-data boxes become the `*.view` / `*.export` keys.
  - Someone on a custom role (made in Roles) sees the role's permissions as locked boxes. The grid edits only extras.
  - Unit test: grid to keys and back, round trip for every combination.
- **Saving.** Uses a `users` update. The Users `beforeChange` rule "only administrators can manage users" stays.
- **Discard changes** resets the form.
- **Remove access.** "Yes, remove access" sets `accountStatus: 'suspended'` and records an audit row. Delete stays Payload's, admin only.
- **Invitations.**
  - "Invite someone" (name, email, role, grid) creates the user with `accountStatus: 'invited'` (new option) and a random unusable password.
  - It then calls `payload.forgotPassword` with an invitation email template, so Payload's own reset token and page set the password.
  - "Pending invitations" lists users with status `invited`, with Resend and Cancel. The status becomes `active` on first sign-in (`afterLogin` hook).
  - Delivery goes through the email core (logged until Q-12).

### F. Email core and event email (Stage D)
- **Adapter.**
  - `src/lib/email/adapter.ts` is a Payload email adapter (`email:` in `payload.config.ts`).
  - With no sender configured it writes `email-log` rows with status `logged` and delivers nothing (FR-EM-8).
  - A sender will be added later under env names listed in `.env.example` (`EMAIL_FROM`, `EMAIL_TRANSPORT_URL`), when Q-12 is answered.
  - All mail goes through it: invitations, password reset, event mail, calculator codes.
- **Send log.** Collection `email-log` {`to`, `subject`, `kind` (confirmation / reminder / joining-link / update / invitation / code / reset), `event`, `registration`, `status` (logged / sent / failed), `error`, `sentAt`}. Read access: `registrations.email` or admin. It is never public.
- **Event fields** (FR-EM-1, `events`, versioned with the event):
  - `email.confirmationSubject`, `email.confirmationBody` (rich text);
  - `email.reminderOffsets` (multi-select of the FR-EM-4 values; defaults by type);
  - `email.reminderBody`;
  - `meetLink` (webinar only, `access.read` limited to `events.edit`; never in public queries, FR-EM-7);
  - `timeZone` (already exists).
- **Placeholders.** `{first_name}` and `{event}` are filled at send time, in `src/lib/email/render.ts` (FR-EM-3).
- **Reminders.**
  - Collection `email-reminders` {`event`, `registration`, `offset`, `sendAt`, `status` (pending / claimed / sent / failed), `claimedAt`}.
  - Rows are written when a registration is stored, and only for a published event. Saving a draft never schedules anything (FR-EM-2).
  - When a published event's start changes, pending rows are deleted and rewritten. Sent rows are never touched (FR-EM-9).
  - `sendAt` is computed by `src/lib/email/schedule.ts` in the event's own time zone, at 09:00 when there is no time (FR-EM-5).
- **Sending.**
  - A Payload job task `sendDueReminders` runs on queue `email`.
  - It claims each row with one SQL `UPDATE … SET status='claimed' WHERE id=… AND status='pending' RETURNING`, inside a transaction (FR-EM-10), then sends it and marks it sent.
  - The runner is `/api/payload-jobs/run?queue=email`, guarded by the existing `CRON_SECRET` check. In dev it uses `autoRun` every minute.
  - Who calls the runner in production is Q-23, unanswered.
- **ICS.** `src/lib/email/ics.ts` writes a `TZID`, or `VALUE=DATE` when the event has no times, and is attached to every event email (FR-EM-6).
- **Joining link.** "Send the new joining link" and "Send a one-off update" are endpoints that need `registrations.email`. Each shows a confirm with the recipient count, and writes the log and an audit row.
- **Confirmation email** is sent after the registration is stored (existing endpoint, after FR-EV-7 success).

### G. SAMS Pay savings calculator (Stage E)
Copied from the artifact (read 2026-12-18) so Gate 4 does not need the artifact. The text below is as drawn, apart from the lines that exist only in the prototype.

**Public page `/products/sams-pay/savings-calculator/` (CA-1, Q-AD-6)**

Route: `src/app/(site)/products/[slug]/savings-calculator/page.tsx`. It returns 404 unless `slug` is `sams-pay`. Linked from the SAMS Pay product page and For institutions (Q-AD-6), subject to P-6.

- **Header:**
  - site header, with "For institutions" active;
  - SAMS Pay strip: logo left, "Commission processing savings calculator" right;
  - breadcrumb "Home / For institutions / SAMS Pay / Savings calculator";
  - H1 "What does manual commission verification cost your university?";
  - intro "Estimate your annual verification workload, the time SAMS Pay could save, and the value of the staff capacity released."
- **Step 1 card, "STEP 1 · YOUR DETAILS", "Access the calculator".**
  - Text: "Enter your details to see your personalised estimate. All fields are required. We'll email you a six-digit code to confirm your address."
  - Dev-only box: "Reviewing the prototype? Open the calculator with sample details and skip the email code." [Use demo access] (Q-AD-2).
  - Fields:
    - Full name ("Your name");
    - Work email ("name@university.ac.uk");
    - University or institution ("Institution name");
    - Job title ("Your role").
  - [Email me a code].
  - Under the button: "Use your university or institution email address. Personal and temporary email addresses can't be used. We'll use these details to give you your estimate and to follow up about SAMS Pay, as explained in our **Privacy Policy**. No password or account is needed."
  - Errors: a summary box "There are N problems" listing each error (P-2), plus inline messages:
    - "Enter your full name" (not seen in the artifact; worded like the others);
    - "Enter your work email address, not a personal one";
    - "Enter your university or institution";
    - "Enter your job title".
- **Code step, "Check your email".**
  - Text: "We've sent a six-digit code to **<email>**. It expires in 10 minutes. If you can't see it, check your spam or junk folder."
  - Verification code field. Help line "Enter the 6 digits. N attempts left for this code."
  - [Verify and open the calculator].
  - Wrong code: "That code isn't right. Check the email and try again."
  - "Send a new code" is disabled with "You can request a new code in N seconds." (60 s).
  - "Use a different email address".
  - "Can't verify your institutional email? Contact our sales team and we'll prepare your estimate with you. **Contact the SAMS Pay team** or email **contact@samsglobal.co.uk**."
- **Step 2 before verification, "STEP 2 · CALCULATOR", "Your estimated annual impact".**
  - Dashed box: "Enter your details and confirm your email address to open the calculator. You'll see:" with three bullets:
    - "your estimated annual commission claims and how many SAMS Pay could verify instantly";
    - "your current manual verification workload and its cost";
    - "the staff hours and working days that could be released, and their equivalent value".
  - Then the benchmark box.
- **After verification.**
  - "Your details" card: Name, Work email, Institution, Job title, "Change your details".
  - Line: "Your estimate is for this visit only. See our Privacy Policy."
  - In dev demo access, a "Demo access: sample details, email not verified" tag.
- **Calculator, "Your recruitment profile":**
  - Country: combobox, "Type to search, or open the list."
  - Currency: select, "<Currency name>. Suggested for <country>. You can change it."
  - New international students per year, help "New entrants only, not your total international student population (which includes continuing students)."
  - Agent-recruited proportion: number + slider, 0%–100%.
  - Additional annual commission claims, help "For example returning students, pre-sessional courses and other commissionable activity not counted above."
  - Manual verification time per claim: slider 1–30 min, value shown "10 min".
  - Staff employment cost per productive hour: currency prefix + number + slider. GBP range £5–£60, help "An illustrative employment cost per productive hour in GBP, not the basic salary rate. UK illustration: £20." Other currencies: per P-3, help "…in <CODE>, not the basic salary rate. Enter your own local figure."
  - On a currency change: "You changed the currency from GBP to INR (₹). Enter your local hourly staff cost in INR. Your previous figure has not been converted." The field is emptied and the cost results show "Enter cost".
- **Results, "Your estimated annual impact".** Four tiles:
  - Estimated annual commission claims;
  - Potential instant verifications;
  - Current annual manual verification workload (hours);
  - Current annual manual verification cost.

  Then the dark panel "POTENTIAL ANNUAL STAFF CAPACITY RELEASED": hours "Staff time released" | cost "Equivalent staff cost", and "Approximately N working days of staff capacity (a working day is taken as 7.5 hours, for illustration)."
  - Disclaimer: "These illustrative estimates relate to commission verification only. Actual savings depend on your institution's processes. Staff capacity released does not necessarily represent cash savings."
  - Buttons:
    - [Request a personalised business case] goes to Contact › Ask a question, prefilled (P-4);
    - [Book a SAMS Pay demonstration] goes to the demo form with SAMS Pay (CA-8).
  - "All monetary estimates are shown in <CODE> (<symbol>). No exchange rates are applied. Instant verification benchmark 78.6%; working day 7.5 hours."
- **Benchmark box:** "78.6% Instant verification benchmark", "42,636 of 54,237 lifetime SAMS Pay commission claims turned green immediately after verification." Disclosure "What this benchmark means": "After agents submit their claims and the commission submission window closes, the university uploads its enrolment report and runs verification. A claim is instantly verified when it turns green straight away because it matches. The benchmark is not the share of claims that are eventually verified or approved. It is set by SAMS Global and can't be changed here. Results vary between institutions."
- **Panel "The savings don't stop here":** "Beyond instant verification, SAMS Pay helps reduce the administrative workload associated with claim collection, commission calculations, agent communications, dispute resolution, payment preparation and audit reporting." Bold: "These additional potential savings are not included in your calculated estimate."
- **Footnote under the cards:** "Illustrative estimates for commission verification only. Country and currency can be changed; enter staff cost in your local currency."
- **Prototype-only lines not built:** "Prototype: your details stay in this page only…", "Prototype: no email is sent. Your demonstration code is…", "Prototype: nothing you entered has been sent or saved."

**Server side**
- **Formulas.** `src/lib/calculator/formulas.ts` holds the pure CA-6 formulas, with the check values as a unit test.
- **Currencies.** `src/lib/calculator/currencies.ts` holds the country list and the currency codes, symbols and names. Slider ranges come from `calculator-settings.staffCostRanges` (P-3 answer).
- **Email domains.** `src/lib/calculator/email-domain.ts` blocks domains from `calculator-settings.blockedDomains`, matching exactly and on subdomains. It is seeded with common free-mail and disposable domains (Q-AD-4).
- **Codes.** Collection `calculator-codes` {`email`, `codeHash` (sha-256 + secret pepper from `PAYLOAD_SECRET`), `details` (name, institution, job title), `expiresAt` (+10 min), `attemptsLeft` (5), `resendAfter` (+60 s), `verifiedAt`, `ip`}. No admin read access.
- **Endpoints**, each rate-limited per IP (FR-FM-3). They reuse the contact form's limiter.
  - `POST /api/calculator/code`: 5 per 15 min per IP, 3 per hour per email. It sends the code by email.
  - `POST /api/calculator/verify`: 20 per 15 min per IP. A correct code sets a signed, HttpOnly session cookie that expires after 2 hours.
  - `POST /api/calculator/demo`: dev only. Returns 404 when `NODE_ENV === 'production'`.
  - `POST /api/calculator/enquiry`: needs the verified cookie. It stores the enquiry. Results are recomputed on the server; the client's figures are never trusted.
- **Enquiries.** Collection `calculator-enquiries` {`name`, `email`, `emailVerified`, `verifiedAt`, `institution`, `jobTitle`, `country`, `currency`, `inputs` (json), `results` (json), `settingsSnapshot` (json: benchmark, lifetime and instant counts, working-day hours, staff cost default), `askedFor` (none / business-case / demo), `ip`} (CA-9).
  - An enquiry is stored the first time the calculator opens after verification.
  - It is updated when the visitor clicks one of the two buttons.
- **Settings.** Global `calculator-settings` (CA-A3): benchmark rate %, lifetime claims, instantly verified claims, working day hours, UK staff cost, the four starting values with min/max, `staffCostRanges` (array: currency, min, max, illustration; P-3 answer), and `blockedDomains` (one per line).
  - The help text under each field is copied from the artboard.
  - "Using the default settings." shows when the values equal the defaults.
  - Reset to defaults, Save settings.
  - Audited (FR-AC-7). Needs `settings.manage`.

**Admin screen "Calculator Enquiries" (AD-12, CA-A1, CA-A2)**
- Breadcrumb "SAMS Pay / Commission processing savings calculator", H1 "Calculator Enquiries", header link "View the calculator ↗".
- Intro "Verified visitors who used the SAMS Pay savings calculator, and the settings the calculator uses. The calculator never shows SAMS Pay pricing."
- Card "Qualified enquiries", table "Calculator enquiries (verified email addresses only)". Columns: Date and time, Name, Work email, Email verified, Verified on, Institution, Job title, Country, Currency, Calculator inputs, Estimated annual claims, Hours released, Equivalent staff cost, Asked for, Benchmark.
- Empty state: "No calculator enquiries yet."
- Filters: country, institution, date range. "Export CSV" exports the filtered list.
- The prototype-only notice and the "To build on staging" list are not built; that list is the requirements above.
- The card "Calculator settings" follows below the enquiries.
- New permission keys `calculatorEnquiries.view` and `calculatorEnquiries.export` (`src/lib/access/permissions.ts`; text rows, no migration). They appear in the Users grid "Contact data" column.

### H. Page builder (Stage F)
- **Collection `pages`** (created pages, drafts):
  - `title`;
  - `slug` (FR-PG-8/9/10 check in `src/lib/pages/slug.ts`: the reserved list, every built-in route from `site-pages`, every policy route, every other created page including drafts and archived; the error names who holds it);
  - `starter`;
  - `hero` (image, focal point, zoom, `useOwnPhoto`, headline, copy);
  - `sections`: array of {`layout` (full / halves / wide-right / left-wide), `background` (warm-white / pale-blue-grey / deep-teal), `heading`, `hidden`, `splitAt`, `columns`: two block arrays};
  - `archived`, `archivedAt`, `everPublished`;
  - `replacementOf` (relationship to `pages`; a replacement is never routable).
- **Blocks** (`src/payload/blocks/`): text, image, button, download, agenda (days → sessions), speakers, statistic. The statistic block is drawn as "Add a statistic", so it is included.
- **Pure rules:**
  - `src/lib/pages/fill.ts`: filled-block rules and the hint-line filter (FR-PB-6/7/8);
  - `src/lib/pages/layout.ts`: switching to full width merges the columns and keeps `splitAt` (FR-PB-5);
  - `src/lib/pages/refs.ts`: internal links must be published and not archived (FR-PB-9).
- **Starters.** Blank, event, product launch, programme introduction. Content is copied from `page-builder.js` at build time (FR-PG-2).
- **Lifecycle endpoints**, all administrator only, all audited:
  - remove a draft: 409 if ever published, 403 for editors (FR-PG-3);
  - archive and restore (FR-PG-4);
  - create a replacement (FR-PG-5);
  - publish a replacement: copies it into the original as a new version, keeps the URL and ID, clears archived, deletes the replacement (FR-PG-6).
  - Editors with `pages.edit` may save a replacement but not publish it (FR-PG-7).
- **Public route.** `src/app/(site)/[slug]/page.tsx` renders published created pages through `src/components/organisms/PageRenderer`, the same component used by the preview (FR-PB-13).
- **Archived pages answer 410.** `src/proxy.ts` (Next 16 proxy; read `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md` first) rewrites archived slugs to a `/_gone` route handler that returns the 410 page. Archived slugs come from a cached lookup tagged `pages`.
- **Editor screen.** Status bar (Save draft, Publish, View page, Archive, Restore, Replace at this link); Hero; Optional sections; Sections builder (↑ ↓ Duplicate Remove, layout, background, ← Left / Right →, Add block, Add section); "Page preview" Desktop / Mobile iframe.
- **Built-in pages** keep routine field edits only (FR-PG-1). No lifecycle buttons are shown for them, and the endpoints refuse them.

### I. Video testimonials (Stage G; changed 2026-12-20: YouTube links only)
- **New `testimonials` fields:**
  - `type` (written / video);
  - `youtubeUrl` (editor input): any YouTube link (watch, youtu.be, shorts, embed). A `beforeValidate` hook stores `youtubeId` (11 characters); anything else is rejected with "Paste a YouTube link". Pure parser in `src/lib/testimonials/youtube.ts`;
  - `cover` (optional upload to `media`, jpeg/png/webp) and `coverAlt` (required for a video);
  - `transcript` (rich text, shared Lexical factory);
  - `captionsOnYouTube` (checkbox: "Captions are switched on for this video on YouTube").
- **No upload, no Vimeo.** No video or `.vtt` files, no `testimonial-media` collection, no byte-range route.
- **Cover.** The uploaded cover is used if set. Otherwise the cover is the YouTube thumbnail `https://i.ytimg.com/vi/<id>/hqdefault.jpg`, loaded through `next/image` (`i.ytimg.com` added to `images.remotePatterns`).
- **Publish gate** (FR-TS-8 as changed). A `beforeValidate` rule on `_status: 'published'` needs a `youtubeId`, `coverAlt`, a transcript and `captionsOnYouTube` ticked. The message names each missing item.
- **Player.** `src/components/molecules/VideoTestimonial` shows the cover and a play button first. Pressing play inserts the iframe `https://www.youtube-nocookie.com/embed/<id>?autoplay=1&cc_load_policy=1&rel=0` (FR-TS-9; autoplay only after the press). The transcript sits in a disclosure under the player.
- **Admin.** "Add a video testimonial" opens the editor with `type: video`. The fields replace the design's "Video source" choice: a "YouTube link" field shows the video title and thumbnail once a valid link is pasted (oEmbed, fetched on the server).
- **CSP** (human, 2026-12-20). A frame-only header on every route: `Content-Security-Policy: frame-src 'self' https://www.youtube-nocookie.com` (`next.config.ts` headers). Admin preview iframes are same-origin, so they keep working.
- **Also drawn, added 2026-12-20:** optional `speakerName`, `speakerRole`, `duration` (m:ss, shown on the play button as "2:14 · Play video"). The short quote is optional for a video ("Short quote shown with the video (optional)", "Take it word for word from the video."). The transcript is a plain textarea, shown with line breaks under "Read the transcript", as drawn (the plan earlier said rich text). The card says "Plays from YouTube. Watch on YouTube (opens in a new tab)".
- **Where videos show** (human, 2026-12-20: both):
  - About › Our partners gets a "Video testimonials" block above the written quotes;
  - new route `src/app/(site)/what-our-partners-say/page.tsx` as drawn in `Testimonials.dc.html`: eyebrow "Our partners", H1 "What our Partners Say", "Universities using SAMS, in their own words."; "Video testimonials" with "Videos play here only when you press Play. Use the player’s CC button for captions; transcripts are under each video." (shown only when one is published); "From the teams using SAMS" / "Quoted as each institution approved them." with every published written quote; closing "Want to talk to one of our partners?" / "We’re happy to put you in touch with an institution already using SAMS." [Book a demo]. Page copy lives in code, like the design. Same published rows as About (FR-TS-1). Added to the sitemap; `generateMetadata`.

### Client components (constitution §2; each has a reason)
| Component | Why it runs in the browser |
| --- | --- |
| `NavPagesToggle`, `ViewAsMenu` | Open/close and choosing a role |
| Every `useField`-based field (`FocalPointPicker`, `CropPreview`, `ReorderList`, `DropZone`, `AccessGrid`, `SectionBuilder`, `BlockEditor`, `RepeatRows`) | They live inside Payload's client form |
| `StatusBar` | Calls the form submit and shows saving state |
| `PreviewBridge` / `EditorWithPreview` | Sends live form state to the preview iframe |
| `FilterChips`, `Tabs` (admin lists) | Instant filtering without reload; URL `?filter=` kept, so the server renders the first view |
| `ExportButton` (exists), `InviteDialog`, `OneOffEmailDialog`, `ConfirmDialog` (exists) | Dialogs and file download |
| `CalculatorAccess` (details form, code step), `CalculatorInputs`, `CalculatorResults`, `CountryCombobox` | Typing, sliders, live results, countdown |
| `VideoTestimonial` | Load on press |

Everything else is a server component.

## Files
| Path | Change |
| --- | --- |
| `src/payload.config.ts` | New collections and globals, `email` adapter, views, jobs task + dev `autoRun` |
| `src/payload/admin/{atoms,molecules,organisms,views}/**` | New shell, shared parts and the screen views above. Existing `Nav`, `Overview`, `Help` rewritten in place |
| `src/payload/admin/applyAdminUi.ts` | Adds the view-as write guard to every collection and global |
| `src/payload/collections/{Pages,BrochureVersions,EmailLog,EmailReminders,CalculatorCodes,CalculatorEnquiries}.ts` | New |
| `src/payload/collections/{Events,Testimonials,Brochures,BrochureFiles,Users,Organisations,PreviewCards,Statistics}.ts` | Fields and views as above |
| `src/payload/globals/{HomepageFeature,CalculatorSettings,TestimonialOrder}.ts` | New |
| `src/payload/globals/ProductPreviews.ts` | `homepageIntro` group, views |
| `src/payload/blocks/*.ts` | Page builder blocks |
| `src/payload/fields/richText.ts` | Shared limited Lexical |
| `src/payload/endpoints/**` | View as, reorder and publish order, archive/restore/replace, invite, email sends, calculator code/verify/demo/enquiry |
| `src/payload/hooks/**` | Brochure PDF read and cover, reminder rewrite, publish gates, invite activation |
| `src/lib/{access/grid,email/*,calculator/*,pages/*,home/featured}.ts` | Pure logic + tests |
| `src/lib/admin/{nav,overview,help/guides}.ts` | New tree, overview data, guides |
| `src/app/(site)/products/[slug]/savings-calculator/page.tsx`, `src/app/(site)/[slug]/page.tsx`, `src/app/(site)/_gone/route.ts`, `src/app/(site)/%5Fpreview/**`, `src/proxy.ts` | New routes |
| `src/components/{atoms,molecules,organisms}/**` | Calculator, PageRenderer, VideoTestimonial |
| `src/styles/theme.css`, `src/styles/admin.css`, `src/styles/admin/*.css`, `src/styles/calculator.css` | Tokens and styles |
| `src/lib/sitemap-data.ts`, product page and For institutions links | Calculator links (subject to P-6) |
| `.env.example` | `EMAIL_FROM`, `EMAIL_TRANSPORT_URL` (empty), comment that empty means logged-only |
| `package.json` | `pdfjs-dist`, `@napi-rs/canvas` (P-5), exact versions |
| `tests/int/*.int.spec.ts`, `tests/e2e/admin.e2e.spec.ts`, `tests/admin-visual/**` | Tests per Verify; reference screenshots re-taken |

## Schema / migrations
One migration per stage that changes the schema. Each is generated with `pnpm payload migrate:create <name>` for human review, and is **never applied by the agent** (§6). All are additive, so the running production image keeps working.

| Stage | Migration | Content |
| --- | --- | --- |
| A | `admin_design_a` | Global `homepage-feature` (+ versions) |
| B | `admin_design_b` | `brochure-versions`; `brochures.useCoverFromPdf`, `pageOneCover`; `users.accountStatus` option `invited`; `organisations.partnerOrder`; global `testimonial-order`; `events.trackingLinks` |
| C | `admin_design_c` | `product-previews.<product>.homepageIntro.*`; preview-card focal/zoom fields if missing |
| D | `admin_design_d` | `email-log`, `email-reminders`, `events.email.*`, `events.meetLink`; Payload jobs tables if not already present |
| E | `admin_design_e` | `calculator-codes`, `calculator-enquiries`, global `calculator-settings` |
| F | `admin_design_f` | `pages` (+ versions, blocks tables) |
| G | `admin_design_g` | `testimonials.type`, `youtubeId`, `cover`, `coverAlt`, `transcript`, `captionsOnYouTube` |

Permission keys are text rows, so they need no migration.

## Subagents
- `payload-expert`: collections, hooks, endpoints, migrations (Stages B, D, E, F, G).
- `nextjs-expert`: proxy/410, preview routes, calculator route.
- `theme-css-expert`: tokens and admin CSS (Stage A first).
- `spec-reviewer`: at the end of each stage.

## Risks
- **Payload view props.** These can change between minor versions. Mitigation: types are checked at the start of Stage A, and spec 16's upgrade guards are extended to the new screens (Verify 8).
- **Live previews.** `postMessage` previews must not leak drafts. Preview routes require a signed-in session and send `noindex` and `Cache-Control: private, no-store`.
- **Email delivery.** Nothing is delivered until Q-12 is answered. Invitations, codes and event mail are logged only, so the calculator can't be used by real visitors (P-6).
- **Reminders.** Reminders need a runner in production (Q-23). Until then, rows wait as `pending`.
- **Video availability.** Testimonial video depends on YouTube. A removed or private video shows the cover and transcript with "This video is no longer available".
- **CSP.** The site has no Content-Security-Policy today (checked 2026-12-20). FR-TS-7 needs `frame-src` to list the YouTube host; whether to add a site CSP in this spec is raised with the human at Stage G.
- **Size of the work.** This is the largest spec so far. The stage split and a human check after each stage limit how much work can drift before review.
- **Design differences.** Design details found during Gate 4 that are not in this plan are raised with the human, not dropped (spec rule).
