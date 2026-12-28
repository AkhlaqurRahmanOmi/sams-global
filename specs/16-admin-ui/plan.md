# 16-admin-ui — plan

Gate 4 (approved by the human 2026-12-13; implementing). Payload 3.95 (`--theme-*`, `--theme-elevation-*`, `--font-body`, `--style-radius-*` variables; Payload CSS sits in `@layer payload-default`, so unlayered overrides win).

## Phone layout (mobile-first, decided before any CSS)
| Part | 375px | ≥ 768px | ≥ 1024px |
| --- | --- | --- | --- |
| Header bar | Teal, orange underline, compact padding | same | same |
| Sidebar | Payload mobile menu (button), full height | same | Fixed column, groups with small uppercase heads |
| Overview shortcuts | 1 column cards | 2 columns | 4 columns |
| Needs attention | List rows: label, count pill, link | same | same, max width |
| Recent changes | Stacked rows (item / who · when / status) | table | table |
| Help | Search, tries, guide list, open guide below | same | Two columns: list 1fr, guide 2fr |

## Approach
1. **Tokens (theme.css).** Add an `/* Admin */` block: `--admin-*` semantic tokens (bg, surface, surface-raised, text, text-muted, line, input-line, header-bg, header-fg, header-rule, focus, link, nav-active-bg, nav-active-rule) built from existing brand tokens, plus a `[data-theme='dark']` block redefining the same `--admin-*` names (dark deep-teal surfaces, pale text, warm orange kept for accents, brand blue lightened for links and focus). Status tones reuse the site's ok/review/pending tokens with dark variants. Contrast checked for both.
2. **Admin stylesheet.** `src/app/(payload)/custom.scss` stays the entry (Payload-generated layout imports it). It imports `../../styles/theme.css` and a new `src/styles/admin.css`. `admin.css` maps Payload variables to `--admin-*` (`--theme-bg`, `--theme-text`, `--theme-input-bg`, `--theme-border-color`, the `--theme-elevation-0…1000` ramp, `--theme-success/error/warning-*`, `--font-body`, `--style-radius-s/m/l`) and restyles buttons (pill), inputs, tables, pills, the header bar. Stylelint covers `admin.css` (it is under `src/**/*.css`); Payload's own class names don't match our BEM pattern, so `admin.css` gets a scoped Stylelint override for `selector-class-pattern` and specificity only.
3. **Font.** A server `AdminFontProvider` (`admin.components.providers`) wraps the admin in a `div` with `poppins.variable` from `src/styles/fonts.ts`; `admin.css` sets `--font-body: var(--font-sans)`.
4. **Graphics and meta.** `admin.components.graphics.Logo` / `Icon` (server components, SVG from `public/`), `admin.meta.titleSuffix: ' — SAMS Global admin'`, favicon.
5. **Sidebar.** `admin.components.Nav` → `src/payload/admin/Nav/Nav.tsx` (server). Reads `user` + `permissions` from props, builds items from a pure `src/lib/admin/nav.ts` (groups, labels, hrefs, `canRead` filter from Payload `permissions.collections[slug].read` / `globals`), marks current via the request path. Wraps Payload's exported nav shell (`NavWrapper`/`NavHamburger` from `@payloadcms/next` or `@payloadcms/ui` public exports) so the mobile toggle keeps working with no client code of ours. Foot: signed-in line, View website ↗, Payload `Logout`.
6. **Overview.** `admin.components.views.dashboard.Component` → `src/payload/admin/Overview/Overview.tsx` (server, `DefaultTemplate`). Data from `src/lib/admin/overview.ts`: shortcuts filtered by `can()`; attention counts via `payload.count` with `overrideAccess: false` and `user` (drafts: `_status: { equals: 'draft' }` on draft collections; Product previews: latest version is a draft newer than published; enquiries/registrations/requests `createdAt > now − 7 d`; events `startDate` within 14 d, not archived; statistics `illustrative: true` and published). Recent changes: `audit-log` find, limit 8, only if `can(user, 'audit.view')`.
7. **Help.** Custom root view `admin.components.views.help = { path: '/help', Component }` (server, `DefaultTemplate`). Content in `src/lib/admin/help/guides.ts` (typed `{ id, area, title, summary, start, steps[], check, screen: { label, href } }`), search in `src/lib/admin/help/search.ts` (case-insensitive, all words, title weighted). `?q=` and `?guide=` drive it; no client code. Guide list (initial): Edit page copy, Upload and crop a hero image, Create a preview card, Update product previews, Manage website statistics, Replace a brochure PDF, Set up an event, Manage testimonials, Our partners and logos, Draft or published, Why can't I publish?, Brochure downloads not working, Event registration problems, Export enquiries (CSV), Users and roles (admins). Left out: Create a new page (page builder), Registration emails (Q-12), browser-only uploads (prototype).
8. **Screen tips.** `src/payload/admin/ScreenTip/ScreenTip.tsx` (server) used as each collection's/global's `admin.components.Description` with `clientProps`/`serverProps` `{ text, guide }`, text kept in `src/lib/admin/tips.ts`.
9. **Wording, columns, sort.** Per the table below; labels/descriptions in the existing field files. No schema change: `admin.*` options only, so **no migration**.
10. **Import map.** `pnpm generate:importmap` after adding components.
11. **Upgrade guard: variable test.** `tests/int/admin-theme-vars.int.spec.ts` reads `src/styles/admin.css`, collects every Payload variable it sets or reads (`--theme-*`, `--font-body`, `--style-radius-*`, `--base`), and checks each appears in `node_modules/@payloadcms/ui/dist/styles.css`. Failure message names the missing variables and says "Payload renamed its admin variables: remap them in src/styles/admin.css".
12. **Upgrade guard: reference screenshots.** `tests/admin-visual/admin-visual.e2e.spec.ts` (Playwright, `toHaveScreenshot`, `maxDiffPixelRatio: 0.01`, animations disabled) signs in with the seed test account from the project's seed or example config, then captures login, Overview, Events list, Preview cards edit (plus its Publish modal and the Delete modal) and Help in light and dark at 1440px. References committed under `tests/admin-visual/__screenshots__/`. Script `pnpm test:admin-visual`; `--update-snapshots` only on purpose after a reviewed change. Dynamic parts (dates, counts, recent changes) are masked. Runs locally against `pnpm dev`; not in the default `test:e2e` run.
13. **Upgrade checklist.** A short `## Upgrading Payload` section at the top of `admin.css` (comment): bump versions, run the variable test, remap, run the visual script, review differences, update references.
14. **Motion setup.** `pnpm add motion` (exact version pinned, like Payload). `AdminMotionProvider` (client) registered in `admin.components.providers` next to `AdminFontProvider`: `MotionConfig reducedMotion="user"` + transition defaults read once from `--admin-motion-duration`, `--admin-motion-duration-fast`, `--admin-motion-ease`, `--admin-motion-distance` (`getComputedStyle`), with safe fallbacks only in that file. Public site never imports `src/payload/admin/**` (ESLint boundary rule added).
15. **Confirm modal.** `src/payload/admin/ConfirmDialog/ConfirmDialog.tsx` (client): portal to `body`, backdrop + panel `motion.div`s inside `AnimatePresence`, `role="alertdialog"`, `aria-labelledby/-describedby`, initial focus Cancel, focus trap, Esc/backdrop cancel, focus return, `inert` on the admin root while open; props `title`, `text`, `confirmLabel`, `tone` (`primary` | `danger`), `onConfirm` (may be async: buttons disabled + "Publishing…" while it runs).
16. **Publish / Unpublish.** `ConfirmPublishButton` reads `useDocumentInfo()` (title, `hasPublishPermission`, collection/global label) and `useForm()`; on confirm calls `submit({ overrides: { _status: 'published' } })` exactly as Payload's own button does (checked against `@payloadcms/ui` 3.95 `PublishButton` source when building); hidden when Payload would hide its own. `ConfirmUnpublishButton` does the same for unpublish (Payload's unpublish request). Registered via `admin.components.edit.PublishButton` / `UnpublishButton` on every draft collection and Product previews (a helper adds them, so no collection is missed; a test asserts it).
17. **Delete.** Payload's own `ConfirmationModal` keeps working. `admin.css` restyles it (`.confirmation-modal`, `.delete-document`, `.delete-many` listed in the class list) with keyframe animations using the same `--admin-motion-*` tokens (CSS only; `prefers-reduced-motion` turns them off). Wording via `i18n: { translations: { en: { general: { aboutToDelete, aboutToDeleteCount, … } } } }` in `payload.config.ts`.
18. **Other motion.** `NavGroup` (height/opacity), Overview card hover/press (`whileHover`/`whileTap` on links rendered by a tiny client wrapper, or CSS transitions where no state is needed: prefer CSS), `HelpGuideSwitch` (cross-fade keyed by guide id), Payload toasts restyled with CSS transitions. Rule: CSS transitions when no exit animation or state is involved; Motion only for exit animations and height changes.

