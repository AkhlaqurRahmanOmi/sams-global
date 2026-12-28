# 19-admin-design-match — Admin screens exactly as designed, with every feature they show

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 4 — Implementing Stage G (started 2026-12-20; Stages A–F approved) | New row "Admin design match (all screens) + SAMS Pay savings calculator" (to add at sync). Absorbs #54–#63 (page builder), #39–#44 (email), #47–#48 (brochure covers and versions), #51–#53 (video testimonials). Replaces the screen work of spec 16 | FR-AC-2, FR-AC-3, FR-AC-5, FR-AC-7, FR-PG-1…10, FR-PB-1…13, FR-BR-1…8, FR-TS-1…10, FR-EV-1…10, FR-EM-1…10, FR-FM-3…5 (copied below); AD-* and CA-* (new, below) | Q-12 (sender address and SPF/DKIM: blocks real email delivery, not the build), Q-23 (what calls the reminder cron) | 10-events, 11-brochures, 12-access, 13-statistics, 15-cms-core, 16-admin-ui (theme, tokens, motion, confirmations stay) |

## Goal
Every admin screen looks and works like the client's design ("SAMS Global Website Redesign" artifact, play mode, 17 Dec 2026). Each feature the screens show also works for real: the page builder, event email, invitations, video testimonials, brochure covers and versions. The new SAMS Pay savings calculator page and its admin screen are added.

## Decisions (human, 2026-12-18)
| Question | Answer |
| --- | --- |
| Which screens | All screens, built the same as the design |
| Features the screens show that are not built | Build all of them in this spec (page builder, email, invitations, video testimonials, brochure covers and versions) |
| Demo banner, demo user switcher, "Shared site content" card | Build them (see Q-AD-1 for how they behave in a real, signed-in admin) |
| Sidebar items the design does not show (Enquiries lists, Media, Settings, Roles, Audit log) | Keep them |
| Calculator email code | Build it now |
| Users & access | Show the design's grid (one level per area per person, contact-data boxes). It saves to the person's role and extra permissions (spec 12 model stays) |
| Rich text editor | Payload Lexical, limited to Bold, Italic, Bulleted list, Numbered list, Subheading (where drawn) and Link, styled as drawn. Word/Docs paste comes from Lexical |
| Dark mode | Keep light and dark. Light matches the design; dark is derived from the same tokens |
| Rule for this spec | Nothing drawn is left out without asking the human first |
| Video testimonials (2026-12-20) | YouTube links only. No video upload, no Vimeo. Cover: optional uploaded image, else the YouTube thumbnail; alt text always required. Captions are set on YouTube (no `.vtt` upload); the editor confirms it before publishing. Transcript stays required. This answers Q-22 (video host: YouTube). The design's "Video source" (upload / link) choice is not built. Published videos show in two places: a "Video testimonials" block in About › Our partners, and the new public page `/what-our-partners-say/` (as drawn in `Testimonials.dc.html`). Optional fields as drawn: speaker name, speaker role, short quote; plus an optional video length (m:ss) shown on the play button. CSP: frame-only header `frame-src 'self' https://www.youtube-nocookie.com` |

