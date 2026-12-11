# Constitution

Non-negotiable. A spec, plan or change that contradicts this file is wrong. Changing it needs human approval.

## 1. Stack
- Next.js 16 App Router + Payload 3 embedded + Postgres (`@payloadcms/db-postgres`).
- `src/payload.config.ts` is the schema source of truth. `src/payload-types.ts` is generated, never hand-edited.
- Environments: `dev` and `production` only. No staging.

## 2. Rendering
- React Server Components by default. Every `"use client"` needs a one-line justification in its spec.
- Data is fetched in `app/` or `lib/` via the Payload Local API. Never in `components/`, never `useEffect` fetches on public pages.

## 3. Styling and theming: one source
- **`src/styles/theme.css` is the only place a design value is written.** Colours, font families, font sizes, weights, line heights, spacing, radii, borders, shadows, z-index, motion, content widths and breakpoints.
- **Fonts:** loaded once in `src/styles/fonts.ts` (`next/font`). It exposes a CSS variable, and only `theme.css` reads it (`--font-sans: var(--font-poppins), …`). Changing the typeface means editing those two files only.
- Everything else uses `var(--token)`. No hex, rgb, px/rem sizes or font names anywhere else. Enforced by Stylelint.
- No Tailwind, no inline `style={{}}` with design values, no CSS-in-JS.
- Component CSS lives next to its component, is BEM-scoped (`.c-hero__title`), and has a specificity of at most two levels.
- Product accent colours are CMS content, set as custom properties on a wrapper element. Adding a product never needs a CSS change.
- `styles/`: `theme.css` (tokens only), `fonts.ts`, `reset.css`, `base.css` (element defaults), `utilities.css`.

## 4. Layout
- Mobile-first: base styles are the phone layout. Only `min-width` media queries. Never `max-width`.
- Breakpoints: 480 / 768 / 1024 / 1440px, defined once (see §3).

## 5. Structure
- `src/components/{atoms,molecules,organisms,templates}/<Name>/{Name.tsx,Name.css,index.ts}`.
- Import direction: atom ← molecule ← organism ← template, never the reverse. Enforced by ESLint. No barrel file at layer level.
- Payload code lives in `src/payload/{collections,globals,blocks,fields,access,hooks,views}`.

## 6. Database and migrations
- Dev schema push is **off** (`push: false`). The schema changes only through migration files in `migrations/`, which are committed.
- Agents **may** edit `payload.config.ts` and generate a migration file (`pnpm payload migrate:create <name>`) for review.
- Agents **never** apply or alter schema on any database: no `payload migrate`, `migrate:fresh`, `migrate:reset`, `migrate:down`, raw DDL/DML, or `psql` writes. A human reviews and runs migrations.
- Migrations must stay backwards compatible with the running production image.
- Agents never read or print `.env`. Use `.env.example`.

## 7. Security and access
- Every permission is checked server-side on every request (FR-AC-5). A hidden button is not access control.
- No public signup. The Meet link and brochure PDFs are never in a public response.

## 8. SEO and analytics
- `generateMetadata` on every route. GA4 is consent-gated (Consent Mode v2, default denied) and disabled in dev.

## 9. Process
- Work only on the spec named in `specs/ACTIVE.md`. Gate rules are in `AGENTS.md`.
- Unanswered `Q-*` questions that block a spec are listed in its header. Don't guess an answer; flag it.
