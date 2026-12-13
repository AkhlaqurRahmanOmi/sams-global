# 11-brochures — plan

Gate 5 (verified, signed off 2026-12-12). Implements `spec.md`. Starts after 10's migration is applied (both change SitePages). Reuses 08's form atoms, `FormField`, `src/lib/contact/rate-limit.ts` and Server Action pattern; 04's `Hero`; 03's `Breadcrumb`, `JsonLd`; 06's product audiences and accents.

## Phone layout (mobile-first, decided before any CSS)

| Part | base (phone) | `--bp-sm` 480 | `--bp-md` 768 | `--bp-lg` 1024 / `--bp-xl` 1440 |
| --- | --- | --- | --- | --- |
| Listing hero | 04 `Hero`. | — | — | As drawn. |
| Featured | White card, `--radius-xl`: cover panel (`--surface-muted`, 4∶3, cover at 88% height with `--shadow-raised`, or placeholder: A4 ratio, `--brand`→`--deep-teal` gradient, title in white) above text (tag "Featured" `--review-bg`/`--review-fg`, h2, description, `Button` full width). | — | Cover beside text. | As drawn. |
| Group | Section `--section-pale-*` (institutions) / `--section-white-*` (agencies); h2, intro; cards one column. Empty line (muted) when a product lacks a brochure. | — | — | Grid `auto-fill, minmax(18.75rem, 1fr)`, gap `--space-6`. |
| Card | White, `--border-hairline`, `--radius-xl`: cover panel (4∶3) then tag (product), h3, description, button full width (bottom-aligned). | — | — | Button auto width. |
| Brochure page | Padding `--space-9`/`--gutter`/`--space-14`. Breadcrumb, eyebrow, h1, description, meta (muted, `--fs-caption`), contents (h2 + list), form card. Cover hidden. | — | Cover (A4, max 280px token) beside the text column. | Two columns: text + contents left, form right; padding as drawn. |
| Form / success | As 08 form card: Name, Work email, Organisation, submit full width, privacy note. Success: `--ok-fg` top rule, `role="status"`: "Thanks, {first}", h3 "Your brochure is ready", text, download `Button` full width, "Book a {product} demo" link. | — | — | Buttons auto width. |
| No file | Meta "PDF to follow"; muted text + `Button` secondary "Ask for the brochure". | — | — | — |

New tokens (role-named, only if none fits): `--cover-ratio-a4`, `--cover-panel-ratio`, `--brochure-cover-max-w`.

## Approach
1. **Collections** (`payload-expert`):
   - `src/payload/collections/BrochureFiles.ts` (slug `brochure-files`): upload `staticDir` = `storage/brochures` (resolved from the repo root), `mimeTypes: ['application/pdf']`, no `imageSizes`; field `title` (optional); access all `authenticated`; hook checks the `%PDF-` signature from `req.file.data` (first 5 bytes) and the 30 MB limit, throwing `APIError('This file isn't a PDF.', 400)` / size message. Add `storage/` to `.gitignore`.
   - `src/payload/collections/Brochures.ts` (slug `brochures`): fields per spec; `versions.drafts`; access read `authenticatedOrPublished`, write `authenticated`; `beforeChange` slug lock (as 10) and single-featured (`afterChange` clears `featured` on others with `context` guard); revalidate tag `brochures`; columns title, product, featured, `_status`; default sort `sortOrder`.
   - `src/payload/collections/BrochureRequests.ts` (slug `brochure-requests`): fields per spec, read-only admin, `ipHash` hidden; access create/update `false`, read/delete `authenticated`; indexes `ipHash`, `createdAt`.
   - Register all three.
2. **Fields** `src/payload/fields/brochuresContent.ts` → `brochuresContentTab` (named `brochures`, condition `key === 'brochures'`). SitePages adds it. `pnpm generate:types`, `pnpm generate:importmap`.
3. **Migration** `pnpm payload migrate:create brochures`; review SQL; seed the five brochures from `site-data.js` (`sams-global` featured, no product; pay, manage, planner, crm with their products; `contents`, `pageCount` from `pdf.pages`, `edition`; published; no files) and the tab text from the artboards (featured "Featured", groups from lines 99–100, empty texts, form texts, "Your brochure is ready", "Download it below. We've also noted your request so the team can follow up if you'd like a demo."). `down()` drops only what `up()` added. **Not applied by an agent.**
4. **Logic** `src/lib/brochures/` (`nextjs-expert`), pure and unit-tested:
   - `token.ts`: `signDownloadToken({requestId, slug, expiresAt}, secret)`, `verifyDownloadToken(token, slug, secret, now)` → payload or reason (`bad`, `expired`, `slug`).
   - `pdf.ts`: `isPdfSignature(bytes)`; `formatSize(bytes)` ("24 MB", "4.3 MB").
   - `groups.ts`: `groupBrochures(brochures, products)` → featured, institutions, agencies, missing product names per group; `emptyLine(names, one, many)`.
   - `validate.ts`: `validateBrochureRequest(input)` (messages per spec).
