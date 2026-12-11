# 04-hero — Hero, HeroBlend and CMS hero fields

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 5 — verified (signed off 2026-12-10) | #6 Hero organism with photo blend and crop · part of #17 (site_pages skeleton) | FR-EV-5, FR-PB-3, FR-PB-12; constitution §2–4, §6 | Hero photos missing (see Assets) — placeholder allowed | 03-site-shell (Button, `href` field, `lib/payload.ts`) |

## Goal
Two reusable hero organisms that match the artboards on desktop, are designed mobile-first for phones, and take their content (text, buttons, image, crop) from the CMS.

## Scope
- **In — CMS:**
  - A shared field group `src/payload/fields/hero.ts`: eyebrow, headline, intro, primary/secondary buttons, desktop image, phone image, crop x/y/zoom and note.
  - A `site_pages` collection skeleton with drafts: `key`, `name`, `route` and the `hero` group. Body overrides (`content_overrides`) come later in #17.
  - A migration creating `site_pages` and seeding hero text for the built-in pages listed in `site-data.js`. The `home` record gets its text but no image. A human applies it.
- **In — components:**
  - `Hero`: the photographic hero (homepage style). The photo is on the right, with a teal gradient behind white copy on the left.
  - `HeroBlend`: the two-column hero for the Agent Maturity page and CMS-built pages. The text column is solid teal and the photo has a fade layer on its left edge.
  - Atom `Eyebrow`. `HeroPicture` (molecule): art-directed `<picture>` with the phone source and desktop source.
  - `src/lib/hero.ts`: maps a `site_pages` hero (published only) to component props.