## List screens
| Collection | Columns | Default sort | Search fields | Empty text |
| --- | --- | --- | --- | --- |
| Site pages | name, route, _status, updatedAt | name | name, route | — (seeded) |
| Products | name, audience, navOrder, _status | navOrder | name | — |
| Our partners | name, kind, logoRightsConfirmed, _status | name | name | "No partners yet. Add one to show it on About and in logo strips." |
| Testimonials | organisation, product, reviewState, _status, updatedAt | −updatedAt | quote, personName | "No testimonials yet." |
| Events | title, type, startDate, archived, _status | −startDate | title | "No events yet. Create one for a webinar, a fair or your own event." |
| Brochures | title, product, featured, _status | title | title | — |
| Brochure files | filename, filesize, updatedAt | −updatedAt | filename | — |
| Preview cards | name, showOnHome, sortOrder, _status | sortOrder | name, title | "No preview cards yet. A card shows a photo, text and one button above the footer." |
| Website statistics | title, product, illustrative, archived, _status | product | title | — |
| Statistic placements | label, group, maxItems, _status | group | label | — |
| Form submissions | createdAt, type, name, organisation | −createdAt | name, email, organisation | "No enquiries yet." |
| Event registrations | createdAt, event, name, organisation | −createdAt | name, email, organisation | "No registrations yet." |
| Brochure requests | createdAt, brochure, name, organisation | −createdAt | name, email, organisation | "No brochure requests yet." |
| Media | filename, alt, updatedAt | −updatedAt | filename, alt | — |
| Users | name, email, role, accountStatus | name | name, email | — |
| Audit log | createdAt, userEmail, action, entityLabel | −createdAt | entityLabel, userEmail | — |