5. **Data** `src/lib/brochures-data.ts`: `getPublishedBrochures()` (key `['brochures','v1']`, tag `brochures`, published, depth 1 for cover + file metadata, **file URL stripped** before returning), `getBrochureBySlug(slug)`, `getBrochuresContent()` (tag `pageCacheTag('brochures')`).
6. **Server Action** `src/app/(site)/brochures/[slug]/actions.ts` `requestBrochure(prev, formData)`: per spec; builds `downloadUrl` = `/brochures/<slug>/download/?token=…`.
7. **Route** `src/app/(site)/brochures/[slug]/download/route.ts`: verify token; load request + brochure (published) with `overrideAccess`; resolve the file path from the `brochure-files` doc (`filename` under `storage/brochures`, path-joined and checked to stay inside the directory); `fs.stat` + stream (`Readable.toWeb`); errors per spec; `export const dynamic = 'force-dynamic'`.
8. **Components**:
   - Atoms: `CoverImage` (cover or gradient placeholder).
   - Molecules: `BrochureCard`, `ContentsList`.
   - Organisms: `FeaturedBrochure`, `BrochureGroup`, `BrochureForm` (client, `useActionState`), `BrochureDetail` (text column + cover).
9. **Pages:**
   - `src/app/(site)/brochures/page.tsx`: hero + featured + groups; `generateMetadata`.
   - `src/app/(site)/brochures/[slug]/page.tsx`: published brochure or `notFound()`; form or no-file panel; JSON-LD `BreadcrumbList`; `generateMetadata` (title "{title} — SAMS Global", description, canonical `/brochures/<slug>/`, OG image = cover if any).
10. **Tests** `tests/int/brochures.int.spec.ts`: token sign/verify (good, tampered, expired, wrong slug), signature check, size format, grouping and empty lines, validation.

## Files
| Path | Change |
| --- | --- |
| `src/payload/collections/{Brochures,BrochureFiles,BrochureRequests}.ts`, `src/payload.config.ts` | New, registered |
| `src/payload/fields/brochuresContent.ts`, `src/payload/collections/SitePages.ts` | New tab |
| `migrations/<ts>_brochures.{ts,json}`, `migrations/index.ts` | Generated + seed |
| `src/lib/brochures/{token,pdf,groups,validate}.ts`, `src/lib/brochures-data.ts` | New |
| `src/app/(site)/brochures/page.tsx`, `[slug]/page.tsx`, `[slug]/actions.ts`, `[slug]/download/route.ts` | New |
| `src/components/atoms/CoverImage/`, `molecules/{BrochureCard,ContentsList}/`, `organisms/{FeaturedBrochure,BrochureGroup,BrochureForm,BrochureDetail}/` | New |
| `.gitignore` | `storage/` |
| `src/styles/theme.css` | Role tokens only if needed |
| `tests/int/brochures.int.spec.ts` | New |
| `src/payload-types.ts`, `importMap.js` | Regenerated |

## Schema
New tables `brochures`, `_brochures_v`, `brochures_contents` (+ `_v`), `brochure_files`, `brochure_requests` (+ rels), indexes; `brochures_*` columns on `site_pages`/`_site_pages_v`. **Data Model change at gate 5:** BROCHURES (file relation instead of versions table until #48), BROCHURE_FILES, BROCHURE_REQUESTS (`ip_hash`); SITE_PAGES brochures fields.

## Subagents
- `payload-expert`: steps 1–3.
- `nextjs-expert`: steps 4–7, 9–10.
- `theme-css-expert`: step 8 CSS and tokens.
- `spec-reviewer`: before gate 5.

## Risks
- Payload's upload `filesizeLimit` lives in the global `upload` options (busboy); confirm the per-collection way in Payload 3.95 docs (Context7) and keep the hook as the server check either way.
- Local disk only works with one app instance and a persistent volume (Q-4). Record on #16 and #29: brochure files must move to R2 before scaling out.
- Payload serves upload files at `/api/brochure-files/file/<name>`; read access must be `authenticated` there, and no public query may return the `url`. Verified in the spec (Verify 2, 10).
- Streaming large PDFs (25 MB) through the app is acceptable for Phase 1 traffic; R2 signed URLs replace it later.
- Personal data in `brochure-requests`; readable by any signed-in user until #19/#20.
