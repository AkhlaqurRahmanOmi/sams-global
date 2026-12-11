# 04-hero — plan

Gate 2 approved 2026-12-10. Implements `spec.md`. Starts after 03-site-shell reaches gate 5 (it needs `Button`, the `href` field and `lib/payload.ts`).

## Phone layout (mobile-first, decided before any CSS)

**Hero (photographic)**
| Width | Layout |
| --- | --- |
| base | Stacked. The phone image is first, full width, 16:10, with `--hero-fade-y` fading its bottom edge into deep teal. Below it, the text block on `--surface-inverse` with padding `--space-5` / `--space-5` / `--space-10`: eyebrow, h1 (`--fs-hero`, `--lh-display`), intro (`--fs-lead`), then the buttons stacked full-width (48px). With no image, the text block only, with top padding `--space-8`. |
| `--bp-sm` 480 | Buttons sit side by side and wrap. |
| `--bp-md` 768 | Desktop composition: the photo is absolutely positioned on the right (`--hero-pic-w`), the `--hero-shade` horizontal gradient sits over it, and the copy is on the left inside the 1240 container with padding `--space-14` / `--space-8` / `--space-16`. The desktop image source switches in. |
| `--bp-xl` 1440 | Matches the `Main` artboard. |

**HeroBlend**
| Width | Layout |
| --- | --- |
| base | Same stacking as Hero: the phone image first (16:10) with `--hero-fade-y`, then the teal text column with padding `--space-3` / `--space-5` / `--space-10`. The eyebrow pill, h1 (`--fs-page-title`), subtitle (`--fs-lead`, 500), note, and buttons full-width. With no image: one teal column with padding `--space-8` / `--space-5` / `--space-10`. |
| `--bp-md` 768 | Two equal columns. The text column is solid teal and its left padding aligns to the 1240 content edge: `max(var(--gutter-wide), calc((100vw - var(--content-max)) / 2 + var(--gutter-wide)))`. The photo column has a min-height of 28.75rem (460px), with `--hero-fade-x` over its left edge. |
| `--bp-xl` 1440 | Matches the `HeroBlend` artboard. |

## Approach
1. **Theme additions** (`theme.css`):
   - `--hero-fade-y`: `linear-gradient(180deg, rgb(38 73 90 / 0%) 40%, rgb(38 73 90 / 55%) 72%, var(--deep-teal) 100%)`.
   - `--hero-fade-x`: the HeroBlend horizontal fade, with stops 0/10/24/38/50% from the artboard.
   - `--hero-shade`: the photographic gradient built from `var(--hero-s0…s4)`.
   - `--hero-s0…s4` and `--hero-pic-w` defaults (30/38/50/62/72%, 70%).
   - `--hero-pic-w-narrow: 64%` and narrow stops 28/35/42/49/56%. The narrow version is used by Institutions, Agencies and product pages (`hero-pic-w:64%` in those artboards).
   - `--hero-photo-min-h: 28.75rem`.
   - `--hero-ratio-phone: 16 / 10`.
2. **Field group** `src/payload/fields/hero.ts`. It exports `heroField` (a `group` named `hero`) containing:
   - `eyebrow` (text)
   - `headline` (text, required)
   - `intro` (textarea)
   - `primary` {`label`, `href` (03 `href` field)}
   - `secondary` {`label`, `href`}
   - `image` (upload → media)
   - `phoneImage` (upload → media; admin description: "16:10 crop; falls back to the main image")
   - `crop` {`x` number 0–100 default 50, `y` 0–100 default 50, `zoom` 1–2 step 0.05 default 1}
   - `note` (text)
   - A `layout` select (`wide` default, `narrow`) for the photographic hero's photo width.
   - A field-level validate: a label without an href (or the reverse) is an error naming the button.
3. **`site_pages` collection** (`src/payload/collections/SitePages.ts`):
   - Fields: `key` (select of the 12 built-in keys, unique, read-only after create), `name`, `route` (text, read-only), `heroField`.
   - `versions: { drafts: true }`.
   - Access: public read of published only; create/update for logged-in users; delete never (FR-PG-1, built-in pages can't be removed).
   - Admin group "Pages", `useAsTitle: 'name'`.
   - `afterChange`: `revalidateTag('page:' + key, { expire: 0 })` unless `disableRevalidate`.
4. **Migration:** `pnpm payload migrate:create site_pages`, then seed the 12 built-in pages (`home`, `institutions`, `agencies`, `pay`, `manage`, `planner`, `crm`, `programme`, `about`, `events`, `brochures`, `contact`):
   - Values: key, name and route from `site-data.js`, plus each page's hero headline, intro and buttons (grep `pageInfo` / each page's defaults).
   - Status published, with no images.
   - `context.disableRevalidate`.
   - **Not applied.**
