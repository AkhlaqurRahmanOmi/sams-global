# 13-statistics — Statistics library, placement slots, and the "Trusted by institutions" sections

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 5 — verified (signed off 2026-12-12) | #24 Build the statistics collection; #25 Build placement slots and stat placements; #26 Render statistic sets with shared notes and spoken forms; #22 Build the organisations collection and homepage logo strip (the strip half) | FR-ST-1, FR-ST-2, FR-ST-3, FR-ST-4, FR-ST-5, FR-ST-6, FR-ST-7, FR-ST-8, FR-ST-9, FR-EV-5, FR-AC-2 (homepage/pages areas), Q-8, Q-9; constitution §2–4, §6 | Q-8: the three placeholder figures (480, 125, 85) are seeded as illustrative, so they never render until real figures replace them. Q-9: logos show only once rights are confirmed (name tiles until then) | 05-homepage, 06-product-pages, 07-audience-pages, 09-about-legal (Organisations), 12-access (guards: statistics and slots sit in the `homepage` / `pages` areas) |

## Goal
Approved figures live in one **Statistics** library with their own draft and publish. Each place on the site that shows figures is a seeded **placement slot** with a limit; editors put published figures into slots. The sections earlier specs left out now render: **Trusted by institutions** on the homepage and For institutions (logo strip + figures), the **CRM card figures** on the homepage, **"{product} in numbers"** on product pages, and the **About** figures strip. An illustrative figure never renders and cannot be published.

