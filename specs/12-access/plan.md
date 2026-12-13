# 12-access — plan

Gate 5 (verified, signed off 2026-12-12). Implements `spec.md`. Starts after 11 is at Gate 5 (it changes the access of every collection 08–11 added). No public page changes, so no phone-layout table; the admin components follow Payload's admin styles.

## Approach
1. **Registry and guard** (`nextjs-expert`), pure, no Payload imports:
   - `src/lib/access/permissions.ts`: `PERMISSIONS` (key, label, group `area` | `data` | `admin`, help), `AREAS` (`homepage`, `pages`, `brochures`, `events` with labels/help from `S.accessAreas`), `areaKey(area, level)`, `isPermissionKey(x)`.
   - `src/lib/access/can.ts`: `effectivePermissions({ accountStatus, role: { fullAccess, permissions }, extraPermissions })` → `Set` or `'all'`; `can(user, key)` (publish implies edit); `summarise(user)` for the users list.
2. **Payload guards** (`payload-expert`) `src/payload/access/guards.ts`:
   - `hasPermission(key)` → `Access` (boolean).
   - `areaAccess(area, opts?)` → `{ read, create, update, delete, readVersions }` per spec Decisions (read keeps the public published rule).
   - `sitePagesAccess` → `homepage` for `key = home`, `pages` otherwise, via `Where` constraints (`{ key: { equals: 'home' } }` / `not_equals`), combined with the `_status` constraint for edit-only users.
   - `dataAccess(prefix)` → read `<prefix>.view`, delete `<prefix>.delete`, create/update `false`.
   - `loadAccessUser(req)`: reads `req.user` with `role` populated (depth 1) once per request and memoises on `req.context`.
   - `src/lib/access/require.ts`: `requirePermission(key, req)` for endpoints; `requirePermissionFromHeaders(key)` (uses `payload.auth({ headers })`) for route handlers and Server Actions.
3. **Collections**:
   - `Roles.ts` (slug `roles`): `name`\* unique, `description`, `fullAccess` checkbox, `permissions` (`text`, `hasMany`, validated by `isPermissionKey`, admin `components.Field` = `PermissionMatrix`); hooks: Administrator protections, in-use delete check, audit `role.*`. Access: all `users.manage`.
   - `Users.ts`: add `role` (→ roles, required, default Content editor on create), `extraPermissions` (as Roles), `accountStatus` (`active`, `suspended`; default `active`); `admin.defaultColumns` name, email, role, accountStatus, summary (UI field); hooks: self/last-admin rules, audit `user.*`, `beforeLogin` status check; access: `users.manage` for create/update/delete/read-others, each user can read and update their own `name` and password only (field-level access on `role`, `extraPermissions`, `accountStatus`).
   - `AuditLog.ts` (slug `audit-log`): fields per spec; `admin.useAsTitle: 'action'`, columns createdAt, userEmail, action, entityType, entityLabel; default sort `-createdAt`; index `createdAt`, `entityType`; access read `audit.view`, others `false`.
4. **Apply guards** to every collection and global: SitePages, Products, Organisations, Testimonials (+ `archived` field-level `testimonials.archive`), Events, Brochures, BrochureFiles, Media, Submissions, Registrations, BrochureRequests, SiteSettings, Navigation; `admin.hidden` from the same guard so nav entries disappear.
5. **Audit hooks** `src/payload/hooks/audit.ts`: `auditAfterChange` (detects publish/unpublish from `previousDoc._status` → `doc._status`; archive/restore from `archived`), `auditAfterDelete`, `writeAudit(req, entry)` with `overrideAccess: true` and the same `req` (transaction). Added to every content collection.
6. **Exports** `src/payload/endpoints/exportCsv.ts`: `csvEndpoint({ collection, permission, columns, filters })` → Payload endpoint (`path: '/export'`, `method: 'get'`); fetches with `overrideAccess: true`, `pagination: false`, `depth: 1`; `src/lib/csv.ts` (`toCsv(rows, columns)`, escaping per spec; unit-tested). Columns:
   - submissions: createdAt, type, name, email, organisation, orgType, role, products (names joined), message, page;
   - registrations: createdAt, event title, event date, name, email, organisation, source;
   - brochure requests: createdAt, brochure title, slug, version, name, email, organisation.
   Each writes one audit row (`export`, row count, filter).
7. **Admin components** (`src/payload/views/`): `PermissionMatrix` (client field: reads `PERMISSIONS`, radio rows per area, checkboxes per data/admin key, "Publish includes Edit and preview." note); `ExportButton` (client, `beforeListTable`; registrations adds an event select; plain link to the endpoint so the browser downloads with the session cookie); `AccessSummary` (UI field cell). `pnpm generate:importmap`.
8. **Migration** `pnpm payload migrate:create access`: review SQL (new `roles`, `roles_permissions` texts, `users` columns + extras texts, `audit_log`); seed the three roles; set every existing user's `role` to Administrator and `account_status` to `active`. `down()` reverses only these. **Not applied by an agent.**
9. **Tests** `tests/int/access.int.spec.ts`: `can`/`effectivePermissions`/`summarise`, registry validation, `toCsv`; plus a config test that walks `payload.config` collections and fails if any `access` function is the old `authenticated` helper.

## Files
| Path | Change |
| --- | --- |
| `src/lib/access/{permissions,can,require}.ts`, `src/lib/csv.ts` | New |
| `src/payload/access/guards.ts` | New (old `authenticated` kept only for Media read-admin if needed, else removed) |
| `src/payload/collections/{Roles,AuditLog}.ts` | New |
| `src/payload/collections/*.ts`, `src/payload/globals/*.ts` | Access switched to guards; audit hooks added |
| `src/payload/hooks/audit.ts`, `src/payload/endpoints/exportCsv.ts` | New |
| `src/payload/views/{PermissionMatrix,ExportButton,AccessSummary}/` | New admin components |
| `src/payload.config.ts` | Register Roles, AuditLog |
| `migrations/<ts>_access.{ts,json}`, `migrations/index.ts` | Generated + seed |
| `tests/int/access.int.spec.ts` | New |
| `src/payload-types.ts`, `importMap.js` | Regenerated |

## Schema
New `roles` (+ `roles_texts` for permissions), `audit_log`; `users` gains `role_id`, `account_status` and an extras texts table. **Data Model change at gate 5:** section 7 Access — USERS.role becomes `role_id` → ROLES; ROLES (name, full_access) + ROLE_PERMISSIONS rows replace CONTENT_AREAS/DATA_PERMISSIONS tables (areas and data keys live in the code registry); USER_EXTRA_PERMISSIONS; AUDIT_LOG as built.

## Subagents
- `payload-expert`: steps 2–6, 8.
- `nextjs-expert`: steps 1, 9.
- `spec-reviewer`: before gate 5 (checks every collection is guarded).

## Risks
- **Lock-out:** a bad guard can block the admin. Mitigation: the migration makes every current user Administrator (`fullAccess` short-circuits), and the guard is unit-tested before collections switch over.
- Edit-only users with the `_status: draft` constraint: confirm in Payload 3.95 that they can still save a **new draft of a published document** (the docs example blocks updating published docs). If they can't, use a `data._status` check in `update` plus a `beforeChange` refusal instead, and record it in Notes.
- `text` `hasMany` storage on Postgres: confirm the table shape before the migration (Context7).
- Populating `role` on every request costs one query; memoised per request on `req.context`.
- Server Actions from 08/10/11 stay public by design; only staff routes use `requirePermission`.
- The audit hook runs inside the same transaction; a failing audit write fails the action (intended: no unlogged publish).