5. **`src/lib/hero.ts`:**
   - `getPageHero(key)`: `unstable_cache`, tag `page:<key>`. Payload `find` on `site_pages` with `draft: false`, `depth: 1`.
   - It returns a `HeroData` (text, buttons only if complete, desktop and phone `{src, width, height, alt}`, crop, layout) or `null`.
6. **Atom** `Eyebrow`: a pill with a `--line-on-inverse-strong` border, `--fs-small`, uppercase, `letter-spacing` token. Adds `--ls-eyebrow: 0.12em` to the theme.
7. **Molecule** `HeroPicture` (server):
   - Uses `getImageProps` for desktop (`sizes: (min-width: 768px) 70vw`) and phone (`sizes: 100vw`).
   - Renders `<picture>` with `<source media="(min-width: 768px)">` for desktop and the phone `<img>` as the default.
   - The crop goes on the `<img>` through CSS custom properties `--crop-x`, `--crop-y` and `--crop-zoom` (content data, the same pattern as `ColourDot`).
   - `fetchPriority="high"` and `loading="eager"` for the LCP image.
8. **Organisms:**
   - `Hero`: props `HeroData` plus `titleId`. Modifier classes `.c-hero--narrow` and `.c-hero--noimg`. Structure: `section > (picture-wrap > HeroPicture + .c-hero__shade) + .c-hero__in`. The shade is a sibling of the picture, so the crop can't move it.
   - `HeroBlend`: the same props. Structure: `section > .c-hero-blend__text + .c-hero-blend__photo(HeroPicture + .c-hero-blend__fade)`.
   - Buttons: `Button` variant `accent` (primary) and `outline-inverse` (secondary). An external href gets `target="_blank" rel="noopener noreferrer"` and an `.sr-only` "(opens in a new tab)".
9. **Proof route:** `app/(site)/page.tsx` calls `getPageHero('home')` and renders `<Hero>`; if it returns null, it shows the placeholder text. A dev-only `app/(site)/_preview/hero-blend/page.tsx` renders `HeroBlend` from the `programme` record. It is excluded from the build with `notFound()` when `NODE_ENV === 'production'`.
10. **Types and import map:** regenerate both.

## Files
| Path | Change |
| --- | --- |
| `src/styles/theme.css` | Hero tokens (step 1), `--ls-eyebrow` |
| `src/payload/fields/hero.ts` | New |
| `src/payload/collections/SitePages.ts` | New |
| `src/payload.config.ts` | Register SitePages |
| `migrations/<ts>_site_pages.{ts,json}`, `migrations/index.ts` | Generated + seed |
| `src/lib/hero.ts` | New |
| `src/components/atoms/Eyebrow/` | New |
| `src/components/molecules/HeroPicture/` | New |
| `src/components/organisms/{Hero,HeroBlend}/` | New |
| `src/app/(site)/page.tsx`, `src/app/(site)/_preview/hero-blend/page.tsx` | Proof routes |
| `src/payload-types.ts`, `importMap.js` | Regenerated |

## Schema
New tables: `site_pages` + `_site_pages_v`, with the hero group flattened into columns: `hero_headline`, `hero_image_id`, `hero_phone_image_id`, `hero_crop_x` and so on. The ids are uuid. **Data Model change:** add `hero_phone_media_id`, `hero_eyebrow`, `hero_note` and `hero_layout` to `SITE_PAGES` in Notion at gate 5.

## Subagents
- `payload-expert`: steps 2–5.
- `theme-css-expert`: steps 1, 6–8 CSS.
- `nextjs-expert`: steps 7 (`getImageProps`) and 9.
- `spec-reviewer`: before gate 5.

## Risks
- `rgb()` inside `--hero-fade-*` is allowed only in `theme.css`. Components reference the tokens.
- `getImageProps` with Payload media URLs: `next.config.ts` already allows `/api/media/file/**`. Verify the phone and desktop srcsets resolve.
- The `_preview` route must not ship. The production `notFound()` guard is checked in Verify.
- The seed hero copy must be grepped per page from `site-data.js`. If a page has no hero defaults there, its headline is the page name and it's flagged in tasks.