- **In — proof:** the placeholder `/` renders `Hero` from the `home` record.
- **Out:**
  - Section bodies and `content_overrides` (#17).
  - The page-builder hero editor and admin preview (Phase 5). Container queries are deferred until then.
  - The homepage's other sections (05-homepage).
  - Statistics in the hero.

## Requirements
| ID | Criterion |
| --- | --- |
| Notion #6 | "Focal point and zoom act on the image only, never the fade layer. Phone crop is a separate source." |
| Data Model `SITE_PAGES` | `key, name, route, hero_headline, hero_intro, hero_primary_label, hero_primary_href, hero_secondary_label, hero_secondary_href, hero_media_id, crop_x, crop_y, crop_zoom, content_overrides, status` |
| FR-EV-5 | Public pages read only published versions. A draft never appears, new or edited. |
| FR-PB-3 | Backgrounds are warm white, pale blue-grey and deep teal only. |
| FR-PB-12 | Only `https`, `mailto`, `tel`, in-page anchors and internal routes are accepted as hrefs. Anything else is rejected. |
| Notion FC (SEO) | "Hero images carry the alt text already written in `site-data.js`. They are not decorative." |
| Notion FC | Mobile-first; heroes have separate phone art (the 16:10 `mw`/`mj` crop). |
| Q-5 | Answered 2026-12-10: phone layouts are derived mobile-first by development. |

## Design sources
- `SAMS-canvas-build-1796807497-796e/theme.css`, the `.hero` rules (photographic hero):
  - Photo absolutely positioned on the right, `--hero-pic-w` (default 70%) wide, focal point `--hero-pos`.
  - `.hero-shade`: a horizontal teal gradient with stops `--s0…--s4`.
  - Content max 1240, padding 56/32/60.
  - Phone (<768px): the photo moves on top at 16:10, with a vertical fade into teal and padding 20/20/44.
- `…/project/HeroBlend.dc.html`:
  - Two equal columns, or one when there's no image. The text column is solid `#26495A` and aligned to the 1240 content edge.
  - Content: an eyebrow pill (13px, uppercase, 1px white-45% border); h1 `clamp(34px … 52px)` with line-height 1.1; a subtitle at 19px/500; a note at 14px.
  - Buttons: primary is a warm orange pill with deep ink text; secondary is an outline pill with a white-70% border, min-height 48px.
  - Photo column min-height 460px, with the fade layer as a sibling of the `<img>`.
  - Phone: the photo comes first at 16:10 with a vertical fade, and the text has 12/20/44 padding.
- `…/project/site-data.js` (grep only): `photos` (alt text, sizes, `dw/dj/mw/mj`), `blendHero`, `heroPhoto`, `pageHero`.

## Decisions
| Decision | Why |
| --- | --- |
| Hero fields are one reusable group: `eyebrow?`, `headline` (required), `intro`, `primary{label, href}`, `secondary{label, href}`, `image` (upload, required alt from Media), `phoneImage` (upload, optional; falls back to `image`), `crop{x 0–100, y 0–100, zoom 1–2}`, `note`. | Matches the data model. A **phone image is added** (`hero_phone_media_id`) because Notion #6 says the phone crop is a separate source. The Notion Data Model gets updated at gate 5. |
| A button renders only when both its label and href are set. Hrefs use the shared `href` field from 03. | Same rule as the prototype's `blendHero`, and FR-PB-12. |
| `site_pages` skeleton with `versions.drafts`; public reads use `draft: false`. The `key` is unique and taken from the built-in page list. | FR-EV-5. Gives the hero fields a real home now, and #17 only adds the body. |
| Crop is applied to the `<img>` only (`object-position: x% y%` plus `transform: scale(zoom)` with the same origin). The fade is a sibling element. | Notion #6. |
| Image delivery: `next/image` `getImageProps` builds one `<picture>` with the phone source as the default and the desktop source at `--bp-md`. The desktop image is `priority` (LCP). | Mobile-first art direction with no layout shift. |
| Mobile-first CSS: the base styles are the phone layout (photo on top, vertical fade). The desktop layout starts at `--bp-md`. Media queries are used, not container queries. | Stylelint and the constitution allow only `min-width` and `@custom-media`. Container queries return with the page-builder preview. |
| Theme additions: `--hero-fade-x` (desktop horizontal gradient), `--hero-fade-y` (phone vertical gradient) and `--hero-shade` (photographic hero gradient), all built from deep teal. `--line-on-inverse-strong` (from 03) is used for the eyebrow and outline button borders. | No colour literal outside `theme.css`. |
| The prototype's note colour `#D4E2E8` maps to `--text-muted-on-inverse`. | It's not an approved colour. |
| **The primary hero button keeps the warm orange background**, as drawn. The Notion rule "never a background" is read as never a *surface or section* background. | Approved with the spec 2026-12-10. |
| Both organisms are server components. | No interaction. |

## Assets
| Needed | Source | Status |
| --- | --- | --- |
| 6 hero photos × desktop + phone (fair, institutions, agencies, events, contact, about) | canvas `/_blob/…` (`photos` in `site-data.js`) | **Missing**: an editor uploads them to Media; the seed links none |
| Alt text for each | `site-data.js` `photos[*].alt` | Available in `tasks.md` Notes (T1 table) for editors. Not in the seed; Media `alt` is required on upload (amended 2026-12-10) |

Until images exist, both heroes render the text-only variant (`noimg`), which the design also defines.

## Client boundaries
None.

## Verify
- [ ] A migration creates `site_pages` (with versions) and seeds the built-in hero text. It has not been applied by an agent.
- [ ] In the admin, a `site_pages` record has the hero group. Saving an href `javascript:…` is rejected. Saving with no headline is rejected.
- [ ] `/` renders `Hero` from the published `home` record. A draft edit to the headline does not show; publishing it does.
- [ ] With desktop and phone images uploaded: at 375px the phone image is on top at 16:10 with the vertical fade; at 1440px the photo is on the right with the horizontal fade, matching the artboard.
- [ ] Changing crop x/y/zoom moves only the image. The fade layer stays fixed (checked in devtools).
- [ ] `HeroBlend` with no image renders a single teal column. With an image, it renders two columns from `--bp-md` up.
- [ ] The hero image `alt` comes from Media and is never empty.
- [ ] No `"use client"` in the new files. `pnpm lint` and `pnpm build` pass. No literal outside `theme.css`.
