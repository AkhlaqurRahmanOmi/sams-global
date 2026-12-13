# 12-access — Roles, permission guards, data exports and the audit log

| Gate | Notion tasks | Requirements | Blocked by | Depends on |
| --- | --- | --- | --- | --- |
| 5 — verified (signed off 2026-12-12) | #15 Configure Payload auth with admin and editor roles; #19 Seed content areas and data permissions; #20 Implement Payload access functions per collection; #21 Add the audit log collection and hooks; export halves of #31 (submissions), #38 (registrations), #50 (brochure requests) | FR-AC-1 (changed, see Decisions), FR-AC-2, FR-AC-3, FR-AC-4, FR-AC-5, FR-AC-6, FR-AC-7, FR-EV-9, FR-FM-4, FR-TS-10, Q-12, Q-15; constitution §6, §7 | Q-12: no email, so no invitations, password reset or "email registrants" (the permission exists, the action waits). Q-15 answered by the #15 note: stock Payload login | 08-contact, 09-about-legal, 10-events, 11-brochures (every collection they added gets guarded); 13-statistics adds its own collections to the same guards |

## Goal
Every admin action, API call, export and protected route is checked on the server by **one guard**, `can(user, permission)`. Permissions are fixed keys in code; **roles are records** that bundle keys, so a new custom role is made in the admin with no code. A user has one role plus optional extra permissions. Contact data (submissions, registrations, brochure requests) becomes visible only to people allowed to see it, and can be exported as CSV by people allowed to export it. Key actions are written to an audit log.

## Scope
- **In — model:**
  - **Permission registry** in code: every key with its label, group and help text (list under Decisions).
  - **Roles** collection: name, description, `fullAccess` flag, permissions (chosen from the registry). Seeded: Administrator, Content editor, Content publisher.
  - **Users** gain `role` (required), `extraPermissions`, `accountStatus` (`active`, `suspended`).
  - **Audit log** collection, written only by hooks and guarded routes.
- **In — guards:**
  - `can(user, key)` and `effectivePermissions(user)`: one pure function used everywhere.
  - Payload access factories built on it, applied to **every** collection and global.
  - `requirePermission(key)` for Server Actions, route handlers and Payload custom endpoints (401 when signed out, 403 when not allowed).
  - Admin navigation hides collections the user cannot read.
- **In — admin:**
  - A permission matrix field on Roles and on Users (extras): areas × None / Edit and preview / Publish, plus contact-data and administration checkboxes, as drawn in `Admin-Users.dc.html`.
  - Users list shows each person's effective access in one line ("Publishes Brochures · Drafts Homepage, Pages, Events" / "Full access").
  - Safeguards: you cannot change your own role, extras or status; the last active full-access user cannot be suspended, deleted or moved to a role without full access.
