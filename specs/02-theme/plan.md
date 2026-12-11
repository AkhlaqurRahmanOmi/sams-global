# 02-theme — plan

Gate 2 approved 2026-12-10. Implements `spec.md`.

## Findings from the display-size check
- `Main` h1 uses `--fs-hero` with line-height 1.08. `About` h1 uses `--fs-page-title` with line-height 1.1. Sections use `--fs-section` and stats use `--fs-stat`. The four clamp tokens are confirmed and stay. 1.08 maps to `--lh-display` (1.1).
- The artboards also use fixed sizes outside the scale: 20px ×5, 12px ×4, 11.5px ×3, 28px ×5 (About), 13px, 17px, 11px, 40px. New tokens cover them. Mapping: 17→`--fs-lead`, 11.5/11→`--fs-micro`, 40→`--fs-stat`.
- Spacing is off the 4px grid in places: 14px ×19, 10px ×11, 6px ×9, 18px, 30px. Half steps cover 6, 10 and 14. 18→20 and 30→32. 28 is `--space-7`.

## Changes to the spec (approve with this plan)
| Change | Why |
| --- | --- |
| Type tokens added: `--fs-subtitle` 20px, `--fs-title-sm` 28px, `--fs-small` 13px, `--fs-micro` 12px | Used repeatedly in Main and About and not covered by the 9 role sizes. |
| Spacing half steps added: `--space-1-5` 6px, `--space-2-5` 10px, `--space-3-5` 14px; `--space-7` 28px | 14px is the most-used gap on the two heaviest pages. Rounding it would visibly change the layout. |

## Approach
1. **`theme.css` rewrite** (owner: `theme-css-expert`). Write it in this order, as a final token list:
   - **Custom media:** `--bp-sm/md/lg/xl`, unchanged.
   - **Palette, raw values:** `--brand #3A718B`, `--brand-strong #2C5568`, `--deep-teal #26495A`, `--pale-blue-grey #E7EFF2`, `--warm-white #FAF9F6`, `--deep-ink #162C35`, `--accent-orange #E7974D`, `--white #FFFFFF`, `--muted #4A5F68`, `--muted-on-dark #E6EFF3`, `--line #D3E0E6`.
     - `--line` is kept. It was already added in 01 and is used for hairlines.
   - **Surfaces:**
     - `--surface-page` → `--warm-white`
     - `--surface-raised` → `--white`
     - `--surface-muted` → `--pale-blue-grey`
     - `--surface-inverse` → `--deep-teal`
   - **Text:**
     - `--text-primary` → `--deep-ink`
     - `--text-muted` → `--muted`
     - `--text-on-inverse` → `--white`
     - `--text-muted-on-inverse` → `--muted-on-dark`
     - `--text-link` → `--brand-strong`
     - `--text-link-hover` → `--deep-ink`
   - **Interactive:** `--focus-ring` → `--brand`.
   - **Status pairs:** `--ok-bg/fg`, `--review-bg/fg`, `--alert-bg/fg`, `--info-bg/fg`, `--pending-bg/fg`.
     - `info` refers to `--pale-blue-grey` / `--brand-strong`.
     - `pending-fg` refers to `--muted`.
   - **Sections:** `--section-white-bg/fg/muted`, `--section-pale-bg/fg/muted`, `--section-teal-bg/fg/muted`, all as `var()` references. Teal uses `--deep-teal`, `--white` and `--muted-on-dark`.
   - **Product fallbacks:** `--product-accent` → `--brand`, `--product-accent-strong` → `--brand-strong`.
   - **Type:**
     - `--font-sans`, unchanged.
     - The 4 clamp sizes, converted to rem: `clamp(2.25rem, 2.3vw + 1.6875rem, 3.75rem)` and so on, computing each one exactly.
     - Fixed sizes in rem: card 1.375, lead 1.125, body 1, ui 0.9375, caption 0.875, subtitle 1.25, title-sm 1.75, small 0.8125, micro 0.75.
     - Weights 400/500/600/700.
     - Line heights: display 1.1, tight 1.2, snug 1.3, body 1.6.
     - `--ls-heading -0.02em`.
   - **Space:** `--space-0` to `--space-20` in rem, including the half steps and `--space-7`.
   - **Radius:** xs 2px, sm 4px, md 10px, lg 16px, xl 20px, pill 999px, round 50%. Converted to rem, except pill and round.
   - **Borders:** `--border-width-thin 1px`, `--border-width-thick 2px`, `--border-hairline: var(--border-width-thin) solid var(--line)`.
   - **Shadows:**
     - `--shadow-card: 0 0.375rem 1.125rem rgb(22 44 53 / 10%)`
     - `--shadow-raised: 0 0.75rem 2rem rgb(22 44 53 / 14%)`
   - **Z-index and motion:** unchanged.
   - **Layout:**
     - `--content-max: 77.5rem` (1240px).
     - `--gutter` = `--space-5` (20px) on phones.
     - `--gutter-wide` = `--space-8` (32px), used from `--bp-md` up.
2. **Removed tokens:** `--warm-orange` (renamed), `--on-brand-muted`, the `--surface-card/subtle/brand/accent` names, the `--status-*` prefix, `--lh-normal`, `--lh-relaxed`, `--radius-lg` 12px, `--shadow-sm/md/lg`, `--gutter-md`. Nothing outside `src/styles` uses them (check with grep before deleting).
3. **`base.css`:**
   - `body`: surface, text, font, `--fs-body`, `--lh-body`.
   - Headings: `h1` page-title, `h2` section, `h3` card, `h4` subtitle; `--fw-bold`, `--lh-tight`, `--ls-heading`.
   - `p`, `ul` and `ol` margins from tokens.
   - Links, `:focus-visible` (using `--focus-ring`) and `::selection` (`--surface-muted` / `--text-primary`).
   - `img, svg, video { display:block; max-width:100% }` if `reset.css` doesn't already have it.
   - `@media (prefers-reduced-motion: reduce)`: `*, ::before, ::after` with animation and transition durations of 0.01ms and `scroll-behavior: auto`.
4. **`utilities.css`:** rename `--gutter-md` to `--gutter-wide`. `.sr-only` keeps the token-based 1px.
5. **Placeholder `/`:** no change needed beyond token names. It already uses `.u-container` and element defaults.
6. **Checks:** the Verify list in `spec.md`.
7. **After gate 5:** replace the Notion Frontend Conventions `theme.css` block with the final file. Fix the table that says "Six brand colours" (there are seven) and the `--content-max` note.

## Files
| Path | Change |
| --- | --- |
| `src/styles/theme.css` | Rewrite (final token list) |
| `src/styles/base.css` | Element defaults, reduced motion, new token names |
| `src/styles/utilities.css` | `--gutter-wide` |
| `src/styles/reset.css` | Only if a media default is missing |

No dependencies, schema or migration changes.

## Subagents
- `theme-css-expert`: steps 1–4.
- `spec-reviewer`: before gate 5.

## Risks
- `rgb()` in shadows is banned outside `theme.css` by Stylelint, which is correct: it lives in `theme.css` only.
- `stylelint-config-standard` may want modern `rgb(… / %)` notation in `theme.css`. That notation is used here.
- The rem `clamp()` middle term mixes `vw` and `rem`. Browsers support this, and the result equals the px version at the default 16px font size.
