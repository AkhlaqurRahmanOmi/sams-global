# 10-events — plan

Gate 5 (verified, signed off 2026-12-12). Implements `spec.md`. Starts after 09's migration is applied (both change SitePages). Reuses 08's form atoms (`Input`, `FieldError`), `FormField`, `src/lib/contact/rate-limit.ts` and its Server Action pattern; 04's `Hero`; 03's `Breadcrumb`, `JsonLd`, `hrefField`.

## Phone layout (mobile-first, decided before any CSS)

| Part | base (phone) | `--bp-sm` 480 | `--bp-md` 768 | `--bp-lg` 1024 / `--bp-xl` 1440 |
| --- | --- | --- | --- | --- |
| Listing hero | 04 `Hero`. | — | — | As drawn. |
| Tab bar | Pale bar; `nav` > list of four equal pills (`flex 1 1 0`), min-height 44px, short labels, `--fs-ui` 600; selected `--brand-strong` fill. | Full labels. | Pills auto width. | As drawn. |
| Panel head | h2, intro (muted), share row: "Link to this view:" + URL text (wraps, `overflow-wrap: anywhere`) + Copy link pill. | — | Share row on one line. | As drawn. |
| Event card | One column. White card, `--border-hairline`, `--radius-xl`, padding `--space-5`: date tile (fixed width token, day on pale, month strip `--accent-orange` with `--deep-ink`) beside type label, title (`--fs-card`), location, summary, "View event →". Featured: top rule `--border-width-accent` orange, label above title, title `--fs-title-sm`. | — | — | Two columns; featured spans both. Padding `--space-6`. |
| Year group | h3 year, then cards. | — | — | — |
| Article card | Title (link out ↗), summary, "{date} · {publisher}". | — | — | Two columns. |
| Event hero | 04 `Hero` (events photo) with breadcrumb (inverse), status pill (upcoming: `--accent-orange`/`--deep-ink`; past: translucent on dark), h1, meta, summary. | — | — | As drawn (copy max 640px). |
| Simple panel | White card, orange top rule, `--radius-xl`, padding `--space-6`: h2, text, button (`Button` accent) full width. | — | Button auto width, beside text. | As drawn. |
| SAMS form | Stack: h2 + facts list + speakers, then form card (as 08 form card, orange top rule): Name, Work email, Organisation, submit full width, footnote. Success: `--ok-fg` top rule card, `role="status"`, h3, `dl` facts, text. | — | — | Two columns `1 1 380px` each. |
| Past view | Aside card "Event details" (`dl` with icons) above main column; main: about/recap paragraphs and lists, recording facade (16∶9, poster `--surface-inverse`, play button 44px+), links row, details, agenda (day header `--brand-strong` band, sessions rows), closing link. | — | — | Aside right, `position: sticky; top: header + --space-6`, `1 1 300px` max 440px; main `2 1 520px`. Agenda rows: time column fixed, title/desc beside. |

New tokens (role-named, only if none fits): `--date-tile-w`, `--event-aside-max-w`, `--video-ratio`.

## Approach
1. **Collections** (`payload-expert`):
   - `src/payload/collections/Events.ts` (slug `events`): fields per spec, grouped in admin tabs (Basics, When and where, Registration, Text, Speakers and agenda, Links); conditional fields (`admin.condition`) by `type`, `kind`, `registration`; `versions.drafts`; access read `authenticatedOrPublished`, write `authenticated`; hooks: `beforeValidate` rules, `beforeChange` slug lock and agenda speaker cleanup, `afterChange`/`afterDelete` revalidate tag `events`; `admin.useAsTitle: 'title'`, columns title, type, kind, startDate, archived, `_status`; default sort `-startDate`.
   - Agenda `sessions.speakers`: `select` `hasMany` with options filled at runtime is not possible; use `text` `hasMany` (Payload `text` with `hasMany: true`) validated against `speakers[].name`.
   - `src/payload/collections/Registrations.ts` (slug `registrations`): fields per spec, all `admin.readOnly`, `ipHash` hidden; access create/update `() => false`, read/delete `authenticated`; indexes `ipHash`, `createdAt`, compound (`event`, `email`); columns createdAt, event, name, organisation, email, source.
   - Register both in `payload.config.ts`.
2. **Fields** `src/payload/fields/eventsContent.ts` → `eventsContentTab` (named `events`, condition `key === 'events'`). SitePages adds it. `pnpm generate:types`, `pnpm generate:importmap`.
3. **Migration** `pnpm payload migrate:create events`; review SQL (new tables, enums, `events_*` columns only); seed all 18 records from `site-data.js` `events` in file order (published; `registration`: Live Labs `interest`, attending `external` only if a register URL exists else `none`, others `none`; `about`, `recap`, `featured`, `featureLabel`, `organiser`, `role`, `articleUrl`, `recordingUrl` as given) and the tab text from `heads` and the empty states. `down()` drops only what `up()` added. **Not applied by an agent.**
4. **Logic** `src/lib/events/` (`nextjs-expert`), pure and unit-tested:
   - `dates.ts`: `todayIn(tz, now)`, `isUpcoming(e, today)`, `dateTile(start, end)`, `isMonthOnly(label)`.
   - `lists.ts`: `splitEvents(events, today)` → `{ upcoming, pastByYear, webinars, articles }` (archived dropped, sorts per spec); `resolveTab(raw)`.
   - `text.ts`: `parseEventText(raw)` → blocks (paragraph | list with intro).
   - `view.ts`: `eventStatus(e, today)`, `actionPanel(e)` (mode → heading, text, href, label, external), `factsFor(e, upcoming)`, `agendaFor(e)` (drops untitled days, unknown speakers).
   - `youtube.ts`: `youtubeId(url)` (youtube.com/watch, youtu.be, /embed/ only).
   - `validate.ts`: `validateRegistration(input)`, `cleanSource(raw)`.
