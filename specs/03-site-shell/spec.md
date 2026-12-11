# 03-site-shell — Products, site globals, SiteHeader and SiteFooter

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 5 — verified (signed off 2026-12-10) | #7 Globals for site settings, products and navigation · #4 SiteHeader with mobile drawer · #5 SiteFooter | FR-AC-4, FR-EV-5, FR-PB-12, FR-SE-4; constitution §2–4, §6 | Logo files missing (see Assets) — text placeholder allowed | 01-foundation, 02-theme |

## Goal
Every public page renders inside the real header and footer. Their links, products and contact details come from the CMS, so editors change them without a deploy.

## Scope
- **In — CMS (Payload):**
  - A `products` collection with drafts. Its fields follow the Data Model.
  - A `site-settings` global: company details, contact details, social links and the demo call-to-action link.
  - A `navigation` global: main menu items, footer columns and legal links.
  - A seed migration with today's content from `site-data.js`: 4 products, the nav, the footer and contact. An agent writes it; a human applies it (constitution §6).
  - A revalidation hook: saving a product or either global refreshes the header and footer.
- **In — components:**
  - Atoms: `Logo`, `Button`, `TextLink`, `Icon` (chevron, menu, close), `ColourDot`.
  - Molecule: `NavItem` (a plain link, or a link with a product menu).
  - Organisms: `SiteHeader`, `MainNav` (the client part), `SiteFooter`.
  - `src/lib/payload.ts`: the Local API helper. `src/lib/site-shell.ts`: cached reads of the globals and products.
