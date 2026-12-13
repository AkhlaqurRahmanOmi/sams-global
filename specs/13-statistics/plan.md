# 13-statistics — plan

Gate 5 (verified, signed off 2026-12-12). Implements `spec.md`. Starts after 12 is at Gate 5 (the new collections use 12's guards). Touches pages closed in 05, 06, 07 and 09 only to add the blocks named in the spec.

## Phone layout (mobile-first, decided before any CSS)

| Part | base (phone) | `--bp-sm` 480 | `--bp-md` 768 | `--bp-lg` 1024 / `--bp-xl` 1440 |
| --- | --- | --- | --- | --- |
| Trusted section (home, institutions) | `--section-white-*`, padding `--section-pad-y-sm`. Orange rule (`--space-12` × `--border-width-accent`, `--accent-orange`), h2. Logo strip below, then figures. | — | — | Padding as drawn (88/64). |
| Logo strip | `ul` grid, 2 columns, gap `--space-3`; tile = 09 `LogoTile` (255∶100) or dashed name tile (`--control-border` dashed, `--fs-small`, muted). | 3 columns. | 4 columns. | One row: `flex 1 1 100px`, gap `--space-4`, no wrap, tiles max 255px. |
| Figure group (homepage institutions) | One column of counters: top `--border-hairline`, padding-top `--space-4`; product name (`--fs-caption` 600 `--brand-strong`), number (`--fs-stat` 700 `--brand`, tabular), label (500), note (`--fs-caption` muted). | — | Two columns. | `flex 1 1 280px`, max 390px, gap `--space-8`. |
| Figure tiles (CRM card, institutions, product pages) | Grid 1 column; tile white (or `--surface-raised` inside the CRM card), `--border-hairline`, `--radius-lg`, padding `--space-5`. Shared note once below. | — | 2 columns. | `repeat(n, 1fr)` with n = min(count, 4); product page 2 columns when ≥ 3 (as drawn). |
| Product "in numbers" panel | White panel inside How it works, `--radius-xl`, padding `--space-6`: eyebrow-style h3 ("SAMS Pay in numbers"), tiles, note. | — | — | As drawn. |
| About strip (single) | `--section-teal`-like deep panel (`--surface-inverse`), `--radius-2xl`, padding `--space-7`; number (`--fs-stat`) above label "{label} in {product}" and note (`--text-muted-on-inverse`). | — | Number beside text. | As drawn. |
| About tiles (several) | Deep tiles, 1 column. | — | 2 columns. | `repeat(n, 1fr)`, n ≤ 4. |

Tokens: reuse existing; add `--logo-tile-max-w` only if 09 has not added an equivalent.

## Approach
1. **Logic** (`nextjs-expert`) `src/lib/statistics/` (pure, unit-tested): `format.ts` (`formatStat`, `spokenStat`), `set.ts` (`statSet`), `slots.ts` (`SLOT_KEYS`, `validateSlot(slot, stats)` returning messages).
2. **Collections** (`payload-expert`):
   - `Statistics.ts` (slug `statistics`): fields per spec; `display` and `usedOn` as `ui` fields (admin components read `formatStat` and a slots query); hooks: illustrative publish refusal, archive → remove from slots (`req` passed, `context.skipStatHook` to avoid loops), revalidate tag `statistics`; access from 12 (`homepage` area).
   - `PlacementSlots.ts` (slug `placement-slots`): fields per spec; `key`, `group`, `product`, `maxItems` read-only in admin (field access `settings.manage`); `statistics` relationship `hasMany` with `filterOptions` (published, not archived, not illustrative, product match) and `validate` via `validateSlot`; drafts; access from 12 (`homepage` for `group = homepage`, `pages` otherwise; create/delete `settings.manage`); revalidate tag `statistics`.
   - `Organisations.ts`: add `inLogoStrip`, `stripOrder` (its existing `organisations` tag also clears the strip cache).
   - Register; `pnpm generate:types`, `pnpm generate:importmap`.
3. **Migration** `pnpm payload migrate:create statistics`: review SQL; seed:
   - statistics: `pay-claims` 53458 number, `pay-events` 52 number, `pay-value` 102800000 gbp-millions (published, shared note "Figures cover seven universities as at November 2026 and exclude the September 2026 intake."); `manage-records` 480, `planner-trips` 125, `crm-agencies` 85 (illustrative, draft);
   - slots per spec with contents `homePay` [pay-claims], `productPay` [pay-claims], `institutions` [pay-claims, pay-events, pay-value], `about` [pay-claims], others empty; all published;
   - organisations: `inLogoStrip` true, `stripOrder` 10…80 for Keele, Essex, Lancashire, Leeds, Sheffield, Southampton, Westminster, UWE Bristol.
   - `down()` drops only what `up()` added. **Not applied by an agent.**
4. **Data** `src/lib/statistics-data.ts`: `getSlotSets(keys)` → `Record<key, StatSetView>` (cached, key `['stat-slots','v1']`, tags `statistics`); `getLogoStrip()` (cached, tag `organisations`, published, `inLogoStrip`, by `stripOrder`, logo rule from 09's `toPublicOrganisation`).
5. **Components** (`theme-css-expert` CSS): atom `StatFigure`; molecule `LogoStrip`; organisms `StatGroup`, `StatTiles`, `StatStrip`, `TrustedBy`.
6. **Pages**:
   - `src/app/(site)/page.tsx`: `TrustedBy` (strip + `homePay`/`homeManage`/`homePlanner`) between "See SAMS in action" and products; CRM card gets `StatTiles` from `homeCrm` (prop on 05's `ProductsOverview`, which draws the agency card).
   - `src/app/(site)/institutions/page.tsx`: `TrustedBy` (strip + `institutions`) in its artboard position (07 omitted it).
   - `src/app/(site)/products/[slug]/page.tsx`: `StatTiles` panel from `product<Name>` inside How it works (prop on 06's `ProductHow`).
   - `src/app/(site)/about/page.tsx`: `StatStrip`/`StatTiles` from `about` in Our partners, before the quotes.
7. **Tests** `tests/int/statistics.int.spec.ts`: formats, spoken forms, `statSet` cases, `validateSlot` (limit, product mismatch, illustrative, unpublished).

## Files
| Path | Change |
| --- | --- |
| `src/lib/statistics/{format,set,slots}.ts`, `src/lib/statistics-data.ts` | New |
| `src/payload/collections/{Statistics,PlacementSlots}.ts`, `Organisations.ts`, `src/payload.config.ts` | New / two fields / registered |
| `src/payload/views/{StatDisplay,StatUsedOn}/` | Admin UI fields |
| `migrations/<ts>_statistics.{ts,json}`, `migrations/index.ts` | Generated + seed |
| `src/components/atoms/StatFigure/`, `molecules/LogoStrip/`, `organisms/{StatGroup,StatTiles,StatStrip,TrustedBy}/` | New |
| `src/components/organisms/{ProductsOverview,ProductHow}/` | New optional stats prop |
| `src/app/(site)/{page.tsx,institutions/page.tsx,products/[slug]/page.tsx,about/page.tsx}` | Render the blocks |
| `tests/int/statistics.int.spec.ts` | New |
| `src/payload-types.ts`, `importMap.js` | Regenerated |

## Schema
New `statistics`, `_statistics_v`, `placement_slots`, `_placement_slots_v` (+ rels to statistics and products); `organisations.in_logo_strip`, `strip_order` (+ `_v`). **Data Model change at gate 5:** section 5 Metrics — STATISTICS as built (`archived` added), PLACEMENT_SLOTS with `group`, STAT_PLACEMENTS realised as the ordered `placement_slots_rels`; section 4 — ORGANISATION_ROLES realised as `in_logo_strip` + `strip_order`.

## Subagents
- `payload-expert`: steps 2–3.
- `nextjs-expert`: steps 1, 4, 6–7.
- `theme-css-expert`: step 5 CSS.
- `spec-reviewer`: before gate 5.

## Risks
- Archive hook rewrites published slots automatically; this is a published change made by a hook, so it writes an audit row through 12's hook (detail "removed archived statistic …").
- The homepage gains a section between existing ones; 05's layout and its Verify evidence are affected. Re-check 05's 375/1440 screenshots for the homepage only and record it.
- `filterOptions` on a `hasMany` relationship cannot see the slot's `product` before save in some admin flows; the server `validate` is the real check.
- Q-8 unanswered: Manage, Planner and CRM show no figures. Expected; say so at gate 5.
