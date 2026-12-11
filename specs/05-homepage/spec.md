# 05-homepage — Homepage (Phase 1 slice)

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 5 — verified (signed off 2026-12-10) | #8 Build the homepage | FR-EV-5, FR-PB-3, FR-PB-8, FR-PB-12, FR-SE-1, FR-SE-3 (Organization), FR-ST-4 and FR-ST-5 (deferred), Q-8, Q-9, Q-25; constitution §2–4, §6 | Homepage photo missing (an editor uploads it; text-only hero until then) | 03-site-shell, 04-hero, 06-product-pages (Products page fields, see Decisions) |

## Goal
`/` becomes the real homepage: the hero from 04, then every section that has a real content source today, with all body text editable in the CMS. Sections whose data arrives with later tasks stay out rather than showing placeholder data.

## Scope
- **In — CMS:**
  - A **Homepage content** tab on the `site_pages` record with `key = home`, shown only for that record (`admin.condition`). Fields under Decisions.
  - Products gain a `card` group (`line`, `body`) for the homepage product cards and a `preview` group (`heading`, `text`, `example`) for "See SAMS in action". **06 creates and seeds these groups**, so 05 is built after 06's migration is applied.
  - A migration adding the columns and seeding the homepage copy from `Main.dc.html` and `site-data.js`. A human applies it.
- **In — page sections, in artboard order:**
  1. **Hero** (04 `Hero`) plus two **door cards** ("For institutions", "For agencies") inside the hero, as drawn.
  2. **See SAMS in action**, static: one product at a time, chosen by `?preview=<key>` links styled as tabs (default `pay`). Shows the product's preview heading, text, the "In practice" example and a static illustration. No client JavaScript.
  3. **Choose the tools you need**: eyebrow, heading, intro; "For institutions" card stack (Pay, Manage, Planner from Products, in header `navOrder`); "For agencies" stack (CRM card plus the Agent Maturity Programme card).
  4. **Expander**: the "How SAMS supports compliance and works with you" bar as a native `<details>`/`<summary>`. Inside: "Built for institutions under scrutiny" (pillars), "Your digital strategy, implemented at your pace" (values), and the demo call to action.
