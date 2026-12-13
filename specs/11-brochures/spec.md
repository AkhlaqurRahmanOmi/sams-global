# 11-brochures — Brochures listing, brochure pages and a gated PDF download

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 5 — verified (signed off 2026-12-12) | #45 Build the brochures collection with permanent slugs; #46 Build PDF upload with server-side signature verification (local disk); #49 Build the brochure request form and signed download; #50 Build the brochure request log (log only; export later) | FR-BR-1, FR-BR-2 (local disk, not shared storage yet), FR-BR-4, FR-BR-6, FR-BR-7, FR-BR-8, FR-FM-3, FR-FM-5, FR-EV-5, FR-SE-1, FR-SE-3 (BreadcrumbList), FR-PB-8, FR-PB-12, Q-12; constitution §2–4, §6, §7 | PDF and cover files: an editor uploads them (the five records are seeded without files and show "PDF to follow" until then). Q-12: no email copy of the brochure | 04-hero, 05 (`noBracketHint`, SitePages tabs), 06 (Products, audiences, accents), 08-contact (form atoms, rate-limit helpers, Server Action pattern), 10-events (its migration first) |

## Goal
`/brochures/` lists the brochures by audience, and each brochure has one permanent page at `/brochures/<slug>/`. A visitor gives name, work email and organisation; the request is **stored**, and they get a download link that works for a few minutes and streams the current PDF. PDFs are never public files (constitution §7).