- **In — exports** (FR-EV-9, FR-FM-4, FR-AC-3): CSV for submissions, registrations (optionally one event) and brochure requests, each behind its own export permission, each logged.
- **Out:**
  - Invitations, password reset and "email registrants" (Q-12; human decision 2026-12-11: wait for email). Admins with `users.manage` keep creating accounts with Payload's standard form.
  - Custom page lifecycle rules (FR-PG-*; page builder specs). Their audit actions reuse this log.
  - SSO / work-account sign-in (the design's wording "work-account sign-in" is not a requirement).

## Requirements
| ID | Criterion |
| --- | --- |
| Notion #15 | Configure Payload auth with admin and editor roles. "Stock Payload login in Phase 1. No public signup." FR-AC-1, Q-15. |
| Notion #19 | Seed content areas and data permissions. "Rows not columns, so a fifth area needs no migration." FR-AC-2, FR-AC-3. |
| Notion #20 | Implement Payload access functions per collection. "Direct translation of S.can and S.canData. Enforced on every request." FR-AC-2, FR-AC-5, FR-AC-6. |
| Notion #21 | Add the audit log collection and hooks. FR-AC-7. |
| FR-AC-1 | A user has `role` of `admin` or `editor`. An admin passes every area and data check. **Changed (human decision 2026-12-11): roles are records; the seeded Administrator role has `fullAccess`, which passes every check.** |
| FR-AC-2 | An editor holds a level per content area: `none`, `edit` or `publish`. `edit` allows create, save and preview of drafts. `publish` allows putting changes live and implies `edit`. |
| FR-AC-3 | Data permissions are separate from content areas: view registrations, export registrations, email registrants, view brochure requests, export brochure requests. **Extended:** view / export / delete for submissions, delete for registrations and brochure requests. |
| FR-AC-4 | User management and site settings are administrator-only. **As permissions `users.manage` and `settings.manage`, seeded only on Administrator.** |
| FR-AC-5 | Every save, publish, export and email request re-checks permission server-side from the stored role. A hidden button is not access control. |
| FR-AC-6 | A user with `account_status` other than `active` fails every check. |
| FR-AC-7 | Remove, archive, restore and replacement-publish actions write an audit row with user, timestamp, entity type, entity id and slug. |
| FR-EV-9 | Registrations can be viewed and exported as CSV only with the matching data permission. |
| FR-FM-4 | Submissions are retrievable in the admin. Who may view and export them is governed by data permissions. |
| FR-TS-10 | Testimonials: create, edit, reorder, drafts need `pages` edit; publishing needs `pages` publish; archive and restore are administrator-only (here: `pages.publish` + `testimonials.archive`, seeded on Administrator only). |

## Design sources
- `SAMS-canvas-build-1796807497-796e/project/Admin-Users.dc.html` (21 KB): people list with summaries, role cards, area matrix (No access / Edit and preview / Publish), contact-data checkboxes, last-admin and self rules, help text.
- `…/project/site-data.js` lines 388–425 (grep only): `S.accessAreas` (labels and help), `S.dataPerms`, `S.defaultUsers`, `S.can`, `S.canData`.

## Decisions
| Decision | Why |
| --- | --- |
| **Permission keys** (registry `src/lib/access/permissions.ts`): areas `homepage`, `pages`, `brochures`, `events`, each `.edit` and `.publish` (publish implies edit); data `submissions.view`, `submissions.export`, `submissions.delete`, `registrations.view`, `registrations.export`, `registrations.delete`, `registrations.email`, `brochureRequests.view`, `brochureRequests.export`, `brochureRequests.delete`; administration `users.manage`, `settings.manage`, `audit.view`, `testimonials.archive`, `media.delete`. Labels and help from the artboard. | FR-AC-2/3/4. One list drives the guards, the admin matrix and the tests. |
| Keys are stored as **rows** (`text`, `hasMany`) validated against the registry, not as a Postgres enum, so adding a key is a code change with no migration; removing a key leaves stale rows that the guard ignores. | Notion #19: "Rows not columns". |
| **Area → collection map:** `homepage`: the `home` site page, statistics and placement slots (13); `pages`: every other site page, products, organisations, testimonials; `brochures`: brochures, brochure files; `events`: events. Media: create/update with any `*.edit`; delete with `media.delete`. Globals Site settings and Navigation: `settings.manage`. Users and Roles: `users.manage`. | As the artboard's area help text. SitePages splits by `key` through a query constraint. |
| **Access per area collection:** read — public published (unchanged) or any signed-in user for drafts *only if* they hold that area's `edit`; create — `edit`, and `publish` when `data._status = 'published'`; update — `publish` → `true`, `edit` → `{ _status: { equals: 'draft' } }` constraint (Payload's documented pattern; hides Publish/Unpublish); delete — `publish`. | FR-AC-2 and Payload drafts docs. |
| **Contact data access:** read needs `<data>.view`; delete needs `<data>.delete`; create/update stay `false` (Server Actions write with `overrideAccess`). The `ipHash` field stays hidden. | FR-AC-3, FR-FM-4. |
| **`effectivePermissions(user)`** = role permissions ∪ user extras; empty if the user, the role, or `accountStatus ≠ active` is missing; `fullAccess` on the role passes every key. Computed per request from the stored records (no JWT claims, no cache across requests). | FR-AC-5, FR-AC-6. Changing a role applies on the next request. |
| Suspended users cannot sign in: Users `access.admin` and a `beforeLogin` hook refuse `accountStatus ≠ active` with "This account is suspended." | FR-AC-6. |
| **Self and last-admin rules** (Users `beforeChange` / `beforeDelete`, server-side): nobody edits their own `role`, `extraPermissions` or `accountStatus`; the last active user with a full-access role cannot be suspended, deleted, or given a role without full access. Roles: the Administrator role cannot lose `fullAccess` or be deleted; a role in use cannot be deleted. | As drawn ("This is the only other administrator account…"). |
| **Seeded roles:** Administrator (`fullAccess`); Content editor (all four `.edit`); Content publisher (all four `.publish`). **Every existing user gets Administrator** in the migration so nobody is locked out; an admin then changes people's roles. | Safe migration; matches the prototype's users being admins or editors. |
| **`requirePermission(key, req | headers)`** returns the user or throws `APIError` 401/403; used by every export endpoint and by any future protected route handler or Server Action. Public Server Actions (contact, registration, brochure request) stay public. | One guard for routes as well as collections (human request 2026-12-11). |
| **Exports** are Payload custom endpoints: `GET /api/submissions/export`, `GET /api/registrations/export?event=<id>`, `GET /api/brochure-requests/export`, optional `from`/`to` dates. CSV, UTF-8 with BOM, header row, ISO dates, cells starting `=`, `+`, `-`, `@` prefixed with `'` (formula injection). `ipHash` never exported. Filename `<collection>-YYYY-MM-DD.csv`, `Cache-Control: no-store`. An "Export CSV" button above each list (registrations: with an event picker). | FR-EV-9, FR-AC-3; safe in Excel. |
| **Audit log** (`audit-log`): `user` (→ users), `userEmail` (copied, survives user deletion), `action` (`publish`, `unpublish`, `delete`, `archive`, `restore`, `export`, `user.create`, `user.update`, `user.delete`, `role.create`, `role.update`, `role.delete`), `entityType` (collection slug), `entityId`, `entityLabel` (title, name or slug), `detail` (short text, e.g. "role Content editor → Administrator", "registrations, event Live Labs London, 42 rows"), `createdAt`. Read: `audit.view`; create/update/delete: `false`. Written with `overrideAccess` by shared `afterChange`/`afterDelete` hooks on every content collection, by Users/Roles hooks, and by export endpoints. Draft saves are not logged (versions already keep them). | FR-AC-7 plus key actions (human decision 2026-12-11). |
| Admin matrix: a custom **field component** (client, admin only) renders the registry as the drawn table and writes the key list. It is UI only; the server re-validates keys. | Matches the design; the guard does not trust it. |