## Scope
- **In — CMS:**
  - **Statistics** collection (#24): product, value, format, label, reporting note, illustrative, archived; drafts.
  - **Placement slots** collection (#25): ten seeded slots, each with a key, label, group, product (optional), limit and an ordered list of statistics; drafts, so a placement change is previewed and published like content.
  - **Organisations** (from 09) gain `inLogoStrip` and `stripOrder` for the shared logo strip.
  - One migration adding all of it and seeding the six statistics from `site-data.js`, the ten slots with the prototype's placements, and the strip (the eight universities in `logos` order). A human applies it.
- **In — rendering:**
  1. **Homepage — Trusted by institutions** (new section between "See SAMS in action" and the products section, as drawn): orange rule, heading, logo strip, figures from slots `homePay` (2), `homeManage` (2), `homePlanner` (2), each with its product name.
  2. **Homepage — CRM card**: figures from `homeCrm` (3) inside the existing agency card; one figure as a single line, several as tiles.
  3. **For institutions — Trusted by institutions**: heading (existing content field if present, else "Trusted by institutions"), logo strip, figures from `institutions` (3).
  4. **Product pages — "{name} in numbers"**: slot `product<Name>` (4) as a panel inside the How it works section, as drawn.
  5. **About — figures strip** in Our partners: slot `about` (4); one figure as the full-width strip, several as tiles.
  - Each block is omitted when it has no figure to show (and the Trusted sections keep the logo strip even with no figures).
- **Out:**
  - "What our Partners Say →" pills in the Trusted sections (the page lands in a later spec; no dead link).
  - The homepage featured slot inside Trusted by institutions (upcoming event / brochure / article card) and promo cards.
  - Count-up animation of figures (would need a client component; static numbers ship).
  - Sample figures inside the homepage product previews (FR-ST-9, #27): separate and never mixed with this library.

## Requirements
| ID | Criterion |
| --- | --- |
| Notion #24 | Build the statistics collection. FR-ST-1, FR-ST-2, FR-ST-5, FR-ST-6, Q-8. |
| Notion #25 | Build placement slots and stat placements. "Slots are seeded rows, not hardcoded keys." FR-ST-3, FR-ST-4. |
| Notion #26 | Render statistic sets with shared notes and spoken forms. FR-ST-7, FR-ST-8. |
| Notion #22 | Organisations and homepage logo strip. "logo_rights_confirmed gates publishing." Q-9. **13 takes the strip.** |
| FR-ST-1 | Approved figures live in one place and pages reference them by id, so a change propagates everywhere at once. |
| FR-ST-2 | Each figure has its own draft, preview and publish. |
| FR-ST-3 | Placing a figure in one section never places it anywhere else. |
| FR-ST-4 | Slot limits are enforced: two figures per product in the homepage institutions block, three in the CRM card, four per product page, three on For institutions, four on About. |
| FR-ST-5 | A figure marked illustrative never renders in production and cannot be published. |
| FR-ST-6 | Formats render as: `number` with thousands separators, `gbp-millions` as £102.8m, `gbp` as £1,250, `percent` as 89%. |
| FR-ST-7 | A set with one product and one shared note shows the note once and names the product in the heading. A mixed set carries each figure's product and note individually. |
| FR-ST-8 | Every figure exposes a spoken form for assistive technology. |
| FR-ST-9 | Sample figures inside the homepage product previews are a separate concern and must never be confused with approved statistics. |
| FR-EV-5 | Public pages read only published versions. |
| Q-8 | Placeholder figures 480 / 125 / 85: real figures coming? **Open.** Seeded illustrative; never shown. |

## Design sources
- `SAMS-canvas-build-1796807497-796e/project/Main.dc.html`: Trusted by institutions lines 158–185 (rule, heading, logo row, counters), CRM card counters lines 224–244, logic lines 322–400 (slot groups and limits).
- `…/project/Institutions.dc.html`: Trusted section lines 94–110, logic 237–238.
- `…/project/ProductPage.dc.html`: "in numbers" block lines 90–104, logic 255–263.
- `…/project/About.dc.html`: figures strip lines 126–140.
- `…/project/Admin-Statistics.dc.html` (44 KB, grep only): library list, editor fields (product, format, value, "Shows as", label, reporting note, illustrative, "Used on"), placement editor (section limits, "This section is full").
- `…/project/site-data.js` (grep only): `statistics` and `statPlacements` (lines 127–146), `S.formatStat`, `S.spokenStat`, `S.statSet` (lines 457–490), `logos` (148–157).

## Decisions
| Decision | Why |
| --- | --- |
| **Statistics** fields: `product`\* (→ products), `value`\* (number, integer, in the base unit: pounds for `gbp`/`gbp-millions`, the count for `number`, whole percent), `format`\* (`number`, `gbp-millions`, `gbp`, `percent`), `label`\*, `note` (reporting note), `illustrative` (checkbox), `archived`. Drafts on. Admin shows a read-only "Shows as" preview and "Used on" (slots that hold it). Title = "{display} {label}". | FR-ST-1/2/6; as drawn. |
| `format` is a `select` (Postgres enum, as in 10). | Four fixed render rules in code; a new format needs code anyway. |
| **Illustrative:** a `beforeChange` hook refuses `_status: published` when `illustrative` is on ("Illustrative figures can't be published."); every public query also filters `illustrative = false`. | FR-ST-5 twice over. |
| **Archiving** a statistic removes it from every slot (an `afterChange` hook writes new slot versions without it, keeping each slot's status) and hides it from the slot picker. | As drawn ("Archive and remove from these places"). |
| **Placement slots** fields: `key`\* (unique, read-only), `label`, `group` (`homepage`, `institutions`, `product`, `about`), `product` (→ products, optional), `maxItems`\* (read-only for editors), `statistics` (→ statistics, `hasMany`, ordered). Drafts on. Slots are created only by the migration (create/delete: `settings.manage`); editors only edit `statistics`. | Notion #25: seeded rows. |
| Slot validation (server): count ≤ `maxItems` ("This section is full. Remove a figure to add another."); each statistic published, not archived, not illustrative; when the slot has a `product`, each statistic belongs to it. Picker uses the same rules as `filterOptions`. | FR-ST-4, FR-ST-5. |
| **Seeded slots** (key · label · group · product · max): `homePay` · Homepage, SAMS Pay · homepage · pay · 2; `homeManage` · manage · 2; `homePlanner` · planner · 2; `homeCrm` · Homepage, CRM card · homepage · crm · 3; `productPay`, `productManage`, `productPlanner`, `productCrm` · product · 4; `institutions` · For institutions · institutions · — · 3; `about` · About us · about · — · 4. Seeded contents from `statPlacements` (illustrative ones dropped). | Matches the prototype; the only published data today is Pay. |
| Access (with 12): statistics and the four `home*` slots in the `homepage` area; `product*`, `institutions` and `about` slots in the `pages` area (constraint on `group`). | Artboard area help: "Homepage: … statistics". |
| **Logo strip**: Organisations get `inLogoStrip` (checkbox) and `stripOrder` (number). One shared strip for the homepage and For institutions: published organisations with `inLogoStrip`, by `stripOrder`; logo only when `logoRightsConfirmed` (09's rule), else a name tile (dashed, as drawn). | Data Model ORGANISATION_ROLES `customer_strip`, without a new table. |
| **Rendering logic** in `src/lib/statistics/` (pure, unit-tested): `formatStat` and `spokenStat` ported exactly (en-GB separators; `gbp-millions` one decimal; spoken "£102.8 million"); `statSet(items)` → `{ heading, oneProduct, sharedNote, items[{display, label, full, product, note, showProduct}] }` per FR-ST-7; `full` = spoken value + lower-cased label. The visible number is `aria-hidden`, the full sentence is visually hidden text (FR-ST-8). | One implementation for all five places. |
| Data: `getSlots(keys)` cached (tag `statistics`, versioned key), published slots with published statistics at depth 1; revalidated by statistics, slots and organisations hooks. Each page reads only its own slots. | FR-ST-1: one change propagates. |
| **Components**: atom `StatFigure` (number + label + note, `aria-hidden` number, hidden full text); molecule `LogoStrip` (reuses 09's `LogoTile`); organisms `StatGroup` (counters row with product names), `StatTiles` (tiles, 1–4 columns), `StatStrip` (About single figure), `TrustedBy` (rule, heading, strip, groups). Product pages and the CRM card use `StatTiles`. | Reuse across pages; server components only. |

## Phone layout (derived, mobile-first; the plan gives the full table)
- Logo strip: two columns of tiles, three from `--bp-sm`, one row from `--bp-lg` (as drawn, no horizontal scroll).
- Figure counters and tiles: one column, two from `--bp-md`, as drawn from `--bp-lg`.
- About strip: number above the text; side by side from `--bp-md`.

## Client boundaries
None.

## Verify
- [ ] One migration adds `statistics` (+ versions), `placement_slots` (+ versions, rels) and the two Organisations columns; seeds six statistics (three Pay published; Manage, Planner, CRM illustrative drafts), ten slots and the strip. Changes no existing column. Not applied by an agent.
- [ ] Unit tests: every format (53,458 · £102.8m · £1,250 · 89%), spoken forms, `statSet` one-product/shared-note vs mixed, illustrative filtered.
- [ ] Publishing an illustrative statistic is refused. A slot refuses a fifth figure on a product page, a figure from another product, and an unpublished figure.
- [ ] Homepage shows Trusted by institutions with 8 name tiles (no confirmed logos yet) and SAMS Pay "53,458 Commission claims recorded" with its note once; Manage and Planner show nothing (only illustrative figures). CRM card shows no figures.
- [ ] For institutions shows Trusted by institutions with the strip and Pay's three figures, note once, heading naming Pay; `/products/sams-pay/` shows "SAMS Pay in numbers"; other product pages show no block; About shows the single-figure strip.
- [ ] Editing a statistic's value as a draft changes nothing; publishing it updates every page that shows it. A placement change as a draft changes nothing until the slot is published. Archiving a figure removes it from all slots.
- [ ] Screen reader text reads e.g. "53,458 commission claims recorded"; the big number is hidden from it.
- [ ] Confirming a logo's rights with a logo uploaded shows it in both strips after publish.
- [ ] At 375px no horizontal scroll on the homepage, For institutions, a product page and About; at 1440px the sections match the artboards.
- [ ] No `"use client"` added. No hex in TSX. `pnpm lint`, `pnpm lint:css`, `pnpm build`, `pnpm test:int` pass.