## Scope
- **In — CMS:**
  - **Brochures** collection (#45): title, permanent slug, product, featured, description, "What's inside" list, cover image, PDF, page count, edition label, order. Drafts.
  - **Brochure files** upload collection (#46): PDF only, checked by the `%PDF-` signature on the server, 30 MB cap, stored outside `public/`, readable only by signed-in users.
  - **Brochure requests** collection (#49/#50 log): written only by the brochure page's Server Action; readable and deletable by signed-in users.
  - A **Brochures content** tab on the `site_pages` record with `key = brochures`: featured eyebrow, group headings and intros, form text, success text.
  - One migration adding all of it and seeding the five brochures (no files) and the copy. A human applies it.
- **In — listing `/brochures/`:**
  1. Hero (04 `Hero`, `brochures` record).
  2. **Featured** brochure: large card (cover, "Featured" tag, title, description, "Download brochure" → its page).
  3. **For institutions** (pale) and **For agencies** (white): heading, intro, a card per published brochure of that audience (cover or drawn placeholder, product tag, title, description, button). When an audience product has no brochure: "The {name} brochure is on its way. In the meantime, the SAMS Global brochure covers it." (plural form for several).
- **In — brochure page `/brochures/<slug>/`:** breadcrumb (Brochures / {title}), eyebrow ("{product} · For institutions/agencies" or "SAMS Global"), title, description, meta "PDF · {n} pages · {size} · {edition}" (or "PDF to follow"), cover (hidden on phone), "What's inside" list, and the **download form** (Name, Work email, Organisation, all required) → success panel "Thanks, {first name}" / "Your brochure is ready" / **Download brochure (PDF, {size})** / "Book a {product} demo".
- **In — download route** `/brochures/<slug>/download/?token=…`: checks a signed, short-lived token and streams the current published PDF as an attachment (FR-BR-7). Missing or unreadable file → 410 page with the contact email, logged (FR-BR-8).
- **In — SEO:** `generateMetadata` on both routes; `BreadcrumbList` JSON-LD on brochure pages.
- **Out:**
  - Shared media storage on R2 (#29). Files sit on local disk behind access control; R2 swaps the storage adapter later.
  - Cover rendered from page one and automatic page count (FR-BR-3, #47): the editor uploads a cover (FR-BR-4) and types the page count.
  - Version n+1 and the safe live-pointer switch (FR-BR-5, #48): replacing the PDF replaces the file; each request records `version` (stays 1 until #48).
  - Request CSV export and data permissions (FR-AC-3, #50 export, #19/#20).
  - Emailing the PDF (Q-12) and GA4 `brochure_request` / `brochure_download` (FR-SE-7, Q-17).

## Requirements
| ID | Criterion |
| --- | --- |
| Notion #45 | Brochures collection with permanent slugs. FR-BR-1, FR-BR-6. |
| Notion #46 | PDF upload with server-side signature verification. "application/pdf only, %PDF- checked server-side, 30 MB cap." **Local disk until #29.** |
| Notion #49 | Brochure request form and signed download. "Short-lived signed URL. The PDF is never a public URL." FR-BR-7, FR-BR-8. |
| Notion #50 | Brochure request log and export. FR-AC-3. **Log only here.** |
| FR-BR-1 | Each brochure has one permanent page at `/brochures/<slug>`. The slug never changes, so the URL and the request history survive a PDF replacement. |
| FR-BR-2 | Upload accepts `application/pdf` only, verified server-side by the `%PDF-` signature, up to 30 MB. Stored in shared media storage, never in the browser. **Partial: local disk.** |
| FR-BR-4 | An editor-supplied cover is kept unless they explicitly choose to use page one. |
| FR-BR-6 | A draft brochure stays private and its files are never publicly linked. |
| FR-BR-7 | Download requires the form. The request stores name, email, organisation, slug and version, then returns a short-lived signed URL that streams the current published file with `Content-Type: application/pdf` and `Content-Disposition: attachment`. |
| FR-BR-8 | If the file is missing or unreadable the endpoint returns 404 or 410, the page shows the contact email, and the failure is logged for the team. |
| FR-FM-3 / FR-FM-5 | Rate-limited per IP; inline field errors. |
| FR-EV-5 / FR-SE-1 | Published only; metadata on every route. |

## Design sources
- `SAMS-canvas-build-1796807497-796e/project/Brochures.dc.html` (9 KB): hero, featured card, groups (logic lines 95–112: group keys, titles, intros, backgrounds, empty text).
- `…/project/BrochurePage.dc.html` (13 KB): breadcrumb, eyebrow, cover (`.bp-cover`, hidden below 768px), "What's inside", form (`.cf`), success, download states; logic `renderVals()` (meta line, labels, validation messages).
- `…/project/site-data.js` (grep only): `brochures` (lines 80–106).

## Decisions
| Decision | Why |
| --- | --- |
| **Brochures** fields: `title`\*, `slug`\* (unique, read-only once first published), `product` (→ products, optional = SAMS Global), `featured` (one at a time: saving a featured brochure clears the flag on others), `description`\*, `contents[] {text}` (max 8), `cover` (upload → media, optional; alt required by Media), `file` (upload → brochure-files, optional), `pageCount` (number), `edition` (text, e.g. "2025 edition"), `version` (number, read-only, default 1), `sortOrder`. Drafts on. | FR-BR-1/4/6. |
| The five seeds are published without files (the PDFs are uploaded by an editor). A brochure without a file shows "PDF to follow" and, instead of the form, "Ask for the brochure" → `/contact/?type=brochure&product=<slug>`. | Keeps the page useful before the PDFs are uploaded; no fake download. |
| Audience groups come from the product's audience (06); no product → appears only as Featured or under neither group. Group heading, intro and background (pale for institutions, white for agencies) are content on the Brochures tab. | One source of truth for audience. |
| **Brochure files**: Payload upload collection `brochure-files`, `staticDir` `storage/brochures` (outside `public/`, git-ignored), `mimeTypes: ['application/pdf']`, `filesizeLimit` 30 MB (set on the upload config), and a `beforeOperation`/`beforeValidate` hook that reads the first 5 bytes and refuses anything not `%PDF-` with "This file isn't a PDF." Access read/create/update/delete: signed in only. No image sizes. | FR-BR-2 on the server; Payload's file route enforces read access, so the files are never public (FR-BR-6, §7). |
| **Brochure requests** fields: `brochure`\* (→ brochures), `slug`, `version`, `name`\*, `email`\*, `organisation`\*, `ipHash`, `createdAt`. Access create/update `false`; read/delete signed in. Admin read-only; list shows date, brochure, name, organisation, email. | FR-BR-7 storage; same rules as 08. |
| `requestBrochure` Server Action: re-reads the brochure (published, has file); honeypot; validate (limits and messages as 08: "Enter your name.", "Enter your work email.", "Enter an email address like name@university.ac.uk.", "Enter your organisation."); rate limit 5 per IP hash per 10 minutes on `brochure-requests`; store; return `{status: 'sent', firstName, downloadUrl, size}`. | Server-side only; success only after storing. |
| Token: `base64url(requestId.slug.expiry)` + `.` + HMAC-SHA256 with `PAYLOAD_SECRET`, expiry **10 minutes**. The route verifies the signature (`timingSafeEqual`), expiry, that the request exists and matches the slug, then streams the brochure's **current published** file. | FR-BR-7 "short-lived signed URL"; no new secret; a leaked link dies in minutes. |
| Download route `src/app/(site)/brochures/[slug]/download/route.ts` (GET): valid → 200 stream with `Content-Type: application/pdf`, `Content-Disposition: attachment; filename="<file name>"`, `Cache-Control: private, no-store`, `X-Robots-Tag: noindex`. Bad or expired token → 403 with a short HTML message and a link back to the brochure page. Missing/unreadable file → 410 HTML page showing the contact email from Site settings, and `payload.logger.error` with slug and request id. | FR-BR-7/8. |
| The PDF file name, size and URL never appear in any public response except through the token route; the meta line shows only size and page count. | Constitution §7. |
| Brochures content tab (`brochures`): `featuredLabel`, `groups {institutions, agencies}` each `{heading, intro}`, `emptyOne`, `emptyMany` (with `{names}`), `formHeading`, `formIntro`, `submitLabel`, `privacyNote`, `successHeading`, `successText`, `noFileText`. | Editors own the wording. |
| Size shown as MB with one decimal from the stored `filesize`. | As drawn ("24 MB", "4.3 MB"). |

## Phone layout (derived, mobile-first; the plan gives the full table)
- Listing: featured card stacks (cover above text); group cards one column; buttons full width.
- Brochure page: one column, cover hidden (as drawn), contents list, form card, full-width button; success panel with a full-width download button.
- From `--bp-md`: cover shown beside the text. From `--bp-lg`: listing cards `auto-fill, minmax(18.75rem, 1fr)`; brochure page text and form side by side.

## Client boundaries
- `BrochureForm` (`"use client"`): submit state, inline errors and the success panel with the download link without a reload (works without JS through the Server Action).

## Verify
- [ ] One migration adds `brochures` (+ versions), `brochure-files`, `brochure-requests` and the `brochures_*` content fields, and seeds the five brochures and the copy. It changes no existing column. Not applied by an agent.
- [ ] Uploading a non-PDF renamed to `.pdf` is refused with "This file isn't a PDF."; a file over 30 MB is refused; a real PDF is accepted. `GET /api/brochure-files/file/<name>` without signing in is refused.
- [ ] Uploading a file and cover to a seeded brochure and publishing shows them on its page; a draft brochure's page is 404 and its file is never linked.
- [ ] `/brochures/` shows Featured, For institutions (Pay, Manage, Planner) and For agencies (CRM) in order; a product with no brochure shows the "on its way" line.
- [ ] A brochure page with a file: empty fields give inline errors; a valid request appears in Admin → Brochure requests with slug and version 1, the success panel shows, and the download link returns the PDF with the right headers. The same link after 10 minutes (or with one character changed) returns 403. The 6th request from one IP in 10 minutes is refused; a filled honeypot stores nothing; with JS off a valid request stores and shows the link.
- [ ] Deleting the file from disk and using a fresh link returns the 410 page with the contact email and logs an error.
- [ ] A brochure without a file shows "PDF to follow" and the contact link, no form.
- [ ] Changing a published brochure's slug is refused.
- [ ] At 375px: no horizontal scroll on both routes; cover hidden on the brochure page. At 1440px both match the artboards.
- [ ] View source shows metadata on both routes and `BreadcrumbList` JSON-LD on a brochure page; no `/api/brochure-files/` or `storage/` path anywhere in public HTML.
- [ ] `"use client"` only in `BrochureForm`. No hex in TSX. `pnpm lint`, `pnpm lint:css`, `pnpm build`, `pnpm test:int` pass.