(Field names are checked against each collection when built; where a field differs, the nearest existing field is used and noted.)

## Files
- `src/styles/theme.css` (admin tokens, light + dark), `src/styles/admin.css` (new), `src/app/(payload)/custom.scss` (imports), `.stylelintrc.json` (scoped override for `src/styles/admin.css`)
- `src/payload/admin/{AdminFontProvider,AdminMotionProvider,Logo,Icon,Nav,NavGroup,Overview,Help,HelpGuideSwitch,ScreenTip,ConfirmDialog,ConfirmPublishButton,ConfirmUnpublishButton}/*.tsx` (+ CSS, BEM `c-admin-*`)
- `package.json` (`motion`, pinned), `eslint.config.mjs` (site must not import `src/payload/admin/**`)
- `src/lib/admin/{nav,overview,tips}.ts`, `src/lib/admin/help/{guides,search}.ts`
- `src/payload.config.ts` (`admin.components`, `admin.meta`), collections/globals (`admin.description`/`components.Description`, `defaultColumns`, `defaultSort`, `listSearchableFields`, labels)
- `tests/int/admin-ui.int.spec.ts`, `tests/int/admin-theme-vars.int.spec.ts`
- `tests/admin-visual/admin-visual.e2e.spec.ts` + committed screenshots; `package.json` script `test:admin-visual`
- `public/admin/{logo,icon}.svg` if no suitable asset exists

## Schema
None. Only `admin` options and components; no migration.

## Subagents
- `payload-expert`: Nav, dashboard view, Help root view, Description slots, import map.
- `theme-css-expert`: admin tokens (light/dark), `admin.css`, contrast.
- `spec-reviewer`: before Gate 5.

## Risks
- Payload's CSS variable names change in v4 (`--color-*`). Mitigation: versions pinned exactly (already 3.95.0); design in `--admin-*` tokens, adapter in `admin.css` only; the variable test names any renamed variable; reference screenshots show what changed; checklist in `admin.css`.
- Custom Publish button relies on Payload's public form hooks (`useForm().submit` with `_status`). If 3.95's own button does more (e.g. scheduled publish, locale options), we mirror it or fall back to wrapping Payload's exported `PublishButton` and intercepting its click; checked when building and recorded.
- Two modal implementations (ours for publish, Payload's for delete) could drift in look. Mitigation: both styled from the same tokens; the reference screenshots include both modals.
- Motion adds client JS to the admin only (~30–40 KB gzip for `motion/react`); measured and recorded. The public site is unaffected (ESLint boundary + build check).
- Reference screenshots differ slightly between machines (fonts, GPU). Mitigation: Chrome stable only, fixed viewport, masked dynamic parts, 1% tolerance; references made on the machine that runs the check.
- Payload's nav shell exports may differ in 3.95. If no public wrapper exists, the fallback is `beforeNavLinks`/`afterNavLinks` + Payload's default nav with our groups (already set in 15) and CSS — recorded as a deviation, no client code of ours.
- Dark mode doubles visual checks; both are in Verify.
- Overview counts run several queries per load; all are `count` queries with indexes on `_status`/`createdAt`; acceptable for an admin start screen.
