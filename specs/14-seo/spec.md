# 14-seo — Search metadata, sitemap, robots, structured data and error pages

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 4 — approved by human 2026-12-13 | #64 Add generateMetadata to every route; #65 Generate the sitemap and robots.txt; #66 Add JSON-LD structured data; #70 Build 404, 500 and the archived-page 410 route (404 and 500 only) | FR-SE-1, FR-SE-2, FR-SE-3, FR-SE-4, FR-SE-5 (deferred), FR-EV-4, FR-EV-5, FR-BR-6, Q-16; constitution §2–4, §6 | Q-16 (no error pages were designed): answered here by the human (2026-12-12): build 404 and 500 in the site's style; 410 waits for the page builder | 04–13 (every public route exists and already sets basic metadata), 12-access (guards for the new fields) |

## Goal
Every public route gives search engines and link previews correct, editable data: a title, description, canonical URL, Open Graph and Twitter tags and a share image. Editors can override them, and the generated values remain the fallback. The site publishes a sitemap of only live records and a robots.txt, adds the missing structured data, and shows designed 404 and 500 pages instead of the bare default.

## Scope
- **In — CMS:**
  - A shared optional **SEO** field group (`seo`: title, description, share image) on **site pages, products, events and brochures**.
  - **Site settings** gain a default description and a default share image.
  - One migration. A human applies it.
- **In — metadata:**
  - One helper, `buildMetadata()`, used by **every** public route.
  - It sets:
    - the title (template `%s — SAMS Global`);
    - the description;
    - a self-referencing canonical URL with a trailing slash;
    - `openGraph`: type, url, title, description, image, `siteName`, `locale en_GB`;
    - `twitter`: `summary_large_image`;
    - `robots`, only where a route is not indexable.
  - Routes that move to it: the homepage, For institutions, For agencies, the product pages, About, Events and insights (the listing and each event or article), Brochures (the listing and each brochure), Contact, Book a demo and the four legal routes.
- **In — discovery:**
  - `app/sitemap.ts`: the static routes plus published, non-archived events, articles, brochures and products, with `lastModified`.
  - `app/robots.ts`:
    - allows the site;
    - disallows `/admin/`, `/api/` and `/_preview/`;
    - names the sitemap;
    - disallows everything unless indexing is switched on for the production deploy.
- **In — structured data:**
  - Add `Article` on article pages.
  - Add `WebSite` on the homepage, alongside the existing `Organization`.
  - Check that `BreadcrumbList` appears on every nested route: product, event, article and brochure pages.
- **In — error pages:**
  - `not-found.tsx` (404) in the site's style.
  - `error.tsx` (500 inside the site layout).
  - `global-error.tsx` (a failure in the root layout).
  - An unknown URL anywhere shows the same 404.
- **Out:**
  - **410 for archived created pages** (FR-SE-5, FR-PG-4): with the page builder, when archived pages exist (decision 2026-12-12).
  - GA4, consent and conversion events (FR-SE-6/7, Q-17: own spec).
  - `hreflang`; the site is English only.
  - Search (Q-19).
  - Per-page OG image *generation* with `next/og`: a fixed default image and editor-chosen images are enough.

## Requirements
| ID | Criterion |
| --- | --- |
| Notion #64 | Add generateMetadata to every route. FR-SE-1, FR-SE-4. |
| Notion #65 | Generate the sitemap and robots.txt. FR-SE-2. |
| Notion #66 | Add JSON-LD structured data. FR-SE-3. |
| Notion #70 | Build 404, 500 and the archived-page 410 route. FR-SE-5, FR-PG-4, Q-16. **410 deferred to the page builder.** |
| FR-SE-1 | Every route sets title, description, canonical and Open Graph metadata. |
| FR-SE-2 | The sitemap lists only published, non-archived records. |
| FR-SE-3 | JSON-LD: `Organization` on the homepage, `Event` on event pages, `Article` on articles, `BreadcrumbList` on nested routes. |
| FR-SE-4 | The four legal routes keep trailing slashes and self-canonicalise to that form. |
| FR-SE-5 | An archived created page returns 410 with `noindex`. **Deferred.** |
| FR-EV-4 | An archived event keeps its URL and write-up but leaves every listing. **Here: it also leaves the sitemap; its page stays indexable, as a write-up.** |
| FR-EV-5 / FR-BR-6 | Drafts never appear: not in metadata, not in the sitemap. |
| Q-16 | No 404 or 500 page was designed. **Answered 2026-12-12 (Omi): derive them from the site's style; 410 later.** |

## Design sources
- No artboard for SEO or errors (Q-16). Style from `SAMS-canvas-build-1796807497-796e/project/Main.dc.html` (section rhythm, headings, pill buttons) and `SiteHeader.dc.html` / `SiteFooter.dc.html` (the existing shell).
- Existing code: `src/lib/jsonld.ts`, `src/components/atoms/JsonLd/`, `src/lib/events/view.ts` (Event JSON-LD), `public/website-template-OG.webp` (1200×630 fallback share image).