## Client boundaries
Admin only (not the public site): `PermissionMatrix` field component, `ExportButton` list component. No public `"use client"` added.

## Verify
- [ ] One migration adds `roles`, the users fields, `audit-log`, and seeds the three roles; every existing user gets Administrator. It changes no existing column except adding to `users`. Not applied by an agent.
- [ ] Unit tests: `can` / `effectivePermissions` for full access, role only, role + extras, suspended, missing role, unknown key; publish implies edit; CSV escaping.
- [ ] As a Content editor (test user): can create and save drafts in every area; cannot publish (no Publish button; a forced `_status: published` API call is refused); cannot open Users, Roles, Site settings, Submissions, Registrations, Brochure requests or Audit log (hidden in nav and 403 over REST).
- [ ] As a role with `brochures.publish` + `brochureRequests.view` only: publishes a brochure; reads brochure requests; cannot export them (403); cannot edit events.
- [ ] Adding `brochureRequests.export` as a user extra allows the export on the next request without signing out; removing it blocks it again.
- [ ] A new custom role made in the admin ("Events team": `events.publish`, `registrations.view`, `registrations.export`) works for a user with no code change.
- [ ] Suspending a user blocks sign-in and every API call for an existing session. You cannot change your own role; the last full-access admin cannot be suspended or demoted.
- [ ] Exports download valid CSV (opens in a spreadsheet, BOM, no `ipHash`, formula cells escaped); registrations filter by event; each export writes an audit row.
- [ ] Publishing, unpublishing, deleting, archiving and restoring content, and user/role changes each write one audit row with user, time, type, id and label; a draft save writes none. Audit rows cannot be edited or deleted, even by an admin, through the API.
- [ ] Every collection and global in `payload.config.ts` uses the guards (a test lists any collection whose access still uses `authenticated`).
- [ ] `pnpm lint`, `pnpm lint:css`, `pnpm build`, `pnpm test:int` pass.
