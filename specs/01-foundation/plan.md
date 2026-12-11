# 01-foundation — plan

Gate 2 approved 2026-12-10. Implements `spec.md`.

## Changes to the spec (approve with this plan)
| Change | Why |
| --- | --- |
| Remove the Header/Footer globals as well (not keep them) | Their `link()` field points at `pages`/`posts`, which are being removed. Navigation and SiteSettings globals arrive in Notion task #7. |
| Register the SEO plugin later, in CMS core | It has no collection to attach to until `site_pages` exists. The package stays installed. |
| Redirects plugin unregistered for now (package kept) | It needs a target collection. Re-added with live-site migration (Q-3). Done 2026-12-10. |
| Media drops `folders` and the rich-text caption; `alt` is required | Not in the data model. Alt text is required by the design. Done 2026-12-10. |
| Dev Postgres on host port `5434` (`POSTGRES_PORT` env) | 5432 and 5433 are already in use on this machine. |

## Approach
1. **Docker + env:** `docker-compose.yml` runs `postgres:17-alpine` only, with a named volume, healthcheck and `127.0.0.1:${POSTGRES_PORT:-5434}:5432`. The app runs on the host with `pnpm dev`. `.env.example` uses `postgresql://sams:sams@127.0.0.1:5434/sams_global`. The human updates their own `.env` (agents don't read it).
2. **Payload config:** `postgresAdapter({ pool, push: false, migrationDir: path.resolve(dirname, '../migrations'), idType: 'uuid' })`. Collections: Users, Media. Globals: none. Generate `migrations/<ts>_initial.ts` with `pnpm payload migrate:create initial`. **Not applied.**
3. **Remove template code** (see Files). Fix the remaining imports, then regenerate types and the import map.
4. **Restructure:** `src/app/(frontend)` → `src/app/(site)` with a minimal `layout.tsx` + `page.tsx` + `not-found.tsx`. Users and Media move to `src/payload/collections/`. Access helpers move to `src/payload/access/`.
5. **Styles:**
   - `src/styles/fonts.ts`: `next/font/google` Poppins, weights 400/500/600/700, `variable: '--font-poppins'`, `display: 'swap'`. Applied to `<html>` in the site layout only.
   - `src/styles/theme.css`: all tokens (palette, surfaces, text, status pairs incl. alert, `--line`, product-neutral, type scale incl. fluid `clamp()` sizes, weights, line heights, spacing 4px scale, radius, borders, shadows, z-index, motion, `--content-max`, gutter) plus `@custom-media --bp-sm/md/lg/xl (min-width: …)`. `--font-sans: var(--font-poppins), system-ui, sans-serif`.
   - `reset.css`, `base.css` (element defaults from tokens), `utilities.css` (`.sr-only`, container).
   - One entry `src/styles/index.css` imports them in order. The site layout imports only that file. Admin styles are untouched.
6. **PostCSS:** `@csstools/postcss-global-data` (`files: ['src/styles/theme.css']`) → `postcss-custom-media`. Tailwind removed.
7. **ESLint boundaries** (`eslint-plugin-boundaries`, `boundaries/dependencies`, default disallow):
   - elements: `atom|molecule|organism|template` = `src/components/<layer>/*`; `lib` = `src/lib/**`; `payload` = `src/payload/**`; `styles` = `src/styles/**`; `app` = `src/app/**`.
   - allow: atom→lib, styles · molecule→atom, lib, styles · organism→molecule, atom, lib, styles · template→organism, molecule, atom, lib, styles · app→everything · payload→lib, payload · lib→lib, payload.
   - So `components/*` can never import `payload` or `app`, and no layer imports upward.
8. **Stylelint** (`stylelint` + `stylelint-config-standard`), `.stylelintrc.json`:
   - global: `color-no-hex`, `color-named: never`, `function-disallowed-list: [rgb, rgba, hsl, hsla, hwb, lab, lch, oklch]`, `unit-disallowed-list: [px, rem, em]`, `media-feature-name-disallowed-list: [max-width, max-height]`, `media-feature-range-notation: prefix`, `declaration-property-value-allowed-list` forcing `var(` for `font-family|font-size|font-weight|line-height|z-index|box-shadow|border-radius`, `selector-max-specificity: 0,2,0`.
   - override `src/styles/theme.css`: every literal rule off.
   - Script: `"lint:css": "stylelint \"src/**/*.css\""`. `pnpm lint` runs ESLint + Stylelint.
9. **Tests:** update `tests/e2e/admin.e2e.spec.ts` (it creates a `pages` doc) to use `users`. Remove the `/posts` frontend checks.

## Files
| Path | Change |
| --- | --- |
| `docker-compose.yml`, `.env.example` | Rewrite for Postgres |
| `src/payload.config.ts` | Adapter options, Users + Media only, no globals; `jobs` block kept for the later cron |
| `migrations/` | New, initial migration generated (not applied) |
| `src/payload/collections/{Users,Media}.ts`, `src/payload/access/*` | Moved from `src/collections`, `src/access` |
| `src/plugins/index.ts` → `src/payload/plugins.ts` | Redirects only |
| `src/app/(site)/{layout,page,not-found}.tsx` | New minimal versions |
| `src/styles/{index.css,theme.css,fonts.ts,reset.css,base.css,utilities.css}` | New |
| `src/components/{atoms,molecules,organisms,templates}/.gitkeep`, `src/lib/.gitkeep` | New |
| `postcss.config.js`, `eslint.config.mjs`, `.stylelintrc.json`, `package.json` | Tooling |
| `tests/e2e/*.ts` | Adjust to the removed collections |
| **Delete** | `src/app/(frontend)/**`, `src/collections/{Pages,Posts,Categories.ts}`, `src/blocks/**`, `src/heros/**`, `src/Header/**`, `src/Footer/**`, `src/search/**`, `src/endpoints/seed/**`, `src/fields/{link,linkGroup}.ts`, `src/hooks/**`, `src/providers/**`, `src/components/{AdminBar,BeforeDashboard,BeforeLogin,Card,CollectionArchive,Link,LivePreviewListener,Logo,Media,PageRange,Pagination,PayloadRedirects,RichText,ui}`, `src/utilities/{ui,generateMeta,generatePreviewPath,getDocument,getGlobals,getRedirects,formatAuthors,deepMerge,getMeUser}.ts`, `src/cssVariables.js`, `tailwind.config.mjs`, `components.json`, `next-sitemap.config.cjs`, `src/app/(frontend)/(sitemaps)` |

Kept utilities (move to `src/lib/` if still used): `getURL`, `mergeOpenGraph`, `canUseDOM`, `formatDateTime`, `getMediaUrl`.

## Dependencies
- Remove: `tailwindcss`, `@tailwindcss/postcss`, `@tailwindcss/typography`, `tw-animate-css`, `tailwind-merge`, `class-variance-authority`, `clsx`, `@radix-ui/*`, `lucide-react`, `geist`, `next-sitemap`, `@payloadcms/plugin-{form-builder,nested-docs,search}`, `@payloadcms/live-preview-react`, `@payloadcms/admin-bar`, `prism-react-renderer`, `react-hook-form`, `autoprefixer`.
- Add (dev): `eslint-plugin-boundaries`, `stylelint`, `stylelint-config-standard`, `@csstools/postcss-global-data`, `postcss-custom-media`.
- Script `postbuild` removed (sitemap comes back as `app/sitemap.ts` in the SEO phase).

## Schema / migrations
- Collections after this spec: `users`, `media`, plus Payload system tables and `redirects`.
- Generate `migrations/<timestamp>_initial.ts` + its JSON snapshot. **The human applies it** with `pnpm payload migrate` after starting Postgres.

## Subagents
- `payload-expert`: steps 2–4 (config, collections, migration file).
- `theme-css-expert`: steps 5, 6, 8.
- `nextjs-expert`: the step 4 routes/layout.
- `spec-reviewer`: before gate 5.

## Risks
- Payload admin may break if import-map entries point to deleted components. Mitigation: run `pnpm generate:importmap` after the deletes.
- `selector-max-specificity` or `unit-disallowed-list` may flag `reset.css`/`base.css`. Mitigation: a narrow override for those two files on specificity only, never on colour or font literals.
- `idType: 'uuid'` can't be changed later without a rebuild. It's chosen now while the DB is empty.
