# 10-events — Events and Insights listing, event pages and stored registrations

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 5 — verified (signed off 2026-12-12) | #32 Build the events collection with type and kind variants; #33 Build speakers and agenda (as arrays on the event); #34 Build the Events and Insights listing with four tabs; #35 Build the event detail page with pre and post event states; #36 Build the registration form and endpoint (stored, no email) | FR-EV-1, FR-EV-2, FR-EV-3, FR-EV-4, FR-EV-5, FR-EV-6, FR-EV-7, FR-EV-8 (source recorded only), FR-EV-10, FR-FM-3, FR-FM-5, FR-SE-1, FR-SE-3 (Event, BreadcrumbList), FR-PB-8, FR-PB-12, FR-TS-7/FR-TS-9 (recording player), Q-12, Q-23; constitution §2–4, §6, §7 | Q-12: no email, so no confirmation, calendar invite or webinar joining link is sent; the success text says the team will be in touch. Events hero photo: an editor uploads it | 04-hero, 05 (`noBracketHint`, SitePages tabs), 08-contact (form atoms, `FormField`, rate-limit helpers, Server Action pattern), 09-about-legal (its migration first) |

## Goal
`/events-and-insights/` lists upcoming events, past events, webinars and articles from a new **Events** collection, and every event has one permanent page at `/events-and-insights/<slug>/` that shows registration before it ends and the write-up afterwards. Visitors can register for SAMS events; registrations are **stored in the CMS** (decision 2026-12-11) and read by the team in the admin. Email follows Q-12.

