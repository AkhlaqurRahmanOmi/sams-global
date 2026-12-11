# 01-foundation — Project foundation

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 5 — verified, signed off by human 2026-12-10 | #1 Scaffold, #3 Atomic structure; styling plumbing from #2 | constitution §1–6 | — (Q-21 resolved to `#26495A` from canvas; sync to Notion) | — |

## Goal
Turn the stock Payload website template into the project's skeleton: Postgres in Docker, migration-only schema changes, atomic folders with enforced import rules, and one central theme file (fonts included) with lint enforcement. No product features.

## Scope
- In:
  - `docker-compose.yml`: Postgres 17 for dev (replace MongoDB and yarn). `.env.example` uses a `postgresql://` URL.
  - `payload.config.ts`: `push: false`, `migrationDir: './migrations'`, `idType: 'uuid'` (the data model uses uuid keys). Generate the initial migration file. **Do not apply it** (constitution §6).
  - Remove template content not in the data model: Posts, Categories, template Pages, heroes, template blocks, seed endpoint, search / form-builder / nested-docs plugins, AdminBar, shadcn `components/ui`, `components.json`.
  - Keep: Users, Media, Header/Footer globals (rebuilt later), SEO plugin, redirects plugin (used for live-site URL migration).
  - Remove Tailwind fully: deps, `tailwind.config.mjs`, PostCSS plugin, `@tailwind`/`@apply` usage, `cn()`/`tailwind-merge`/`cva`.
  - Routes: rename `app/(frontend)` to `app/(site)`. A placeholder `/` that renders through the new styles.
  - Create `src/components/{atoms,molecules,organisms,templates}/`, `src/lib/`, and `src/payload/{collections,globals,blocks,fields,access,hooks,views}`. Move Users and Media into `src/payload/collections`.
  - Create `src/styles/`: `theme.css`, `fonts.ts`, `reset.css`, `base.css`, `utilities.css`.
  - ESLint: import-direction rule between the atomic layers, and no `components/` imports from `app/` or `payload/`.
  - Stylelint: design literals (hex, rgb, px/rem sizes, `font-family` names) allowed only in `theme.css`. `max-width` media queries are banned.
- Out: real tokens for every component, any page or collection from the data model, deployment (#16), auth roles (#15).

## Requirements
| ID | Criterion |
| --- | --- |
| C-3 | All design values, fonts included, live in `src/styles/theme.css`. Fonts are loaded once in `src/styles/fonts.ts`. |
| C-4 | Mobile-first, `min-width` queries only, breakpoints 480 / 768 / 1024 / 1440. |
| C-5 | Atomic folders. Import direction is enforced. |
| C-6 | Schema changes only through committed migration files. Agents never apply them. |

## Design sources
- `SAMS-canvas-build-1796807497-796e/theme.css`: starting token values (brand palette, status pairs, fluid type scale).
- Notion "Frontend Conventions": `theme.css` token list.

## Decisions
| Decision | Why |
| --- | --- |
| Token values from the canvas `theme.css`, renamed to semantic tokens (`--surface-*`, `--text-*`) | It is the designer's source. Notion's list was derived from it. |
| `--deep-teal` set to `#26495A` | Confirmed from canvas `theme.css` (`--brand-deep`) and `project/page-builder.js` (`Deep teal`, `#26495A`). Sync `Q-21` in Notion. |
| Fluid `clamp()` type sizes from the canvas are kept as tokens | They match the artboards. Notion's fixed scale was marked "confirm before locking". |
| Add `--line: #D3E0E6` and the alert badge pair `#FBE8E4` / `#A3361F` | Both are used in the design but missing from one of the two sources. |
| Breakpoints: `@custom-media` in `theme.css`, made visible to every CSS file via `@csstools/postcss-global-data` + `postcss-custom-media` (check during plan) | CSS variables can't be used inside media queries. This keeps breakpoints in the one file. |
| Font: Poppins 400/500/600/700 via `next/font/google`, exposed as `--font-poppins` | Self-hosted, no layout shift, one place to change. |
| Canvas folder: added to `.gitignore` | Decided by human 2026-12-10 (`SAMS-canvas-build-1796807497-796e/` in `.gitignore`). |

## Client boundaries
None.

## Verify
- [x] `docker compose config` shows a `postgres` service and no `mongo`.
- [x] `payload.config.ts` has `push: false`, `migrationDir`, `idType: 'uuid'`. `migrations/` holds the generated initial migration, which has not been applied.
- [x] `grep -ri tailwind src package.json postcss.config.*` returns nothing.
- [x] No Posts, Categories, search, form-builder or nested-docs references remain (`grep -rE "posts|categories|formBuilder|searchPlugin|nestedDocs" src`).
- [x] `pnpm lint` passes. A temporary atom importing a molecule fails it.
- [x] Stylelint passes. A temporary hex colour in a component CSS file fails it. The same hex in `theme.css` passes.
- [x] Changing `--font-sans` or the font in `fonts.ts` changes the placeholder page with no other edit.
- [x] `pnpm build` passes.
