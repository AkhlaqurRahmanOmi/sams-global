# 06-product-pages — Four product pages from one template

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 5 — verified (signed off 2026-12-10) | #12 Build the four product pages from one template | FR-EV-5, FR-FM-2, FR-PB-3, FR-PB-12, FR-SE-1, FR-SE-3 (BreadcrumbList), FR-ST-4 and FR-ST-5 (deferred), Q-8, Q-14, Q-18; constitution §2–4, §6 | Product photos missing (text-only hero until uploaded) | 03-site-shell (Products, accents), 04-hero |

## Goal
`/products/sams-pay/`, `/products/sams-manage/`, `/products/sams-planner/` and `/products/sams-crm/` render from one `ProductPage` template, coloured by each product's accent. The hero and all body text come from the CMS.

## Scope
- **In — CMS:**
  - Products gain a **Page** tab: `how`, `example`, `detail`, `start` (shape under Decisions), plus the `card` and `preview` groups that 05 also reads.
  - A migration adding the columns and seeding all four products' copy from `ProductPage.dc.html` (`pages()`, lines ~180–240). It also sets each product's `site_pages` hero primary button to "Book a demo" → `/contact/?type=demo&product=<slug>` when that button is empty. A human applies it.
- **In — route and template:**
  - `src/app/(site)/products/[slug]/page.tsx`: finds the **published** product by slug, otherwise `notFound()`.
  - Template `ProductPage` with sections, in artboard order:
    1. **Hero** (04 `Hero`, from the `site_pages` record whose key is the product key), with a breadcrumb ("For institutions" or "For agencies" / product name) and the product name as eyebrow.
    2. **How it works**: heading, then either numbered `steps` (Pay, Manage, Planner) or the `flow` of named stages (CRM), plus the example panel with a demo button when `example` is filled (seeded for CRM only; the artboard fills that column with statistics and the animated preview for the other three, both out of scope).
    3. **Detail**: heading, intro and a list of points (title + text).
    4. **Getting started**: heading and three numbered steps.
    5. **Demo CTA**: "See {name} with your own process", demo button.
  - Accent: the page root sets `--accent-main/text/tint/line/on` from the product record; components read only those properties.
