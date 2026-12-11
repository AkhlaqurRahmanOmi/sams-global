# 03-site-shell — plan

Gate 2 approved 2026-12-10. Implements `spec.md`.

## Phone layout (mobile-first, decided before any CSS)
The base styles are the 375px phone. Each breakpoint only adds styles.

**SiteHeader**
| Width | Layout |
| --- | --- |
| base | One bar, padding `--space-3` / `--space-5`. Logo 24px high on the left; the "Menu" pill button (44px min-height) on the right. No links or demo button in the bar. The drawer opens below the bar, full width, on `--surface-page`, with a hairline top border. Rows use `--fs-lead` (the artboard's 17px maps to it per 02-theme), weight 600, 48px min-height, hairline dividers. A product item is a row of link + "Products ▾" toggle with an inline sub-list (dot + name, 44px rows). The full-width "Book a demo" button is last. The page behind does not scroll while the drawer is open. |
| `--bp-md` 768 | Logo 28px. Bar padding `--space-3-5` / `--space-8`. Drawer unchanged. |
| `--bp-lg` 1024 | Desktop bar: logo 34px, links inline (gap `--space-6`, 15px/600), product toggles with a dropdown panel, demo pill on the right. The menu button and drawer are hidden. |
| `--bp-xl` 1440 | Content capped at `--content-max` (1240); the bar padding matches the artboard. |

**SiteFooter**
| Width | Layout |
| --- | --- |
| base | One column. The brand block (logo, company/address, email and phone) comes first. Then the 4 link groups stacked, each a heading plus links at a 44px tap height. Then the bottom bar: copyright on top and the social links below it. Padding `--space-12` / `--space-5` / `--space-10`. |
| `--bp-sm` 480 | Link groups in a 2 × 2 grid. |
| `--bp-md` 768 | The brand block and link groups sit side by side (brand max 320px, link area wraps). The bottom bar is one row, space-between. Padding `--space-16` / `--space-8` / `--space-10`. |
| `--bp-lg` 1024 | The 4 link groups sit in one row with gap `--space-14`, matching the artboard. |

## Changes during gate 4
| Change | Why |
| --- | --- |
| `next.config.ts`: `trailingSlash: true` (every URL ends in `/`) | FR-SE-4 failed: `next/link` stripped the legal slash. The human chose slash-everywhere on 2026-12-10 (Notion FC trailing-slash note). |
| `products.footerOrder` (optional) + migration `footer_order` | Footer product order differs from the header order on the artboard (Pay, Manage, Planner). |
| `hrefField({ httpsOnly })` on social links | Spec: social links are https only. |

## Approach
1. **Shared fields** (`src/payload/fields/`):
   - `href.ts`: a text field with a `validate` that allows only `https://`, `mailto:`, `tel:`, `#anchor` and `/internal` paths (FR-PB-12). An option `trailingSlash: true` requires a trailing `/` (FR-SE-4).
   - `hexColour.ts`: validates `^#[0-9A-F]{6}$` and upper-cases the value on save.
2. **`products` collection** (`src/payload/collections/Products.ts`):
   - Fields: `key` (unique), `slug` (unique), `name`, `audience` (select: institutions/agencies), `task`, an `accent` group (`main`, `text`, `tint`, `line`, `on`, all `hexColour`), `logo` (upload → media, optional), `navOrder` (number).
   - `versions: { drafts: true }`.
   - Access: read is public for published (`_status: published`) and full for logged-in users; create/update/delete for logged-in users.
   - Admin: `useAsTitle: 'name'`, default sort `navOrder`.
3. **Globals** (`src/payload/globals/`):
   - `SiteSettings.ts`: `companyName`, `addressLines[]`, `registration`, `email` (email), `phone`, `phoneHref` (href, `tel:` only), `social[]` (label, `href`), `demoHref` (href).
   - `Navigation.ts`:
     - `main[]` (label, href, `productMenu`: none/institutions/agencies, `menuHeading`).
     - `footerColumns[]` (heading, `headingHref?`, `productAudience?`, `links[]` {label, href}).
     - `legal[]` (label, href with `trailingSlash`).
   - Both: read public, update logged-in (admin-only once #15 lands), admin group "Site".
4. **Revalidation:** `src/payload/hooks/revalidateSiteShell.ts`. It calls `revalidateTag('site-shell', { expire: 0 })` unless `req.context.disableRevalidate` is set. Wired into Products `afterChange`/`afterDelete` and the `afterChange` of both globals.
5. **Migration:**
   - `pnpm payload migrate:create site_shell` generates the schema.
   - Then append seed code in `up()` using `payload.create`/`updateGlobal` with `req` and `context: { disableRevalidate: true }`:
     - 4 products, values from `site-data.js` `products` and `productAccents`: published, with `navOrder` manage 1, planner 2, pay 3, crm 4.
     - Navigation: the 7 main items; the 4 footer columns from the artboard; the 4 legal routes with trailing slashes.
     - Site settings: the `contact` block, the 3 socials, and `demoHref: /book-a-demo`.
   - `down()` drops only what `up()` created.
   - **Not applied.** The human runs `pnpm payload migrate`.
6. **Data access:**
   - `src/lib/payload.ts` exports `getPayloadClient()` (`getPayload({ config })`).
   - `src/lib/site-shell.ts` exports `getSiteShell()`: one `unstable_cache` call, tagged `site-shell`. It reads both globals and published products (`draft: false`, `depth: 1`), groups products by audience in `navOrder`, and returns a plain serialisable object.
7. **Theme additions** (`theme.css`): `--surface-brand: var(--brand)`, `--line-on-inverse: rgb(255 255 255 / 20%)`, `--line-on-inverse-strong: rgb(255 255 255 / 45%)`, `--header-logo-h-base/md/lg` (1.5/1.75/2.125rem).
8. **Atoms** (`src/components/atoms/`), each with `X.tsx`, `X.css` (BEM `.c-x`) and `index.ts`:
   - `Logo`: `variant` dark/light. Uses an `<img>` from `public/brand/` if the file exists, otherwise the text wordmark.
   - `Button`: a link-styled button. Variants `primary` (brand-strong pill), `outline`, `accent` (orange, used by 04), `outline-inverse`. Sizes `md` (44px) and `lg` (48px).
   - `TextLink`.
   - `Icon`: inline SVG for `chevron`, `menu` and `close`, `aria-hidden`.
   - `ColourDot`: takes a CSS custom property via `style={{'--dot': colour}}`. This is the only inline style, and it carries content data, not a design literal (Notion FC: accents are content).
9. **Molecule** `NavItem`: server markup for a plain link or link + toggle. The toggle state comes from `MainNav`.
10. **Organisms:**
    - `SiteHeader` (server): Logo + `<MainNav items demoHref productsByAudience />`.
    - `MainNav` (`"use client"`):
      - State: `drawerOpen` and `openMenu` (desktop), plus `mobileOpenMenus`.
      - `usePathname` sets `aria-current` and the active underline.
      - Escape closes the open menu and refocuses its toggle. `focusout` outside the menu closes it.
      - The drawer closes on route change.
      - Body scroll is locked while the drawer is open, via a class on `<html>` toggled in an effect.
      - Hover opens the menu at `--bp-lg` with CSS `:hover` only.
    - `SiteFooter` (server): brand block, columns (product links generated from `productAudience`), legal and bottom bar. The year is not shown, matching the artboard.
11. **Layout:** `app/(site)/layout.tsx` awaits `getSiteShell()` and renders `<SiteHeader/>`, `<main id="main">` and `<SiteFooter/>`. Add a "Skip to content" link (`.sr-only` that is visible on focus).
12. **Types and import map:** `pnpm generate:types` and `pnpm generate:importmap`.

## Files
| Path | Change |
| --- | --- |
| `src/payload/fields/{href,hexColour}.ts` | New |
| `src/payload/collections/Products.ts` | New |
| `src/payload/globals/{SiteSettings,Navigation}.ts` | New |
| `src/payload/hooks/revalidateSiteShell.ts` | New |
| `src/payload.config.ts` | Register Products and the globals |
| `migrations/<ts>_site_shell.{ts,json}`, `migrations/index.ts` | Generated + seed |
| `src/lib/{payload,site-shell}.ts` | New |
| `src/styles/theme.css` | Token additions (step 7) |
| `src/components/atoms/{Logo,Button,TextLink,Icon,ColourDot}/` | New |
| `src/components/molecules/NavItem/` | New |
| `src/components/organisms/{SiteHeader,MainNav,SiteFooter}/` | New |
| `src/app/(site)/layout.tsx` | Render the shell |
| `public/brand/` | Empty until the logo files arrive (`.gitkeep`) |
| `src/payload-types.ts`, `src/app/(payload)/admin/importMap.js` | Regenerated |

## Schema
New tables: `products` + `_products_v`; `site_settings` (+ array tables); `navigation` (+ array tables). All ids are uuid.

## Subagents
- `payload-expert`: steps 1–5.
- `nextjs-expert`: steps 6, 10 (`MainNav`) and 11.
- `theme-css-expert`: steps 7–10 CSS.
- `spec-reviewer`: before gate 5.

## Risks
- `unstable_cache` plus a Payload Local API call during `next build` needs the DB to be up. Mitigation: the layout is dynamic until the DB is reachable. Document `docker compose up -d` before `pnpm build`.
- Calling `revalidateTag` from a migration throws outside a request. Mitigation: `context.disableRevalidate` in the seed.
- `ColourDot` inline custom property: Stylelint doesn't see TSX, and ESLint has no rule against it. Reviewers check it's the only inline style.
- The orange `accent` Button is defined here but first used in 04 (approved in the 04 spec).