5. **Data** `src/lib/events-data.ts`: `getPublishedEvents()` (`unstable_cache` key `['events','v1']`, tag `events`, published only, depth 0); `getEventBySlug(slug)` (filters the cached list; type `event` only); `getEventsContent()` (key `['events-content','v1']`, tag `pageCacheTag('events')`).
6. **Server Action** `src/app/(site)/events-and-insights/[slug]/actions.ts` `registerForEvent(prev, formData)`: steps per spec Decisions; IP and hash via 08's helpers; `payload.count` on `registrations` for the window; duplicate check `event + email`; `payload.create` with `overrideAccess: true`; typed result states (`sent`, `invalid`, `limited`, `closed`, `error`).
7. **Components**:
   - Atoms: `DateTile`, `StatusPill`, `CopyLinkButton` (client).
   - Molecules: `EventCard`, `ArticleCard`, `FactList`, `AgendaDay`, `YouTubeFacade` (client).
   - Organisms: `EventTabs` (link tabs + panel head + share row), `EventList` (panels and empty states), `EventAction` (simple panel or form side), `RegisterForm` (client, `useActionState`), `EventRecap` (aside + main).
8. **Pages:**
   - `src/app/(site)/events-and-insights/page.tsx`: reads `searchParams.tab`, today in `Europe/London`, renders hero + tabs + list; `generateMetadata` (canonical without query).
   - `src/app/(site)/events-and-insights/[slug]/page.tsx`: `getEventBySlug` or `notFound()`; reads `searchParams.src` and passes it to the form as a hidden input; hero from the `events` record photo with event text; upcoming vs past view; JSON-LD; `generateMetadata` (title "{title} — SAMS Global", description = summary, canonical `/events-and-insights/<slug>/`, OG).
9. **Tests** `tests/int/events.int.spec.ts`: every function in step 4, with fixed `today` values (before, on, after an event's end; month-only webinars; archived).

## Files
| Path | Change |
| --- | --- |
| `src/payload/collections/{Events,Registrations}.ts`, `src/payload.config.ts` | New, registered |
| `src/payload/fields/eventsContent.ts`, `src/payload/collections/SitePages.ts` | New tab |
| `migrations/<ts>_events.{ts,json}`, `migrations/index.ts` | Generated + seed |
| `src/lib/events/{dates,lists,text,view,youtube,validate}.ts`, `src/lib/events-data.ts` | New |
| `src/app/(site)/events-and-insights/page.tsx`, `[slug]/page.tsx`, `[slug]/actions.ts` | New |
| `src/components/atoms/{DateTile,StatusPill,CopyLinkButton}/` | New |
| `src/components/molecules/{EventCard,ArticleCard,FactList,AgendaDay,YouTubeFacade}/` | New |
| `src/components/organisms/{EventTabs,EventList,EventAction,RegisterForm,EventRecap}/` | New |
| `src/styles/theme.css` | Role tokens only if needed |
| `tests/int/events.int.spec.ts` | New |
| `src/payload-types.ts`, `importMap.js` | Regenerated |

## Schema
New tables `events`, `_events_v` and their array tables (`speakers`, `agenda`, `agenda_sessions`, `agenda_sessions_speakers` texts), enums for `type`, `kind`, `registration`; `registrations` (+ rels to events) with indexes. New `events_*` columns on `site_pages`/`_site_pages_v`. **Data Model change at gate 5:** EVENTS (arrays instead of SPEAKERS/AGENDA sub-tables), REGISTRATIONS (adds `ip_hash`, `source`); SITE_PAGES events fields.

## Subagents
- `payload-expert`: steps 1–3.
- `nextjs-expert`: steps 4–6, 8–9.
- `theme-css-expert`: step 7 CSS and tokens.
- `spec-reviewer`: before gate 5.

## Risks
- Enum vs Notion's "not an enum" note: flagged in the spec for the human; if refused, swap `type`/`kind`/`registration` to `text` with validation and a custom admin select before the migration is created.
- "Today" is computed in `Europe/London`; an event abroad ends on its local date. Acceptable: events are listed by date only.
- `text` `hasMany` for session speakers: confirm the Postgres adapter stores it as its own table (Context7 / Payload docs) before writing the migration.
- Personal data in `registrations`; readable by any signed-in user until #38/#19/#20.
- Nobody gets an email (Q-12): visitors are told "we'll be in touch"; the team must check Admin → Registrations. Say so at gate 5.
- No CSP exists yet; when one is added (launch), `frame-src` must allow only `youtube-nocookie.com` and `player.vimeo.com` (FR-TS-7). Note on #71/#73.
