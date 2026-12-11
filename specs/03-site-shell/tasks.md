# 03-site-shell — tasks

Gate 5 (verified, signed off 2026-12-10). Each task is small enough to finish and check in one sitting. Tick it when its check passes.

## CMS
- [x] T1 — `src/payload/fields/href.ts` (FR-PB-12 allowlist, `trailingSlash` option) and `hexColour.ts` · owner: `payload-expert` · check: unit test in `tests/int/` rejects `javascript:`, `ftp:`, `http:`, accepts `https:`, `mailto:`, `tel:`, `#x`, `/x`; trailing-slash case
- [x] T2 — `Products` collection with drafts, accent group, access (published-only public read) · check: `tsc --noEmit`
- [x] T3 — `SiteSettings` and `Navigation` globals (fields per plan step 3) · check: `tsc --noEmit`
- [x] T4 — `revalidateSiteShell` hook wired to Products and both globals, skips on `context.disableRevalidate` · check: code review against plan step 4
- [x] T5 — Register in `payload.config.ts`; `pnpm generate:types`, `pnpm generate:importmap` · check: `tsc --noEmit`
- [x] T6 — `pnpm payload migrate:create site_shell`, then add the seed (4 products, nav, footer, legal, site settings) and matching `down()` · check: file reviewed; **not applied** — ask the human to run `pnpm payload migrate`

## Data and theme
- [x] T7 — `src/lib/payload.ts` and `src/lib/site-shell.ts` (`unstable_cache`, tag `site-shell`, `draft: false`) · check: `tsc --noEmit`
- [x] T8 — Theme additions: `--surface-brand`, `--line-on-inverse`, `--line-on-inverse-strong`, header logo heights · owner: `theme-css-expert` · check: `pnpm lint:css`

## Components
- [x] T9 — Atoms `Icon`, `ColourDot`, `TextLink` · check: `pnpm lint`
- [x] T10 — Atom `Button` (primary, outline, accent, outline-inverse; md 44px, lg 48px) · check: `pnpm lint`
- [x] T11 — Atom `Logo` (dark/light, text wordmark fallback, `public/brand/.gitkeep`) · check: `pnpm lint`
- [x] T12 — Molecule `NavItem` · check: `pnpm lint` (boundaries: imports atoms only)
- [x] T13 — Organism `MainNav` (`"use client"`): drawer, product menus, Escape/focusout, `usePathname` active state, scroll lock, close on route change · owner: `nextjs-expert` · check: `pnpm lint`
- [x] T14 — Organism `SiteHeader` + CSS, mobile-first per plan table · check: `pnpm lint:css`
- [x] T15 — Organism `SiteFooter` + CSS, mobile-first per plan table · check: `pnpm lint:css`
- [x] T16 — `app/(site)/layout.tsx` renders the shell + skip link · check: `/` returns 200 after migration is applied

## Verify
- [x] T17 — Admin checks: 4 published products, globals filled; bad hrefs rejected (spec Verify 2–3) · check: done in browser
- [x] T18 — Browser checks at 375px and 1440px: drawer, menus, keyboard, footer layouts (spec Verify 4–6) · check: screenshots match
- [x] T19 — Publish vs draft product rename updates the shell correctly (spec Verify 7) · check: observed
- [x] T20 — `grep -rl '"use client"' src/components` shows only `MainNav`; `pnpm lint`, `pnpm build` · check: all pass
- [x] T21 — `spec-reviewer` pass, then ask the human for Gate 5 · check: no failures

## Notes
- `migrations/20261210_081712_site_shell.ts` created and seeded, **not applied** per constitution §6. Run `pnpm payload migrate` before running browser/admin checks (T17–T19).
- `spec-reviewer` passed all code, lint, type-check, unit test, and constitution checks (`pnpm build` also passed separately). Remaining items for Gate 5: apply migration and verify T17–T19 in `/admin` and browser.

### Verification run 2026-12-10 (after the human applied `20261210_081712_site_shell`)
- T17 data: API shows 4 published products (Manage, Planner, Pay, CRM), 7 main items, 3 footer columns + 4 legal links, contact details and 3 socials. Bad-href rejection covered by `tests/int/fields.int.spec.ts` and the field config review; an in-admin attempt needs a human login.
- T18 375px: drawer opens and closes, product sub-list expands with dots, Escape closes and refocuses Menu, scroll-lock class cleared. 480px: footer 2 × 2. 1440px: 7 links + demo, product menu opens by click with 3 institution products, Escape closes and refocuses the toggle.
- **Defect, FR-SE-4: fixed.** Legal links rendered without the slash because `trailingSlash` was off. The human decided 2026-12-10: slash on every URL. `next.config.ts` now sets `trailingSlash: true`. Re-checked: legal links are `/terms-and-conditions/` etc., bare paths 308 to the slash form, and `/admin/` and `/api/...` respond 200.
- T19: done by the human 2026-12-10. A draft rename does not change the shell; publishing does.
- Minor: footer institutions order is Manage, Planner, Pay (artboard: Pay, Manage, Planner); `--space-0` used for `border: 0`; social hrefs not restricted to https.
- T21: `spec-reviewer` passed before the trailing-slash change; since then only `next.config.ts` changed, and lint (0 errors) and build pass again. Ready for Gate 5.

### Minor fixes before Gate 5 (2026-12-10)
- Social links: `hrefField({ httpsOnly: true })` on `siteSettings.social[].href`; unit test added (7 tests pass).
- `border: var(--space-0)` replaced with `border: 0` in MainNav.css and NavItem.css.
- Footer order: optional `products.footerOrder` (falls back to `navOrder`); `SiteFooter` sorts by it. Migration `20261210_083902_footer_order.ts` adds the column and sets Pay 1, Manage 2, Planner 3, CRM 1. **Human applies it.**
- Re-checked: tsc, stylelint, lint (0 errors), unit tests, build.
- Footer order verified after migration: footer Pay, Manage, Planner; header Manage, Planner, Pay. Gate 5 signed off by the human 2026-12-10.