## Decisions
| Decision | Why |
| --- | --- |
| **`seo` field group** (`src/payload/fields/seo.ts`): `title` (text, ≤ 70; admin hint "Leave blank to use the page heading"), `description` (textarea, ≤ 200; hint "About 150 characters. Leave blank to use the introduction"), `image` (→ media, image only; hint "1200 × 630. Leave blank to use the page's own image or the site default"). In a sidebar-style "Search and sharing" tab/collapsible on each document. Versioned with the document (drafts). | Editors can fix a title without touching content; blank keeps today's behaviour. |
| **Fallback order:** title: `seo.title` → current generated title (page/hero name, product name, event or brochure title). Description: `seo.description` → current generated description (hero intro, summary, brochure description) → site default description → code constant. Image: `seo.image` (its `og` size) → the record's own image (hero media, event image, brochure cover) → site default share image → `/website-template-OG.webp`. | One rule, everywhere; matches what routes do now. |
| **`buildMetadata({ path, title, description, image, type, noindex, publishedTime })`** in `src/lib/seo.ts` is the only place that shapes `Metadata`. Paths always end with `/` (`trailingSlash: true`); canonical is the path, resolved by `metadataBase`. The root layout sets `title.template` and `openGraph.siteName`. | FR-SE-1, FR-SE-4. |
| Contact and Book a demo canonicalise to their own path **without** `?type=`/`?product=`; `/book-a-demo/` keeps its own canonical (it is a separate route with the same component, FR-FM-1). Events listing tabs (`?tab=`) canonicalise to `/events-and-insights/`. | Query variants are not separate pages. |
| **Sitemap** (`app/sitemap.ts`, revalidated by the existing content tags, `revalidate = 3600` as a ceiling): the twelve built-in routes, the four legal routes, `/products/<slug>/` for published products, `/events-and-insights/<slug>/` for published non-archived events and articles, `/brochures/<slug>/` for published brochures. `lastModified` = record `updatedAt`. No `priority`/`changeFrequency`. Excludes `/_preview/`, `/admin/`, `/api/`, download routes. | FR-SE-2. |
| **Robots** (`app/robots.ts`): only when the env flag `SITE_INDEXABLE=true` is set (production deploy, Q-4) → allow `/`, disallow `/admin/`, `/api/`, `/_preview/`, `sitemap: <origin>/sitemap.xml`; otherwise `disallow: /`, and the root layout adds `robots: noindex` to every page. The flag is documented in `.env.example` (agents never read `.env`). | No staging (Q-24) and the host is unknown (Q-4): a dev or preview deploy must never be indexed. Off by default is the safe failure. |
| **JSON-LD** via existing `JsonLd` atom and `src/lib/jsonld.ts`: add `article()` (headline, description, datePublished, author/publisher = Organization, image, url, `mainEntityOfPage`) and `website()` (name, url). Event keeps `src/lib/events/view.ts`. Each nested route emits one `BreadcrumbList` matching its visible breadcrumb. | FR-SE-3. |
| **404** (`src/app/(site)/not-found.tsx`): inside the site shell; eyebrow "Error 404", h1 "We can't find that page", one sentence, pill links to Home, Products (`/#products`), Events and insights, Contact; `noindex`. Status 404. Unmatched URLs reach it (with `global-not-found` only if the multi-root-layout setup needs it; see plan). | Q-16 decision. |
| **500** (`src/app/(site)/error.tsx`, client — required by Next): h1 "Something went wrong", sentence, "Try again" button (`retry()`), link Home and contact email from site settings fallback constant; no error detail shown; logs to `console.error` only. **`src/app/global-error.tsx`** (client): own `<html>`/`<body>`, imports `theme.css` and the font, same message, no site shell. | Error boundaries must be client components (Next 16 docs, `error.md`). |
| Archived events: page stays `index`-able (it is the write-up, FR-EV-4) but leaves the sitemap; `_preview` routes stay `noindex` and out of sitemap. | Spec FR-EV-4 / FR-SE-2. |

## Phone layout (derived, mobile-first; the plan gives the full table)
- 404 / 500: one column, `--section-pad-y-sm`, links stacked full-width pills; from `--bp-md` links in a row, content max 640px.

## Client boundaries
`src/app/(site)/error.tsx` and `src/app/global-error.tsx` only: required by Next.js for error boundaries (`retry()` button).

## Verify
- [ ] One migration adds the `seo` group columns (+ `_v`) to site pages, products, events, brochures and two Site settings fields. Changes no existing column. Not applied by an agent.
- [ ] Unit tests: `buildMetadata` fallback order (seo → generated → site default → constant), canonical always ends with `/`, query strings dropped; `article()` and `website()` JSON-LD shape; robots with and without the indexing flag.
- [ ] Every public route returns `<title>`, `meta description`, `link rel=canonical` (absolute, trailing slash), `og:title`, `og:description`, `og:url`, `og:image` (absolute), `twitter:card`. Checked by a script over the sitemap URLs plus Contact `?type=demo`, Events `?tab=past`.
- [ ] Setting an SEO title, description and image on a draft changes nothing; publishing changes that page's tags only. Clearing them restores the generated values.
- [ ] `/sitemap.xml` lists only published, non-archived records (a draft event, an archived event and a draft brochure are absent), uses trailing slashes, and no `/_preview/`.
- [ ] `/robots.txt` without the flag disallows everything and pages carry `noindex`; with `SITE_INDEXABLE=true` (unit test, and one `pnpm build && pnpm start` run by the human) robots allows the site and pages are indexable.
- [ ] Article pages emit valid `Article`; the homepage emits `Organization` and `WebSite`; product, event, article and brochure pages emit one `BreadcrumbList` each (checked with a JSON-LD parse in the script).
- [ ] `/no-such-page/` and `/products/no-such-product/` return status 404 with the designed page and `noindex`; a forced render error shows the 500 page with "Try again"; no stack trace is visible.
- [ ] 404 and 500 at 375px and 1440px: no horizontal scroll, matches the plan table.
- [ ] `"use client"` only in the two error files. No hex in TSX. `pnpm lint`, `pnpm lint:css`, `pnpm build`, `pnpm test:int` pass.