## Scope
- **In — CMS:**
  - **Events** collection (#32, #33): event or article; kind in-person, attending or webinar; dates, times, place, text, registration mode, recording and links, speakers and agenda as arrays, featured, archived. Drafts.
  - **Registrations** collection (#36): written only by the event page's Server Action; readable and deletable by signed-in users.
  - An **Events content** tab on the `site_pages` record with `key = events`: tab labels, panel headings, intros and empty-state text.
  - One migration adding all of it and seeding the 18 events and articles from `site-data.js`. A human applies it.
- **In — listing `/events-and-insights/`:**
  1. Hero (04 `Hero`, `events` record).
  2. Tabs Upcoming events, Past events, Webinars, Articles as links (`?tab=`, FR-EV-2), `aria-current` on the selected one; short labels on narrow phones.
  3. Panel heading, intro and "Link to this view: {url}" with a **Copy link** button.
  4. Panels: upcoming (soonest first); past events grouped by year, newest first, featured card wider with its label; webinars (past only, newest first, "Recording available" when set); articles (newest first, each linking out in a new tab). Each card: date tile, type label, title, location, summary, "View event →". Empty states as drawn, with "Ask about upcoming events" → `/contact/?type=enquiry`.
- **In — event page `/events-and-insights/<slug>/`:**
  - Hero (04 `Hero`, events photo): breadcrumb (Events and Insights / {tab} / {title}), status pill (Upcoming event / Upcoming webinar / Past event / Archived event), title, date · location, summary.
  - **Before the end date** (FR-EV-1): either the **simple panel** (heading, text, one button: organiser site, "Register your interest" or "Contact us" for invitation-only) or the **SAMS form** (facts, speakers, Register form → success panel "You're registered for {title}" with the facts).
  - **After the end date**: "Event details" aside (date, place or format, organiser, hosted by, our role, type) and the main column: about text or recap, recording player, write-up links (article, slides), "Event details" text and agenda for in-person events, and "All events and insights".
  - Article records have no page of their own: they link out.
- **In — SEO:** `generateMetadata` on both routes; JSON-LD `Event` and `BreadcrumbList` on event pages (FR-SE-3).
- **Out:**
  - Every email: confirmation, ICS, reminders, joining link (FR-EM-*, Q-12, #39–#44). The webinar joining link is never on the site (constitution §7).
  - Registration CSV export and data permissions (FR-EV-9, #38); per-source tracking link builder in the admin (#37). The `?src=` value is still recorded (FR-EV-8).
  - Speaker and agenda sub-collections (#33's original shape): arrays on the event instead (see Decisions).
  - Rich text editor for event text: plain text with paragraphs and "- " bullets, as the prototype (page builder, #58).
  - GA4 `event_registration` (FR-SE-7, Q-17).

## Requirements
| ID | Criterion |
| --- | --- |
| Notion #32 | Events collection with type and kind variants. "type is event or article; kind is in-person, attending or webinar. Neither is a Postgres enum." |
| Notion #33 | Speakers and agenda. "Days without a titled session are dropped. Removing a speaker clears their session links." |
| Notion #34 | Listing with four tabs. "Tab read on the server from ?tab=. Past webinars move automatically." |
| Notion #35 | Event detail page with pre and post event states. |
| Notion #36 | Registration form and endpoint. "Confirmation shown only on the server's success response." **Decision 2026-12-11 (human): store registrations now, no email.** |
| FR-EV-1 | An event keeps one permanent page at its slug. Before its end date it shows registration; afterwards it shows the recap. |
| FR-EV-2 | Listing tabs are upcoming events, past events, webinars and articles, driven by `?tab=`. Upcoming is the default. |
| FR-EV-3 | A past webinar moves to the Webinars tab automatically once it has taken place. No manual step. |
| FR-EV-4 | An archived event keeps its URL and write-up but leaves every listing. |
| FR-EV-5 | Public pages read only published versions. A draft never appears, new or edited. |
| FR-EV-6 | The agenda shows only days holding at least one titled session. Session speaker links are dropped if that speaker is removed from the event. |
| FR-EV-7 | A registration is confirmed to the visitor only once it is actually stored, on the server's success response. |
| FR-EV-8 | Tracking links are the event URL with `?src=<key>`. The source is recorded on the registration. |
| FR-EV-10 | A webinar is a single day unless it is a historical listing known only by month. |
| FR-FM-3 / FR-FM-5 | Rate-limited per IP; inline field errors. |
| FR-SE-1 / FR-SE-3 | Metadata on every route; `Event` and `BreadcrumbList` JSON-LD on event pages. |
| FR-TS-7 / FR-TS-9 | Only `youtube-nocookie.com/embed/` iframes; video loads only when the visitor presses play (applied to event recordings too). |

## Design sources
- `SAMS-canvas-build-1796807497-796e/project/EventsInsights.dc.html` (20 KB): hero, tab bar, share row, four panels and empty states; logic `tile()` (date tile rules), `card()`, `kinds`, `heads` (panel headings and intros).
- `…/project/EventPage.dc.html` (30 KB): hero lines 32–49; upcoming section 51–90 (simple panel, SAMS form, success); past section 92 on (aside facts, main column, recording, write-up links, details, agenda); logic `baseVals()` (facts per kind, action text per registration mode, `blocks()` paragraph/bullet parser, status labels).
- `…/project/site-data.js` (grep only): `events` (lines 164–186), `photos.events`, `S.isUpcoming` (276), `S.upcoming` / `S.past*` / `S.articles` (335–388).

## Decisions
| Decision | Why |
| --- | --- |
| **Events** fields: `title`\*, `slug`\* (unique, lower-case, read-only once first published), `type` (`event`, `article`), `kind` (`in-person`, `attending`, `webinar`; required when `type = event`), `organiser`, `role`, `featured`, `featureLabel`, `startDate`\*, `endDate` (defaults to start), `dateLabel`\* (as displayed, e.g. "15–16 September 2025", "November 2025"), `startTime`, `endTime` (HH:MM), `timeZone` (IANA, default `Europe/London`), `location`, `summary`\*, `about` and `recap` and `details` (textarea, paragraphs and "- " bullets), `registration` (`form`, `external`, `interest`, `invite`, `none`), `registerUrl` (`hrefField`, https; required for `external`), `recordingUrl` (YouTube https), `articleUrl`, `slidesUrl`, `externalUrl` (articles; required for `type = article`), `speakers[] {name\*, role, org}`, `agenda[] {heading, sessions[] {time, title, description, speakers (select from this event's speaker names, many)}}`, `archived`. Drafts on. | Mirrors the prototype's record. Dates are date-only; times are local to `timeZone`, ready for FR-EM-5. |
| `type`, `kind` and `registration` are Payload `select` fields, which Postgres stores as enums, the same as `submissions.type` in 08. **This departs from the Notion #32 note ("Neither is a Postgres enum")**; adding an option needs a migration either way. Flagged for approval. | Consistency with 08 and a real select in the admin without a custom component. |
| Validation (`beforeValidate`): `endDate ≥ startDate`; a webinar spans one day unless `dateLabel` is month-only (FR-EV-10); `external` needs `registerUrl`; `article` needs `externalUrl`; agenda session speakers must be names in `speakers` (dropped on save if a speaker is removed, FR-EV-6). | Server-side rules, not admin hints. |
| "Upcoming" = `type = event`, not archived, `endDate ≥ today` where today is the date in `Europe/London`. Past events = `kind ≠ webinar` and ended; Webinars = `kind = webinar` and ended (FR-EV-3); Articles = `type = article`. Archived events leave every list (FR-EV-4). Pure functions in `src/lib/events/` with `today` passed in; unit-tested. | One place for the rules; testable across dates. |
| The listing and event pages fetch published events through a cached query (tag `events`), but split them by date **per request**, so an event moves tab at midnight without a publish. | FR-EV-3 with no cron. |
| Date tile: single day "15 / SEP"; same-month range "15–16 / SEP"; cross-month "30–2 / SEP–OCT"; whole month "NOV / 2025"; whole year "2025 / YEAR". Ported from `tile()`; unit-tested. | As drawn. |
| Tabs are links (`?tab=…`), server-rendered; unknown values fall back to upcoming; canonical is `/events-and-insights/` without the query. **Copy link** is a tiny client button (`navigator.clipboard`), and the URL is also printed as text so the view works without JS. | Same pattern as 08's type tabs; FR-EV-2 reads the tab on the server. |
| Action panel by mode: `form` → SAMS form (only while upcoming); `external` or kind `attending` → "Visit the organiser's website" (new tab); `interest` → "Register your interest" → `/contact/?type=enquiry`; `invite` → "By invitation only" + "Contact us"; `none` → no panel. Headings and text as `baseVals()`. | As drawn. |
| **Registrations** fields: `event`\* (→ events), `name`\*, `email`\*, `organisation`\*, `source` (from `?src=`, `[a-z0-9-]`, max 40, else empty), `ipHash`, `createdAt`. Access: create/update `false`; read/delete signed in. Admin read-only; list shows date, event, name, organisation, email, source. | FR-EV-7/8, FR-FM-3, same shape and rules as 08's submissions. |
| `registerForEvent` Server Action: re-reads the event (published, `registration = form`, still upcoming, not archived) or refuses; honeypot; validates (name 120, email 254, organisation 160; messages as 08); rate limit 5 per IP hash per 10 minutes on `registrations`; a second registration with the same email for the same event stores nothing and shows the same success; stores with `overrideAccess`; returns success only after the row is stored (FR-EV-7). | Server is the only judge; no duplicate rows. |
| Success text (no email, Q-12): "You're registered for {title}" + date, time, venue or "Online" + "We've saved your place. We'll be in touch with joining details before the day." The form footnote becomes "We'll use these details to manage your place. Read our privacy policy." | The prototype's text promises an email that cannot be sent yet. |
| Text fields (`about`, `recap`, `details`) render through `parseEventText()`: blank line = paragraph; lines starting "- " or "• " = list items, with the preceding line as the list intro. Plain text only, no HTML. | The prototype's `blocks()`; no injection surface. |
| Recording: if `recordingUrl` is a YouTube URL, a `YouTubeFacade` (client) shows a poster button "Watch the recording" and loads `https://www.youtube-nocookie.com/embed/<id>` only on press, without autoplay after load beyond that press; plus "Watch on YouTube ↗". Other URLs show only the link. | FR-TS-7/9 applied to events; nothing third-party loads on page view. |
| Event content tab (`events`): `tabs {upcoming, past, webinars, articles}` each `{label, shortLabel, heading, intro, empty}`; `emptyCta` label. | Editors own the wording. |
| JSON-LD `Event` (name, startDate/endDate with time and offset when known, location or `VirtualLocation`, organizer, eventStatus scheduled, url) and `BreadcrumbList`. | FR-SE-3. |
| Slug lock: a `beforeChange` hook refuses a slug change once `_status` has ever been `published` (checks versions). | FR-EV-1 permanent page; links and registrations survive. |

## Phone layout (derived, mobile-first; the plan gives the full table)
- Listing: tabs are four equal-width pills in one row using short labels below `--bp-sm`; cards one column; date tile on the left of each card.
- Event page: hero as 04; action panel stacked, button full width; facts above the form; past view: aside above the main column; agenda sessions stack time over title.
- From `--bp-lg`: listing cards in two columns (featured spans both); event past view aside on the right, sticky.

## Client boundaries
- `RegisterForm` (`"use client"`): submit state, inline errors and the success panel without a reload (as 08's `ContactForm`; works without JS through the Server Action).
- `CopyLinkButton` (`"use client"`): the clipboard API.
- `YouTubeFacade` (`"use client"`): loads the player only on press.

## Verify
- [ ] One migration adds `events` (+ versions, arrays), `registrations` and the `events_*` content fields, and seeds the 18 records (16 events/webinars, 2 articles) and the tab text. It changes no existing column. Not applied by an agent.
- [ ] `/events-and-insights/` defaults to Upcoming (empty state today, 2026-12-11); `?tab=past` groups by year with Beyond Compliance featured; `?tab=webinars` lists the two PIE webinars; `?tab=articles` links out in a new tab; `?tab=nope` falls back; canonical has no query.
- [ ] With a test event dated tomorrow (published, `registration = form`): it lists under Upcoming; its page shows the form; empty fields give inline errors; a valid registration shows the success panel and appears in Admin → Registrations with the right event and `source` from `?src=`; a second one with the same email stores nothing; the 6th from one IP in 10 minutes is refused; a filled honeypot stores nothing; with JS off a valid registration is stored.
- [ ] Changing that event's dates to yesterday moves it to Past (or Webinars for a webinar) with no other step, and its page shows the recap view.
- [ ] Archiving an event removes it from every tab but its URL still renders with "Archived event". A draft event or draft edit never shows. An unknown slug gives 404.
- [ ] Changing a published event's slug is refused. An agenda day with no titled session is not shown; removing a speaker drops them from sessions.
- [ ] The recording player loads nothing from YouTube until pressed, then plays from `youtube-nocookie.com`.
- [ ] REST refuses `POST /api/registrations` and anonymous `GET /api/registrations`.
- [ ] At 375px: no horizontal scroll on the listing and an event page; tabs fit one row. At 1440px both match the artboards.
- [ ] View source shows metadata on both routes and valid `Event` + `BreadcrumbList` JSON-LD on an event page.
- [ ] `"use client"` only in `RegisterForm`, `CopyLinkButton`, `YouTubeFacade`. No hex in TSX. `pnpm lint`, `pnpm lint:css`, `pnpm build`, `pnpm test:int` pass.