## Scope
- **In — A. Admin shell:** header, demo banner, sidebar, signed-in cards, per-screen "View … ↗" link, page header pattern (breadcrumb, title, "Help with this screen", intro text, primary action), light/dark.
- **In — B. Screens (custom Payload views replace the stock list and edit views):** Overview, Product previews, Preview cards, Website statistics, Pages (list and editor), About › Our partners, Testimonials, Events & Insights, Brochures, Users & access, Help & Support, Calculator Enquiries, Homepage feature (AD-13).
- **In — C. SAMS Pay savings calculator:** public page, six-digit email code, stored enquiries, admin settings.
- **In — D. Page builder:** created pages, starters, sections and blocks, archive (410), restore, replacement at the same link, desktop and mobile preview.
- **In — E. Email:** event confirmation, reminders, joining link, one-off updates, send log, ICS; user invitations; calculator codes. Logged-only mode until Q-12 is answered (FR-EM-8).
- **In — F. Brochures:** cover from page one, page count, version n+1 with a safe switch, request panel and CSV.
- **In — G. Video testimonials:** YouTube link, cover (uploaded or YouTube thumbnail) with alt text, transcript, captions confirmation, publish gate, player; shown in About › Our partners and on the new `/what-our-partners-say/` page (decision 2026-12-20).
- **Out:** public-site pages other than the calculator, the 410 page and `/what-our-partners-say/`; changes to the access rules themselves (spec 12); Media on R2 (#29, not shown in the admin design). Anything else found in the design during gates 2–4 that is not listed here is raised with the human, not dropped.

## Requirements — copied from Notion "Functional Requirements" (2026-12-11)

### FR-AC Access control (the parts this spec touches)
| ID | Criterion |
| --- | --- |
| FR-AC-2 | An editor holds a level per content area: `none`, `edit` or `publish`. `edit` allows create, save and preview of drafts. `publish` allows putting changes live and implies `edit`. |
| FR-AC-3 | Data permissions are separate from content areas: view registrations, export registrations, email registrants, view brochure requests, export brochure requests. |
| FR-AC-5 | Every save, publish, export and email request re-checks permission server-side from the stored role. A hidden button is not access control. |
| FR-AC-7 | Remove, archive, restore and replacement-publish actions write an audit row with user, timestamp, entity type, entity id and slug. |

Note: FR-AC-1 was changed on 2026-12-11 (roles are records, one role plus extra permissions). The Users & access grid edits that model (decision above).

### FR-PG Page lifecycle
| ID | Criterion |
| --- | --- |
| FR-PG-1 | Built-in pages accept routine edits and can never be removed, archived or replaced. |
| FR-PG-2 | Created pages are made from a starter: blank, event, product launch or programme introduction. |
| FR-PG-3 | Removing a draft created page is administrator-only and allowed only when the page has never been published. A page that has ever been published returns 409. An editor attempting it returns 403. |
| FR-PG-4 | Archiving and restoring a published created page is administrator-only. An archived page keeps its record and its URL returns HTTP 410, never 404, so a reused slug cannot resolve to the wrong content. |
| FR-PG-5 | A replacement at the same URL is administrator-only to create and to publish. It is stored as a separate draft linked to the original and must never be routable. |
| FR-PG-6 | Publishing a replacement copies its content into the original record as a new version, keeping the URL and the ID, clears archived status, and deletes the replacement draft. |
| FR-PG-7 | An editor with `pages` edit rights may edit and save a replacement draft but may not publish it. |
| FR-PG-8 | Slug checks on create and rename reject the reserved list, every built-in page route, every policy route, and any slug held by another created page including drafts and archived pages. The error names which page or route holds it. |
| FR-PG-9 | Titles may repeat. Slugs may not. |
| FR-PG-10 | Reserved slugs: `terms-and-conditions`, `privacy-policy`, `data-processing-agreement`, `data-security`, `admin`, `products`, `institutions`, `agencies`, `about`, `contact`, `book-a-demo`, `brochures`, `events-and-insights`, `agent-maturity-programme`, `what-our-partners-say`, `api`, `login`. |

### FR-PB Page builder
| ID | Criterion |
| --- | --- |
| FR-PB-1 | A page is a hero plus ordered sections. A section has a layout, a background from the approved set, an optional heading, a hidden flag and two columns of blocks. |
| FR-PB-2 | Layouts: full width, two equal columns, wide column with right sidebar, left sidebar with wide column. Column ratios 1fr, 1fr 1fr, 2fr 1fr, 1fr 2fr. |
| FR-PB-3 | Backgrounds are warm white, pale blue-grey and deep teal only. |
| FR-PB-4 | Block types: text, image, button, download, agenda, speakers. |
| FR-PB-5 | Switching a section to full width preserves every block: the second column follows the first, and the split point is remembered so switching back restores placement. |
| FR-PB-6 | A block counts as filled only per type: text needs non-placeholder prose; image needs a source; button needs both label and href; download needs a brochure or a file; agenda needs at least one titled item; speakers needs at least one name. |
| FR-PB-7 | Unfilled blocks and hidden sections never render publicly. |
| FR-PB-8 | Lines that are only a bracketed starter hint, such as `[Session title]`, are never published. |
| FR-PB-9 | An internal button or download may only point to a published, non-archived target. A page with a broken internal reference cannot be published, and the error names the target. |
| FR-PB-10 | Pasted HTML from Word or Google Docs converts to the stored format, preserving paragraphs, line breaks, bold, italics, lists, subheadings and links. Styles, fonts and colours are discarded. |
| FR-PB-11 | Pasted plain text preserves line breaks and converts bullet characters to list items. |
| FR-PB-12 | Only `https`, `mailto`, `tel`, in-page anchors and internal routes are accepted as hrefs. Anything else is rejected. |
| FR-PB-13 | The admin preview, the mobile preview and the published page render through one shared code path. |

### FR-BR Brochures
| ID | Criterion |
| --- | --- |
| FR-BR-1 | Each brochure has one permanent page at `/brochures/<slug>`. The slug never changes, so the URL and the request history survive a PDF replacement. |
| FR-BR-2 | Upload accepts `application/pdf` only, verified server-side by the `%PDF-` signature, up to 30 MB. Stored in shared media storage, never in the browser. |
| FR-BR-3 | On upload the server reads the page count and renders page one to a JPEG cover. If either fails the upload is rejected with a clear message. |
| FR-BR-4 | An editor-supplied cover is kept unless they explicitly choose to use page one. |
| FR-BR-5 | Publishing a replacement creates version n+1 at the same URL. The live pointer switches only after the new file is stored and readable. Older versions are retained for the request log and are never deleted on replace. |
| FR-BR-6 | A draft brochure stays private and its files are never publicly linked. |
| FR-BR-7 | Download requires the form. The request stores name, email, organisation, slug and version, then returns a short-lived signed URL that streams the current published file with `Content-Type: application/pdf` and `Content-Disposition: attachment`. |
| FR-BR-8 | If the file is missing or unreadable the endpoint returns 404 or 410, the page shows the contact email, and the failure is logged for the team. |

### FR-TS Testimonials
| ID | Criterion |
| --- | --- |
| FR-TS-1 | One shared set feeds both the About page and `/what-our-partners-say`. Both read the same published rows. |
| FR-TS-2 | Each record has a published version, an optional draft and an archived flag. Published order is stored separately from any draft order. |
| FR-TS-3 | Quote wording and attribution are stored verbatim. Editing is a deliberate act, not a normalisation. |
| FR-TS-4 | A record in `check` review state does not publish until someone confirms it. |
| FR-TS-5 | Video, cover image and WebVTT captions go to shared media storage. Reject anything that is not `video/mp4`, `image/jpeg`, `image/png`, `image/webp` or `text/vtt`. MP4 uploads are capped at 200 MB. |
| FR-TS-6 | Uploaded video is served from a CDN with byte-range support, or through a hosted player with adaptive bitrate. |
| FR-TS-7 | Only `https://www.youtube-nocookie.com/embed/` and `https://player.vimeo.com/video/` are permitted in iframes, and both are listed in the CSP `frame-src` directive. |
| FR-TS-8 | A video testimonial cannot be published without a cover image with alt text, a transcript and a captions file. |
| FR-TS-9 | Video never autoplays and loads only when the visitor presses play. |
| FR-TS-10 | Create, edit, reorder and save drafts require `pages` edit rights. Publishing requires `pages` publish rights. Archive and restore are administrator-only. |

**Changed by the human, 2026-12-20 (YouTube links only). These replace the Notion text above for this spec:**
| ID | Criterion as built |
| --- | --- |
| FR-TS-5 | No video or captions upload. The optional cover goes to shared media storage as `image/jpeg`, `image/png` or `image/webp`. |
| FR-TS-6 | Video is served by YouTube's hosted player (adaptive bitrate). Nothing is served by the app. |
| FR-TS-7 | Only `https://www.youtube-nocookie.com/embed/` is permitted in iframes. The editor pastes any YouTube link (watch, youtu.be, shorts, embed); the server stores the video ID and builds the nocookie embed URL. The host must be listed in the CSP `frame-src` directive. |
| FR-TS-8 | A video testimonial cannot be published without a valid YouTube video ID, alt text for the cover (uploaded or YouTube thumbnail), a transcript, and the confirmation "Captions are switched on for this video on YouTube". |
| FR-TS-9 | Unchanged. The player sets `cc_load_policy=1` so captions show by default. |

### FR-EV Events and registrations
| ID | Criterion |
| --- | --- |
| FR-EV-1 | An event keeps one permanent page at its slug. Before its end date it shows registration; afterwards it shows the recap. |
| FR-EV-2 | Listing tabs are upcoming events, past events, webinars and articles, driven by `?tab=`. Upcoming is the default. |
| FR-EV-3 | A past webinar moves to the Webinars tab automatically once it has taken place. No manual step. |
| FR-EV-4 | An archived event keeps its URL and write-up but leaves every listing. |
| FR-EV-5 | Public pages read only published versions. A draft never appears, new or edited. |
| FR-EV-6 | The agenda shows only days holding at least one titled session. Session speaker links are dropped if that speaker is removed from the event. |
| FR-EV-7 | A registration is confirmed to the visitor only once it is actually stored, on the server's success response. |
| FR-EV-8 | Tracking links are the event URL with `?src=<key>`. The source is recorded on the registration. |
| FR-EV-9 | Registrations can be viewed and exported as CSV only with the matching data permission. |
| FR-EV-10 | A webinar is a single day unless it is a historical listing known only by month. |

### FR-EM Email
| ID | Criterion |
| --- | --- |
| FR-EM-1 | Templates and reminder timings are stored on the event record and follow its draft, preview and publish steps. |
| FR-EM-2 | Saving a draft never sends or schedules anything. |
| FR-EM-3 | Placeholders `{first_name}` and `{event}` are substituted at send time. |
| FR-EM-4 | Reminder offsets available: 1 week, 3 days, 1 day, 3 hours, 1 hour and 15 minutes before start. A webinar defaults to 1 day and 1 hour; an in-person event defaults to 1 day. |
| FR-EM-5 | Reminder send times are computed from the event start in the event's own time zone, defaulting to 09:00 for an in-person event with no start time. |
| FR-EM-6 | Every outbound email carries an ICS attachment with the correct `TZID`, or `VALUE=DATE` when the event has no times. |
| FR-EM-7 | A webinar's Google Meet link appears only in email to registered attendees, never in public event data, and the email states it should not be shared. |
| FR-EM-8 | When no sender is configured, every send is recorded in the log with status `logged` and nothing is delivered. |
| FR-EM-9 | Rescheduling an event deletes unsent reminders and rewrites them. Sent rows are never modified. |
| FR-EM-10 | A reminder row is claimed and marked sent in one transaction, so a concurrent scheduler run cannot double-send. |

### FR-FM Public forms (apply to the calculator)
| ID | Criterion |
| --- | --- |
| FR-FM-3 | Every public write endpoint is rate-limited per IP. |
| FR-FM-4 | Submissions are retrievable in the admin. Who may view and export them is governed by data permissions. |
| FR-FM-5 | Validation errors render inline next to the field, not as a page-level banner. |

## Requirements — new (from the design, 2026-12-18)

### AD-S Admin shell
| ID | Criterion |
| --- | --- |
| AD-S1 | Header bar as drawn: SAMS GLOBAL logo, divider, "Website admin", "Demo" pill where drawn, orange underline; right side a "View … ↗" link per screen (View website, View live site, View About page, View What our Partners Say, View the calculator). |
| AD-S2 | Sidebar as drawn: Overview; WEBSITE CONTENT: Homepage (Product previews, Preview cards, Website statistics), Pages with an expand button listing every page, About › Our partners, Testimonials, Events & Insights, Brochures, Calculator Enquiries; ADMINISTRATION: Users & access; SUPPORT: Help & Support; "SIGNED IN AS" cards and the role description. The kept extras (Enquiries lists, Media, Settings, Roles, Audit log) are placed in this structure (plan decides where, human approves). |
| AD-S3 | Each item shows only when the signed-in user can read it (spec 16 R3 stays). |
| AD-S4 | Page header pattern: breadcrumb, H1, "Help with this screen" link where drawn, intro paragraph, primary actions top right. |
| AD-S5 | Light mode matches the artboards at 1440px. Dark mode uses the same layout with dark tokens and meets WCAG 2.2 AA. |
| AD-S6 | The demo banner, the signed-in-as switcher and the "Shared site content" card are built as drawn and behave as answered in Q-AD-1. |

### AD Screens
| ID | Screen | Criterion (source artboard) |
| --- | --- | --- |
| AD-1 | Overview | Shortcut cards as drawn (Update homepage feature with its state pill, Replace a brochure, Create an event, Edit website copy), "Shared site content" card, Recent changes table with Item, Edited by (name), When, Status pills, and the sample note replaced by real audit data. `Admin.dc.html` |
| AD-2 | Product previews | Product tabs with status pills; status bar (title · status, "Live since", Save draft, Previewing draft, Publish); "Homepage introduction" (Heading, Introduction, In practice example); "Panel text" (Title, Supporting text, Link text, Destination link); "Summary" computed from rows; "Example claims" rows with status dot and remove; sticky "Draft preview" panel on the right, "As it appears in the hero", rendered by the public component. "Create a preview card" button. `Admin-ProductPreviews.dc.html` |
| AD-3 | Preview cards | "Your cards" list with status beside the editor; "Create a preview"; fields as drawn (Name in the admin, Eyebrow, Heading, Subtitle, Details and Body rich text, Photo: choose existing or upload, alt text, focal point left/right and top/bottom, zoom, phone crop 16:9 and desktop preview, "Button goes to", "Show this card on"); Save draft, Publish, Archive. `Admin-CustomPreviews.dc.html` |
| AD-4 | Website statistics | Tabs Library / Homepage / Product pages / About us; Library grouped by product with large figure, label, "Used in N places", status; editor (Product, Display format, Value, "Shows as", Label, Reporting note, Illustrative checkbox, "Used on" list with "Edit placement"); Save draft, Preview, Publish, Archive; previews of every section that uses the figure; placement tabs edit slots with ↑ ↓ Remove and "Add to section" within FR-ST-4 limits. `Admin-Statistics.dc.html` |
| AD-5 | Pages | List with Page, Link, where linked from, Status, Edit; "Show archived pages"; "Create a page" (Start from a starter). Editor: status bar (Save draft, Publish, View page, Archive, Restore, Replace at this link); Hero (image thumbnails, upload, focal point, zoom, "Use the page's own photo and crop", headline and copy); Optional sections; Sections builder (↑ ↓ Duplicate Remove, layout, background, ← Left / Right →, Add block, Add section, agenda days and sessions, speakers, Add a statistic); "Page preview" Desktop / Mobile through the public render path. Built-in pages: routine edits only. `Admin-LandingPages.dc.html`, `page-builder.js`, `Page.dc.html` |
| AD-6 | About › Our partners | One section editor: status bar (Save draft, Preview section, Publish); warning when testimonials need checking; "What our customers say" panel linking to Testimonials; "Development partners" cards (logo, Up, Down, Remove, Institution name …, Add a development partner); "Strategic collaborations" (Move up, Move down, Add a collaboration); "SAMS Pay figure". `Admin-Partners.dc.html` |
| AD-7 | Testimonials | "Order on the site" numbered list with ↑ ↓, Save order, Publish order, Discard order changes (FR-TS-2 separate published order); "Add a written testimonial", "Add a video testimonial"; editor with Type, Video source, Save draft, Preview, Publish, Archive, Restore, Delete draft, confirm "Archive testimonial". `Admin-Testimonials.dc.html` |
| AD-8 | Events & Insights | Filter chips All / Events / Articles / Drafts / Archived; table with date badge, title and link, type, status, last edited (who · when or "Imported from the live site"), Edit; "Create an event", "Create an article". Editor: event type, Edit link / Use automatic link, event image, rich text, speakers, agenda days and sessions with ↑ ↓, write-up after the event, Save draft, Preview, Publish, Unpublish, "Preview: public page"; registrations with Export CSV; tracking links (Create link, Copy, Remove); Confirmation email; Scheduled reminders; "Send the new joining link"; "Send a one-off update"; Send log. `Admin-Events.dc.html` |
| AD-9 | Brochures | Table: Brochure and link, Section, Status, PDF (version · size), Requests, Edit; "Create a brochure". Inline editor below (Title, Permanent URL locked after publish, PDF, cover, "Use page one of the PDF", Discard changes, Save draft, Publish, Unpublish) and "Requests: <brochure>" panel (date and file version, name, email, organisation) with Export CSV and Export all. `Admin-Brochures.dc.html` |
| AD-10 | Users & access | "People with access" list (initials, name, summary, role pill); "Invite someone"; "Pending invitations"; person panel: Role (Content editor / Administrator), Content areas grid (No access / Edit and preview / Publish), Contact data checkboxes, Discard changes, remove access with "Yes, remove access" confirm. "Only administrators can manage users". `Admin-Users.dc.html` |
| AD-11 | Help & Support | Large search with suggested searches, "N guides in N areas", "Browse by area" with counts, guide shown on the right (area, title, intro, "Where to start", numbered steps). Guides cover every feature in this spec. `Admin-Help.dc.html`, `help-data.js` |
| AD-12 | Calculator Enquiries | See CA-A below. Artifact artboard "Admin: Calculator Enquiries" (not in the local design copy). |
| AD-13 | Homepage feature | The "Update homepage feature" shortcut opens an editor for the homepage featured slot (`site-data.js` homepage featured slot; grep it). The plan copies its fields and states from the design (Q-AD-8). |

### CA SAMS Pay savings calculator (artifact artboards "SAMS Pay savings calculator" and "Admin: Calculator Enquiries", read 2026-12-18)
| ID | Criterion |
| --- | --- |
| CA-1 | Page under SAMS Pay with breadcrumb Home / For institutions / SAMS Pay / Savings calculator, SAMS Pay sub-header "Commission processing savings calculator", H1 "What does manual commission verification cost your university?" and the intro. Route confirmed at plan (Q-AD-6). |
| CA-2 | Step 1 "Access the calculator": Full name, Work email, University or institution, Job title, all required; "Email me a code" sends a six-digit code; the privacy text with Privacy Policy link. Personal and temporary email addresses are rejected using the domain list staff edit in Calculator settings (Q-AD-4). |
| CA-3 | Code check: the calculator opens only after the right code. Codes expire and attempts are limited (values in plan). Code requests and checks are rate-limited (FR-FM-3). |
| CA-4 | Before verification, Step 2 shows the "You'll see" list and the benchmark box. After it, "Your details" summary with "Change your details". |
| CA-5 | Inputs: Country (type to search), Currency (suggested from country, changeable), New international students per year, Agent-recruited proportion (0–100 %, slider and number), Additional annual commission claims, Manual verification time per claim (1–30 min), Staff employment cost per productive hour (slider; GBP illustration £20; local currency, no exchange rates). Starting values come from the admin settings. |
| CA-6 | Results: claims = students × agent % + additional; instant verifications = claims × benchmark rate; manual workload hours = claims × minutes ÷ 60; manual cost = hours × hourly cost; staff time released = instant × minutes ÷ 60; equivalent staff cost = released × hourly cost; working days = released ÷ working-day hours. Check: 5,000 / 60 % / 0 / 10 min / £20 / 78.6 % / 7.5 h gives 3,000; 2,358; 500 hours; £10,000; 393 hours; £7,860; about 52 days. |
| CA-7 | Benchmark box "78.6 % Instant verification benchmark", "42,636 of 54,237 lifetime SAMS Pay commission claims turned green immediately after verification", "What this benchmark means" disclosure; disclaimers and "The savings don't stop here" panel as drawn. |
| CA-8 | "Request a personalised business case" and "Book a SAMS Pay demonstration" record the choice on the enquiry; the second goes to the demo form with SAMS Pay pre-selected (FR-FM-2). |
| CA-9 | An enquiry is stored on the server only for a verified email. It keeps the inputs, the results and a copy of the benchmark and assumptions in force, so later setting changes don't alter it. |
| CA-A1 | Admin "Calculator Enquiries": breadcrumb "SAMS Pay / Commission processing savings calculator", "View the calculator ↗"; "Qualified enquiries" table: Date and time, Name, Work email, Email verified, Verified on, Institution, Job title, Country, Currency, Calculator inputs, Estimated annual claims, Hours released, Equivalent staff cost, Asked for, Benchmark; filters country, institution, date range; Export CSV of the filtered list. |
| CA-A2 | New data permissions: view calculator enquiries, export calculator enquiries. Checked on the server (FR-AC-5). |
| CA-A3 | "Calculator settings": Instant verification benchmark (Benchmark rate %, Lifetime claims, Instantly verified claims), Assumptions (Working day hours, UK staff cost per productive hour £), Starting values for visitors (New international students 5000, Agent-recruited 60 %, Additional annual claims 0, Minutes to verify a claim 10, range 1–30); help text under each field as drawn; "Using the default settings." state; Reset to defaults, Save settings. Changes are audited (FR-AC-7). |

## Open questions (answered by the human, 2026-12-18)
| ID | Question | Answer |
| --- | --- | --- |
| Q-AD-1 | The design's demo banner says the admin "opens without signing in", and the "Signed in as (demo)" switcher swaps between users. How do they behave in the real admin? | Sign-in stays required. The banner shows only in `dev`. The switcher becomes "View as" for administrators: a read-only preview of what another role sees, never a sign-in as that person |
| Q-AD-2 | Where does the calculator's "Use demo access" (skips the email code) work? | `dev` only; hidden and refused by the server in production |
| Q-AD-3 | What does the "Shared site content" card say in the real admin? | When the site was last published, by whom, and that drafts are visible only to signed-in staff |
| Q-AD-4 | What decides "personal and temporary email addresses"? | A free-mail and disposable-domain list that staff edit in Calculator settings (seeded with common domains) |
| Q-AD-5 | Where does a calculator enquiry go besides the admin list? | Admin list only for now; email or CRM push follows Q-11 |
| Q-AD-6 | Calculator route and links? | `/products/sams-pay/savings-calculator/`, linked from the SAMS Pay product page and For institutions |
| Q-AD-7 | Keep the Overview's "Needs attention" (not in the design)? | Keep it, styled like the design's cards, below the shortcuts |
| Q-AD-8 | "Update homepage feature" is drawn as "Being built next". | Build the homepage feature editor in this spec so the card works (AD-13) |

## Design sources
- Local copy: `SAMS-canvas-build-1796807497-796e/project/` — `Admin.dc.html`, `AdminNav.dc.html`, `admin-ui.css`, `Admin-ProductPreviews.dc.html`, `Admin-CustomPreviews.dc.html`, `Admin-Statistics.dc.html`, `Admin-LandingPages.dc.html`, `page-builder.js`, `Page.dc.html`, `Admin-Partners.dc.html`, `Admin-Testimonials.dc.html`, `Admin-Events.dc.html`, `Admin-Brochures.dc.html`, `Admin-Users.dc.html`, `Admin-Help.dc.html`, `help-data.js`. Grep `site-data.js`; never read it whole.
- Artifact only (newer than the local copy): "SAMS Pay savings calculator", "Admin: Calculator Enquiries". Their text is recorded in `plan.md` § G (read 2026-12-18).
- Comparison of the running admin against the artifact, 2026-12-18 (Chrome, 1557px): every screen except Help differs in layout; Help differs in styling only.

## Approach (for the plan to detail)
- Payload official slots only: `admin.components.views.list.Component` and `views.edit.default.Component` (or `edit.root` where the design drops Payload's document controls), plus custom root views. Saving, drafts, versions, validation and access stay Payload's (forms use Payload's form state or the Local API on the server).
- Screens are server components for data; client components only for interaction (listed at Gate 2 with a reason each, constitution §2).
- All design values from `theme.css` tokens (constitution §3). The public render path is reused for every preview (FR-PB-13).
- Schema changes go through migration files for human review (constitution §6).
- Suggested build order for the plan: shell → Overview → simple lists (Events, Brochures, Testimonials, Users) → editors with previews → calculator → email → page builder → video. The plan may split gate 4 into stages with a human check after each.

## Client boundaries
Listed per component at Gate 2. Expected: preview panels that update while typing, sliders and focal-point pickers, reorder controls, the section builder, the calculator inputs, the code entry, filter chips, the demo switcher.

## Verify
1. `pnpm lint:css`, `pnpm lint`, `tsc --noEmit`, `pnpm test:int`, `pnpm build` pass.
2. Browser, light, 1440px: each screen in AD-1 … AD-12 side by side with its artboard in the artifact; screenshots saved; differences listed and either fixed or approved by the human.
3. Browser, dark, 1440px and 375px: every screen, no sideways scroll, AA contrast spot checks.
4. Role checks (human, signed in): Administrator, a Content editor with mixed levels, a user with only Brochures; each sees and can do only what the grid allows; direct API calls outside it return 403.
5. Unit tests: calculator formulas (CA-6 check values), code expiry and attempt limit, email domain check, page-builder fill rules (FR-PB-6/7/8), slug rules (FR-PG-8/10), reminder time computation (FR-EM-4/5), ICS output (FR-EM-6), grid-to-role mapping.
6. Integration tests: replacement publish keeps URL and ID (FR-PG-6); archived page returns 410 (FR-PG-4); brochure version n+1 switch (FR-BR-5); reminder claim is single-send (FR-EM-10); logged-only email mode (FR-EM-8); calculator enquiry stored only after verification (CA-9).
7. Help: every feature in this spec has a guide; every guide link resolves.
8. Spec 16 upgrade guards updated: reference screenshots re-taken for the new screens.
