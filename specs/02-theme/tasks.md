# 02-theme — tasks

Gate 5 (verified, signed off 2026-12-10). Each task is small enough to finish and check in one sitting. Tick it when its check passes.

- [x] T1 — List the current token users: `grep -rn "var(--" src --include=*.css --include=*.tsx` outside `theme.css` · check: list saved in this file's Notes
- [x] T2 — Rewrite `theme.css` palette, surfaces, text, focus, status pairs (incl. info), section sets, product fallbacks · owner: `theme-css-expert` · check: hex count matches the approved list (spec Verify 1)
- [x] T3 — Rewrite `theme.css` type: 4 clamp sizes and 9+4 fixed sizes in rem, weights, line heights, letter spacing · check: each px value ÷ 16 matches the plan
- [x] T4 — Rewrite `theme.css` space (incl. half steps, `--space-7`), radius, borders, shadows, z-index, motion, layout · check: `pnpm lint:css` passes
- [x] T5 — Delete the old token names (plan step 2) after confirming T1 shows no other users · check: `grep -rnE "\-\-(warm-orange|on-brand-muted|surface-(card|subtle|brand|accent)|status-|lh-normal|lh-relaxed|shadow-(sm|md|lg)|gutter-md)" src` empty
- [x] T6 — `base.css`: element defaults, `:focus-visible` via `--focus-ring`, `::selection`, reduced-motion block · check: `pnpm lint:css` passes
- [x] T7 — `utilities.css`: `--gutter-wide`; `reset.css` media defaults if missing · check: `pnpm lint:css` passes
- [x] T8 — Run spec Verify 1–5 (hex list, token presence, no literals outside theme, `pnpm lint`, `pnpm build`) · check: all ticked
- [x] T9 — Visual check of `/` at 375px and 1440px, plus the `--brand` focus-ring swap (Verify 6–7) · check: screenshots match the spec
- [x] T10 — `spec-reviewer` pass, then ask the human for Gate 5 · check: reviewer reports no failures
- [x] T11 — After Gate 5: replace the Notion Frontend Conventions `theme.css` block; fix "Six brand colours" and the content-max note · check: Notion page shows the final file

## Notes

### T1 — Current token users outside `src/styles/theme.css`
- `src/styles/reset.css`: `--font-sans` (L48), `--fs-body` (L49), `--space-4` (L61)
- `src/styles/utilities.css`: `--border-width-thin` (L3, L4), `--content-max` (L14), `--gutter` (L16), `--gutter-md` (L21 — to be renamed `--gutter-wide`)
- `src/styles/base.css`: `--surface-page` (L3), `--text-primary` (L4), `--font-sans` (L5), `--fs-body` (L6), `--fw-regular` (L7), `--lh-normal` (L8 — to be `--lh-body`), `--fw-bold` (L16), `--lh-tight` (L17), `--ls-heading` (L18), `--fs-page-title` (L22), `--fs-section` (L26), `--fs-card` (L30), `--text-link` (L34), `--duration-base` (L36), `--ease-standard` (L36), `--text-link-hover` (L40), `--border-width-thick` (L44), `--brand` (L44 — to be `--focus-ring`), `--space-1` (L45)
- `src/**/*.tsx`: none