- **In — SEO:** `generateMetadata` (title "{name} — SAMS Global", description from the hero intro, canonical, Open Graph) and `BreadcrumbList` JSON-LD.
- **Out:**
  - "{name} in numbers" statistics (statistics task; FR-ST-4 four per page; Q-8).
  - Brochure buttons ("Download the brochure"): brochures are Phase 4 (#45, #49).
  - The animated preview (`HeroPreview`), Phase 2 (Q-25).
  - A pre-release state for SAMS Manage 2.0 (Q-14, unanswered).

## Requirements
| ID | Criterion |
| --- | --- |
| Notion #12 | "ProductPage template plus per-product accent custom properties." |
| Q-18 | "The four product pages have no admin surface beyond the hero and the in-numbers block. Is their body content hardcoded?" **Answered 2026-12-10 (Omi): body content is CMS-editable on the Products record.** |
| FR-EV-5 | Public pages read only published versions. A draft never appears, new or edited. |
| FR-FM-2 | A product-specific call to action carries `?product=<slug>` and pre-selects that product. |
| FR-PB-3 | Backgrounds are warm white, pale blue-grey and deep teal only. |
| FR-PB-12 | Only `https`, `mailto`, `tel`, in-page anchors and internal routes are accepted as hrefs. |
| FR-SE-1 | Every route sets title, description, canonical and Open Graph metadata. |
| FR-SE-3 | `BreadcrumbList` on nested routes. |
| FR-ST-4 / FR-ST-5 | Four figures per product page; illustrative figures never render. **Deferred**: no figure renders in 06. |

## Design sources
- `SAMS-canvas-build-1796807497-796e/project/ProductPage.dc.html` (25 KB):
  - Markup lines 24–160: hero with breadcrumb (`.hero-in.tall`), how-it-works (`steps` or `.flow`), example panel, detail list, getting-started steps, CTA band.
  - Copy in `pages()` (lines ~180–240); `pp-nums` CSS shows the numbers grid (out of scope).
- `SamsPay.dc.html`, `SamsManage.dc.html`, `SamsPlanner.dc.html`, `SamsCrm.dc.html`: 1 KB wrappers setting `product` and the header's active item.
- `site-data.js` lines 41–54: product names, slugs, audiences and accents (already seeded in 03).

## Decisions
| Decision | Why |
| --- | --- |
| Body content is CMS fields on **Products** (Q-18 answered). Shape: `how{heading, style: steps|flow, steps[]{text}, flow[]{name, text}}`, `example{heading, text}`, `detail{heading, intro, points[]{title, text}}`, `start{heading, steps[]{title, text}}` (min 1, max 3 start steps), `card{line, body}`, `preview{heading, text, example}`. | One record per product holds everything product-specific; the homepage (05) reuses `card` and `preview`. Real columns, matching the Data Model's normalised rule. |
| The hero stays on `site_pages` (keys `pay`, `manage`, `planner`, `crm`), not on Products. | 04 already seeded those records; one hero editor for every built-in page. |
| `how.style` decides the markup: `steps` renders a numbered list, `flow` renders the named-stage row. Empty arrays hide their block. | CRM is drawn differently; this keeps one template. |
| The route is `/products/[slug]/` with `dynamicParams` on; an unpublished or unknown slug returns 404. | FR-EV-5. A fifth product is a new record, not new code. |
| Breadcrumb: audience `institutions` → "For institutions" `/institutions/`; `agencies` → "For agencies" `/agencies/`. | Matches the artboard; the parent pages exist in navigation already. |
| Accent colours reach CSS only as `--accent-*` custom properties set inline on the page root, the same pattern as ColourDot `--dot`. | Constitution allows content-data custom properties; no literals in CSS. |
| Demo buttons link to `/contact/?type=demo&product=<slug>` (404 until #13). | FR-FM-1, FR-FM-2. |
| Section backgrounds alternate warm white and pale blue-grey; the CTA band is deep teal. | FR-PB-3; matches the artboard. |
| All components are server components. | No interaction. |

## Phone layout (derived, mobile-first; the plan gives the full table)
- Hero: breadcrumb, eyebrow, headline, intro, buttons stacked full width.
- How: numbered steps one per row; the CRM flow becomes a vertical list with a connecting line; the example panel follows.
- Detail and getting started: one column.
- CTA: text then button, full width.

## Client boundaries
None.

## Verify
- [ ] A migration adds the Products page fields and seeds all four products' copy, and sets the four product heroes' demo button. It has not been applied by an agent.
- [x] Admin: the Products record shows a Page tab; a start step beyond three is rejected. (The Page tab has no href field; demo links are derived, so the `javascript:` check doesn't apply. Amended 2026-12-10.)
- [ ] Each of the four URLs returns 200 and renders hero, how, detail, getting started and CTA in order. `/products/nope/` returns 404. Unpublishing a product makes its page 404.
- [ ] A draft edit to a product's `detail.heading` does not show; publishing it does.
- [ ] CRM renders the flow layout; the other three render numbered steps.
- [ ] Each page's accent comes from its record (changing `accent.main` and publishing changes the page). No colour literal in the new CSS.
- [ ] Demo buttons carry `?product=<slug>`. No statistics block and no brochure button render.
- [ ] At 375px: no horizontal scroll; CRM flow stacks vertically. At 1440px the page matches the artboard.
- [ ] View source shows title, description, canonical, Open Graph and one `BreadcrumbList` JSON-LD block.
- [ ] `pnpm lint`, `pnpm lint:css` and `pnpm build` pass. No `"use client"` in the new files.
