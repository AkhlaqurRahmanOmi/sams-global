# 14-seo — plan

Gate 4 (approved 2026-12-13). Implements `spec.md`. Touches every public route's `generateMetadata` and adds no visible content except the 404 and 500 pages.

## Phone layout (mobile-first, decided before any CSS)

| Part | base (phone) | `--bp-md` 768 | `--bp-lg` 1024 / `--bp-xl` 1440 |
| --- | --- | --- | --- |
| Band (404 / 500) | Deep teal `--surface-inverse`, `--text-on-inverse`; padding `--space-10` `--space-5`; one column: copy, then the status code. | Padding `--space-14` `--space-8` `--space-16`. | Row: copy left, status code right (`space-between`), inside `--content-max`. |
| Eyebrow | `Eyebrow` atom (outline pill, inverse): "Error 404" / "Error 500". | — | — |
| Heading / text | h1 `--fs-hero` bold white; intro `--fs-lead` `--text-muted-on-inverse`, max `--hero-intro-max-w`; copy max `--error-state-max-w`. | — | — |
| Actions | Stacked full-width pills: first `accent` (orange; "Try again" on 500), others `outline-inverse`, gap `--space-3`. | Row, wrap, auto width. | — |
| Status code | `--fs-error-code` bold `--accent-orange`, `aria-hidden`. | — | — |
| Popular pages (404 only) | `--section-pale-bg`, padding `--section-pad-y-sm`; h2 `--fs-section`; cards one column (white, `--radius-xl`, top border `--border-width-thick` `--brand`, title `--fs-card`, muted text, link →). | Cards 2 columns. | Cards 4 columns; padding `--section-pad-y-md`. |
| global-error | Same band without header/footer, `min-block-size: 100dvh`, centred vertically. | — | — |

Tokens: two added to theme.css: `--error-state-max-w: 40rem`, `--fs-error-code`. (Redesign requested by the human 2026-12-13: "according to the system theme".)

## Approach
1. **SEO helper** (`nextjs-expert`) `src/lib/seo.ts`: `SITE_NAME`, `DEFAULT_DESCRIPTION` (moved from pages), `isIndexable()` (reads `process.env.SITE_INDEXABLE === 'true'`), `resolveSeo({ seo, title, description, image, settings })` (fallback order), `buildMetadata(...)` → `Metadata`, `absoluteImage(media)` (uses the `og` size URL, else original). Unit-tested.
2. **CMS** (`payload-expert`): `src/payload/fields/seo.ts` (group `seo` in a collapsible "Search and sharing", `admin.position: 'sidebar'` where the collection has tabs it goes in its own tab); add to `SitePages`, `Products`, `Events`, `Brochures`; `SiteSettings`: `defaultDescription` (textarea), `defaultShareImage` (→ media). Revalidation: existing hooks already clear these pages; Site settings already revalidates the shell tag (confirm it also clears page metadata caches; add tag to `getSiteSettings` reads used by `buildMetadata`).
3. **Migration** `pnpm payload migrate:create seo`: review SQL (`seo_title`, `seo_description`, `seo_image_id` on four tables + `_v`; two Site settings columns). No seed. **Not applied by an agent.**
4. **Routes**: root `(site)/layout.tsx` metadata: `metadataBase`, `title: { default: SITE_NAME, template: '%s — SAMS Global' }`, `openGraph.siteName/locale`, `twitter.card`, `robots` from `isIndexable()`. Each route's `generateMetadata` → `buildMetadata` with its own fallbacks (homepage, institutions, agencies, products/[slug], about, events-and-insights + [slug], brochures + [slug], contact, book-a-demo via `buildContactMetadata`, `_legal/policy-page.tsx`). Remove per-route title suffixes (the template adds it). `_preview/hero-blend` keeps `noindex`.
5. **Discovery**: `src/app/sitemap.ts` and `src/app/robots.ts` at the app root (metadata files must sit at the root of `app`); data via `src/lib/sitemap-data.ts` (Local API, published only, `archived != true`, `depth: 0`, select slug + updatedAt). Read `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/{sitemap,robots}.md` first.
6. **JSON-LD**: `article()` and `website()` in `src/lib/jsonld.ts`; article branch in `events-and-insights/[slug]/page.tsx`; homepage adds `website()`. Audit each nested route for exactly one `BreadcrumbList`.
7. **Error pages** (`theme-css-expert` CSS, `nextjs-expert` files): organism `ErrorState` (server, props: eyebrow, heading, text, links) + CSS; `(site)/not-found.tsx` uses it with `metadata.robots noindex`; `(site)/error.tsx` (client) renders `ErrorState` with a `retry` button slot; `src/app/global-error.tsx` (client) with own document, imports `@/styles/theme.css` and the font setup from the site layout. Check whether an unmatched URL (`/no-such-page/`) already renders `(site)/not-found.tsx` with two root layouts (`(site)`, `(payload)`); if it shows Next's default, add `src/app/global-not-found.tsx` (and the `experimental.globalNotFound` flag), per `not-found.md`.
8. **`.env.example`**: add `SITE_INDEXABLE=false` with a comment.
9. **Tests**: `tests/int/seo.int.spec.ts` (fallbacks, canonical, robots flag, JSON-LD shapes); `scripts/check-seo.mjs` (fetches sitemap URLs + query variants from the dev server, asserts tags and JSON-LD parse) run by hand for Verify.

## Files
| Path | Change |
| --- | --- |
| `src/lib/seo.ts`, `src/lib/sitemap-data.ts` | New |
| `src/lib/jsonld.ts` | `article()`, `website()` |
| `src/payload/fields/seo.ts` | New |
| `src/payload/collections/{SitePages,Products,Events,Brochures}.ts`, `src/payload/globals/SiteSettings.ts` | SEO group / two fields |
| `migrations/<ts>_seo.{ts,json}`, `migrations/index.ts` | Generated |
| `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/global-error.tsx` (+ `global-not-found.tsx` if needed) | New |
| `src/app/(site)/layout.tsx`, every `src/app/(site)/**/page.tsx` with metadata, `_legal/policy-page.tsx`, `src/lib/contact-page.ts` | Use `buildMetadata` |
| `src/app/(site)/{not-found,error}.tsx`, `src/components/organisms/ErrorState/` | New / rewritten |
| `.env.example`, `tests/int/seo.int.spec.ts`, `scripts/check-seo.mjs` | New / updated |
| `src/payload-types.ts` | Regenerated |

## Schema
Four content tables (+ versions) gain `seo_title`, `seo_description`, `seo_image_id`; `site_settings` gains `default_description`, `default_share_image_id`. **Data Model change at gate 5:** section 1 note "every routable record carries an optional SEO group".

## Subagents
- `nextjs-expert`: steps 1, 4–9.
- `payload-expert`: steps 2–3.
- `theme-css-expert`: `ErrorState` CSS.
- `spec-reviewer`: before gate 5.

## Risks
- Two root layouts: unmatched URLs may bypass `(site)/not-found.tsx`; step 7 checks and uses `global-not-found` if so (experimental flag; record in Notes).
- `global-error` replaces the root layout: no site header/footer, own styles import; keep it tiny.
- Sitemap at the app root must not import the `(site)` layout; it only uses the Local API helper.
- `SITE_INDEXABLE` off by default means production must set it at launch (#73 checklist); add it to the Notion launch row.
- Changing every route's metadata risks title duplication ("X — SAMS Global — SAMS Global"); the check script asserts the suffix appears once.