- **In — SEO:** `generateMetadata` (title, description, canonical `/`, Open Graph) and `Organization` JSON-LD from Site settings.
- **Out (each lands with its own task; nothing is faked meanwhile):**
  - "Trusted by institutions": logo strip (#22, Q-9), institution counters (statistics, FR-ST-4, Q-8), featured slot (events #32 / brochures #45). The whole section is omitted.
  - CRM counters inside the agency card (statistics).
  - Promo cards ("Featured" section).
  - The animated product preview (`HeroPreview`, Phase 2, Q-25).
  - Illustrative statistics in any form (FR-ST-5).

## Requirements
| ID | Criterion |
| --- | --- |
| Notion #8 | "4090px tall at desktop. Product previews deferred to Phase 2; static placeholder in Phase 1." |
| FR-EV-5 | Public pages read only published versions. A draft never appears, new or edited. |
| FR-PB-3 | Backgrounds are warm white, pale blue-grey and deep teal only. |
| FR-PB-8 | Lines that are only a bracketed starter hint, such as `[Session title]`, are never published. |
| FR-PB-12 | Only `https`, `mailto`, `tel`, in-page anchors and internal routes are accepted as hrefs. |
| FR-SE-1 | Every route sets title, description, canonical and Open Graph metadata. |
| FR-SE-3 | JSON-LD: `Organization` on the homepage. |
| FR-ST-4 / FR-ST-5 | Homepage slot limits and the illustrative rule apply when statistics land. **Deferred**: no figure renders in 05. |
| Q-5 | Phone layouts are derived mobile-first by development. |
| Q-25 | The animated preview is deferred; 05 ships the static version (decided 2026-12-10). |

## Design sources
- `SAMS-canvas-build-1796807497-796e/project/Main.dc.html` (40 KB; read by section, never whole):
  - Hero lines 79–105: door cards (`.door`) with label, arrow and one-line description.
  - "See SAMS in action" lines 107–157 (`.ia-*`): intro column, demo column, "In practice" example with a per-product illustration (`vis.pay`, `vis.crm`, `vis.planner`, `vis.manage`).
  - "Choose the tools you need" lines 196–262.
  - Expander bar line 263; pillars, values and demo CTA lines 272–310.
- `…/project/site-data.js` (grep only): `previews` (lines ~112–119), `pillars`, `values`, product `card` copy.
- Desktop artboard: 1440 wide, about 4090 tall with every section. Without the omitted sections the page is shorter; that is expected.

## Decisions
| Decision | Why |
| --- | --- |
| Body text lives in the CMS now (human decision 2026-12-10). Homepage-only fields sit on the `home` `site_pages` record in a conditional tab, stored as real columns. | Editors can change homepage copy without a deploy. The Data Model's `content_overrides` (jsonb, #17) stays for the other eleven built-in pages; the homepage is the one page that gets real fields. **The Data Model page is updated at gate 5.** |
| Homepage fields: `doors[2]{label, text, href}`; `inAction{heading}`; `products{eyebrow, heading, intro, institutionsHeading, agenciesHeading}`; `programmeCard{eyebrow, title, body, institutionsHref, agenciesHref}`; `expander{intro, openLabel, closeLabel}`; `compliance{heading, intro, pillars[]{title, body}}`; `strategy{heading, intro, values[]{title, body}}`; `demo{heading, text, label, href}`. | Mirrors the artboard. Arrays let editors add or remove pillars and values. |
| Per-product copy (`card.line`, `card.body`, `preview.heading/text/example`) lives on **Products**, not on the homepage record. | The same product copy feeds the homepage and the product pages (06); one place to edit. |
| Static preview: `?preview=pay|manage|planner|crm` selects the product; links carry `#in-action` and `aria-current`. Unknown values fall back to `pay`. | No client JavaScript (Q-25 deferred). Each state is a real, shareable URL. |
| Illustrations are server components built from the prototype SVGs, recoloured with the product's `--accent-*` custom properties instead of literals. | Constitution: no colour literals outside `theme.css`. Accent colours are content (03). |
| The expander uses `<details>`/`<summary>`; closed by default as drawn. | Keeps the design's behaviour with no JavaScript, and the content stays in the HTML for search. |
| The demo CTA text is seeded **without** "[CONFIRM DEMO FORMAT]". A field validator rejects any line that is only a bracketed hint. | FR-PB-8. The open wording is tracked as a note in the seed for SAMS. |
| Demo links point to `/contact/?type=demo` even though Contact (#13) isn't built yet. | The route is fixed by FR-FM-1; it will 404 until #13 lands. |
| `Organization` JSON-LD reads name, address, email, phone and social links from Site settings (03). | FR-SE-3, single source. |
| The page and all its sections are server components. | No interaction needs client state. |

## Phone layout (derived, mobile-first; the plan gives the full table)
- Hero: text first, door cards stacked full-width below the intro.
- In action: tabs scroll horizontally on one line; text, then illustration, then example.
- Products: one column; institution cards stacked, then the agency stack.
- Expander sections: one column each; pillars and values stacked.

## Client boundaries
None.

## Verify
- [ ] A migration adds the homepage fields and seeds the copy (Products `card`/`preview` come from 06). It has not been applied by an agent.
- [ ] Admin: the Homepage content tab appears only on the `home` record. A pillar or value can be added and removed. A bracket-only line and a `javascript:` href are rejected.
- [ ] `/` renders hero (with door cards), In action, Products and the expander, in that order, from published data. A draft edit to any homepage field does not show; publishing it does.
- [ ] `/?preview=crm#in-action` shows the CRM copy and illustration; `?preview=nope` falls back to Pay. No `"use client"` in the new files.
- [ ] The expander is closed on load, opens with keyboard (Enter/Space on the summary), and its content is in the initial HTML.
- [ ] No logo strip, counters, featured slot or promo cards render.
- [ ] At 375px: no horizontal page scroll; door cards stacked; tabs scroll within their row. At 1440px the sections match the artboard.
- [ ] View source shows title, description, canonical `https://…/` and Open Graph tags, plus one `Organization` JSON-LD block.
- [ ] `pnpm lint`, `pnpm lint:css` and `pnpm build` pass. No literal outside `theme.css`.