- **In — layout:** `app/(site)/layout.tsx` renders the header, `<main>` and the footer.
- **In — phone layouts:** designed mobile-first in the plan, since the artboards are desktop only (Q-5, answered below).
- **Out:**
  - Pages created in the CMS joining the menu (`navPages`). That comes with the page builder.
  - Product pages and other routes. Links may 404 until those specs land.
  - User roles (#15). Until then, "admin-only" means any logged-in user.
  - The consent banner (Q-17).
  - Admin styling.

## Requirements
| ID | Criterion |
| --- | --- |
| FR-AC-4 | User management and site settings are administrator-only. |
| FR-EV-5 | Public pages read only published versions. A draft never appears, new or edited. |
| FR-PB-12 | Only `https`, `mailto`, `tel`, in-page anchors and internal routes are accepted as hrefs. Anything else is rejected. |
| FR-SE-4 | The four legal routes keep trailing slashes and self-canonicalise to that form. |
| Notion #4 | "Client boundary justified: open/close state. Nav products come from the products collection." |
| Notion #5 | "Legal links keep trailing slashes." |
| Notion #7 | "Products as a collection, not an enum. Accent colours are content." |
| Data Model `PRODUCTS` | `key, slug, name, audience, task, accent_main, accent_text, accent_tint, accent_line, accent_on, logo_media_id, nav_group, nav_order, status` |
| Notion FC | Breakpoint `--bp-lg` (1024px) is "Small desktop. Navigation expands from the drawer". The drawer is a known client boundary. |
| Q-5 | Answered 2026-12-10: development derives phone layouts mobile-first. Each spec's plan states the stacking order. |

## Design sources
- `…/project/SiteHeader.dc.html`:
  - Bar: logo 34px high, 7 links at 15px weight 600, gap 24px.
  - Active link: `--brand-strong` with a 2px underline.
  - Product menu: a disclosure button beside the link that opens a panel (white, `--line` border, 14px radius, raised shadow, min-width 300px). Each entry has a colour dot, the name and the task line.
  - "Book a demo": a `--brand-strong` pill button.
  - Phone: a "Menu"/"Close" pill toggle opens a full-width drawer. Rows are 17px with hairline dividers, product sub-lists expand inline, and a full-width demo button sits at the bottom.
  - Keyboard: Escape closes the menu and returns focus to its button; tabbing out closes it.
- `…/project/SiteFooter.dc.html`:
  - Background `--brand`, text `--muted-on-dark`, 14px, line-height 1.6, padding 64/32/40.
  - Brand block: logo, company, address, email and phone in white.
  - Four link columns: For institutions (+ its products), For agencies (+ CRM, Agent Maturity Programme), Company (7 links), Legal (4 links).
  - Bottom bar: a 20% white top border, "© SAMS Global Solutions Ltd", and LinkedIn/Facebook/YouTube links.
- `…/project/site-data.js` (grep only): `contact`, `products`, `navProducts`, `productAccents`.

## Decisions
| Decision | Why |
| --- | --- |
| `products` is a collection with drafts. `audience`/`nav_group` is `institutions` or `agencies`, and accents are 5 hex fields validated against `^#[0-9A-F]{6}$`. | The data model and Notion #7. A fifth product needs no code change. |
| `navigation` global: `main[]` items (label, href, optional `productMenu` = an audience); `footerColumns[]` (heading, optional heading href, `links[]`, optional `productAudience` to list that audience's products); `legal[]`. | Mirrors both artboards. Product lists come from `products`, never typed twice. |
| `site-settings` global: company name, address lines, registration line, email, phone, phone href (`tel:`), social links (label + https URL), demo href. | The footer and the header's demo button read one place. |
| All hrefs are validated by one shared `href` field. Legal hrefs must end in `/`. | FR-PB-12 and FR-SE-4 are enforced on the server, not in the UI. |
| Global read access: public. Update: logged-in users for now, admin-only once #15 adds roles. | FR-AC-4, staged. |
| Public reads use `draft: false`. They're cached with `unstable_cache`/`cacheTag('site-shell')`, and `afterChange` hooks on products and both globals call `revalidateTag('site-shell')`. | FR-EV-5. The shell is on every page, so it must be cached and must still update on publish. |
| One client boundary: `MainNav`. It holds drawer state, product-menu disclosure, Escape/blur handling and the active link (`usePathname`). `SiteHeader`, `Logo`, `SiteFooter` and the atoms stay server components. | Constitution §2. The open/close state is justified in Notion #4. |
| Desktop nav appears from `--bp-lg` (1024px). Below that: the menu button and drawer. | Notion FC. The artboard's 1080px is rounded to the agreed breakpoint. |
| The "Admin (demo)" footer link is dropped. | It was a prototype convenience. The admin lives at `/admin`. |
| Theme additions, the only change to `theme.css`: `--surface-brand: var(--brand)` for the footer, plus `--line-on-inverse` (white 20%) and `--line-on-inverse-strong` (white 45%). | The footer and hero need translucent white lines. Values live in `theme.css` only. |
| Logo: an `<img>` from a static file in `public/brand/`. Until the files arrive, `Logo` renders the text "SAMS Global" in `--fw-bold`. | The logo blobs (`logo-teal.png`, the footer logo) are not in the canvas folder. |

## Assets
| Needed | Source | Status |
| --- | --- | --- |
| Header logo (teal, 856×122) | canvas `/_blob/6ee0ea14…` (`logo-teal.png`) | **Missing**: text placeholder |
| Footer logo (light, on brand) | canvas `/_blob/e3ec6a91…` | **Missing**: text placeholder |
| Product logos (4) | canvas `lg-*.png` | **Missing**: not needed in this spec (dots only) |

## Client boundaries
- `MainNav` — drawer open/close, product-menu disclosure, keyboard handling and active-link state.

## Verify
- [ ] `migrations/` has a new migration that creates `products`, `site_settings` and `navigation` and seeds them. It has not been applied by an agent.
- [ ] After a human applies it: `/admin` shows Products (4, published), Site settings and Navigation, filled with the `site-data.js` values.
- [ ] Saving a nav href `javascript:alert(1)` or `ftp://x` is rejected. A legal href without a trailing `/` is rejected.
- [ ] `/` at 375px: logo, Menu button, drawer opens/closes, product sub-lists expand, Escape closes and focus returns to the button.
- [ ] `/` at 1440px: 7 links and the demo button. The product menu opens by click, hover and keyboard, and lists the 3 institution products with coloured dots.
- [ ] Footer at 375px stacks in a single column; at 1440px it matches the artboard's 5-block row.
- [ ] Renaming a product in the admin and publishing changes the header menu and footer without a redeploy. A draft rename changes nothing.
- [ ] Only `MainNav` has `"use client"` among the new files.
- [ ] `pnpm lint` and `pnpm build` pass. No literal outside `theme.css`.
