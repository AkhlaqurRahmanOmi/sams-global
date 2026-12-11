# 02-theme — Theme tokens and base stylesheet

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 5 — verified, signed off by human 2026-12-10 | #2 Define theme tokens and base stylesheet | constitution §3–4; C-3, C-4 | — (Q-21 answered 2026-12-10) | 01-foundation |

## Goal
Lock `src/styles/theme.css` as the final token set. Every value is checked against Notion "Frontend Conventions" and the artboards. Make `base.css` cover the element defaults the pages need. After this spec, components only consume tokens.

## Scope
- In:
  - Reconcile `theme.css` with the Notion token list and the artboard values. Rename, add and drop tokens as the Decisions below say.
  - Add the missing **info** badge pair and the three **section background** sets.
  - Derive the radius, line-height and shadow scales from the values the artboards actually use.
  - Convert sizes to `rem`. Hairline borders stay in `px`, and breakpoints stay in `px` because `@custom-media` needs them.
  - `base.css`: element defaults (headings, paragraphs, lists, links, focus, `::selection`) plus a `prefers-reduced-motion` rule.
  - Update `base.css`, `utilities.css` and the placeholder page to the final token names.
  - After gate 5, replace the `theme.css` block on the Notion Frontend Conventions page with the final file.
- Out:
  - Any component (atoms start in a later spec).
  - Product accent sets. They are CMS content on `products` (Notion #7/#12). Only the neutral fallbacks stay.
  - Hero gradient stops and photo-blend values (Notion #6, HeroBlend).
  - Admin (Payload) styling.

## Requirements
| ID | Criterion |
| --- | --- |
| C-3 | All design values, fonts included, live in `src/styles/theme.css`. Fonts are loaded once in `src/styles/fonts.ts`. |
| C-4 | Mobile-first, `min-width` queries only, breakpoints 480 / 768 / 1024 / 1440. |
| Notion FC | "Six brand colours … Nothing outside this table and the product accents below is an approved colour." The brand table is Brand `#3A718B`, Brand strong `#2C5568`, Deep teal `#26495A`, Pale blue-grey `#E7EFF2`, Warm white `#FAF9F6`, Deep ink `#162C35` and Warm orange `#E7974D` (seven values; the Notion page says six). Muted text is `#4A5F68` on light surfaces and `#E6EFF3` on dark ones. |
| Notion FC | Status pairs. OK: `#DDF0E4` / `#1F6B40`. Review: `#FBE3CF` / `#8A4512`. Alert: `#FBE8E4` / `#A3361F`. Info: `#E7EFF2` / `#2C5568`. Pending: `#EEF2F4` / `#4A5F68`. "Badge text always uses its own `fg`, never deep ink." |
| Notion FC | Warm orange: "Accents only. Never a background, never body text." |
| Notion FC | "The type scale is derived from the artboards … Confirm the four display sizes against the homepage and About heroes before locking it." |
| Q-21 | `--deep-teal` = `#26495A`. `#2C5568` stays as `--brand-strong`. |

## Design sources
- `SAMS-canvas-build-1796807497-796e/theme.css`: the prototype tokens and fluid type scale.
- `…/project/Main.dc.html` and `…/project/About.dc.html`: the hero, page title, section and stat sizes, for the display-size check.
- `…/project/site-data.js`: grep `sectionColours` only.
- `…/project/page-builder.js`: grep `backgrounds` only.
- Measured across 10 public artboards (`Main`, `About`, `Institutions`, `Agencies`, `ProductPage`, `Contact`, `SiteHeader`, `SiteFooter`, `HeroBlend`, `PromoCards`):

  | Property | Values seen (with usage counts) |
  | --- | --- |
  | radius | 999px ×33, 18px ×11, 16px ×10, 10px ×9, 50% ×11, 20px ×6, 14px ×5, 4px, 2px |
  | line-height | 1.2 ×19, 1.6 ×12, 1.3 ×11, 1.55 ×8, 1.1 ×7, 1 ×7, 1.5 ×5, 1.35 ×5 |
  | font-weight | 600 ×142, 700 ×22, 500 ×9 |
  | shadows | `0 6px 18px rgba(22,44,53,.1)`, `0 12px 32px rgba(22,44,53,.14)`, and the prototype hover shadow `0 14px 30px rgba(0,0,0,.22)` |

## Decisions
| Decision | Why |
| --- | --- |
| Colour, surface, text and status token names follow Notion FC: `--surface-raised`, `--surface-muted`, `--surface-inverse`, `--text-on-inverse`, `--text-muted-on-inverse`, `--ok-bg`/`--ok-fg` and so on. `--warm-orange` becomes `--accent-orange`. | Future specs copy token names from Notion. Code and Notion must match. |
| Type sizes keep the canvas role names (`--fs-hero`, `--fs-page-title`, `--fs-section`, `--fs-stat`, `--fs-card`, `--fs-lead`, `--fs-body`, `--fs-ui`, `--fs-caption`), and the `clamp()` scale stays. The four display sizes are confirmed against `Main` and `About`. | Decided in 01, and they match the artboards. Notion's fixed `--fs-xs…4xl` list was marked unconfirmed. Notion is updated to these names. |
| Spacing stays `--space-N`, where N × 4px = the value. | Already used by `base.css` and `utilities.css`. Notion is updated. |
| Sizes are in `rem` (px ÷ 16), including inside `clamp()`. | Respects the user's browser font-size setting. |
| Line heights: `--lh-tight` 1.2, `--lh-snug` 1.3, `--lh-body` 1.6, plus `--lh-display` 1.1 for hero and stat numbers. Other values map to the nearest one. | The values the artboards use most. Notion also lists 1.2 and 1.6. |
| Radius: `--radius-xs` 2px, `--radius-sm` 4px, `--radius-md` 10px, `--radius-lg` 16px, `--radius-xl` 20px, `--radius-pill` 999px, `--radius-round` 50%. Uses of 14px and 18px map to `lg`. | Seven steps cover every artboard value with no visible change. |
| Shadows: `--shadow-card` (0 6px 18px, 10%) and `--shadow-raised` (0 12px 32px, 14%), both on deep ink. The prototype `rgba(0,0,0,.22)` hover shadow is dropped. | The two shadows are what the artboards draw. The hover shadow existed only in the prototype. |
| Section backgrounds become token sets: `--section-white-*`, `--section-pale-*` and `--section-teal-*`, each with `bg`, `fg` and `muted`. Teal uses `--deep-teal`. | The page builder and site pages offer exactly these three (`sectionColours`, `PB.backgrounds`). Q-21 settles which teal. |
| `--content-max` is `1240px` (in rem). The 1440px canvas width is only `--bp-xl`. | The artboards cap content at 1240 (`.hero-in`, `.photo-band-in`). Notion's 1440 confused the canvas width with the content width. Notion is updated. |
| Gutter: 20px on phones, 32px from `--bp-md` up. | Matches the canvas `.hero-in` padding. |
| Reduced motion: `base.css` sets transitions and animations to 0.01ms under `prefers-reduced-motion: reduce`. | The canvas does this, and accessibility requires it. |

## Client boundaries
None.

## Verify
- [x] `grep -cE "#[0-9A-Fa-f]{3,8}" src/styles/theme.css` matches the approved list only: 7 brand colours, 2 muted text colours, 5 status pairs and `#FFFFFF`. No other hex appears.
- [x] Every token the Requirements and Decisions name exists in `theme.css`, including all five status pairs, all three section sets and `--deep-teal: #26495A`.
- [x] `grep -rnE "#[0-9A-Fa-f]{3,8}|rgba?\(|[0-9]px" src --include=*.css` finds hits only in `theme.css`.
- [x] `pnpm lint` passes. This covers ESLint and Stylelint.
- [x] `pnpm build` passes.
- [x] Placeholder `/` at 375px and 1440px: Poppins, warm white background, deep ink text, gutter of 20px on phones and 32px on desktop.
- [x] Changing `--brand` in `theme.css` alone changes the link focus ring on `/`.
- [ ] Notion Frontend Conventions `theme.css` block replaced with the final file (after gate 5).
