/**
 * Payload access factories built on the one guard, `can(user, key)` (spec 12-access, FR-AC-5).
 * Every collection and global uses these; nothing is left on "any signed-in user".
 */
import {
  APIError,
  type Access,
  type CollectionBeforeChangeHook,
  type CollectionSlug,
  type FieldAccess,
  type PayloadRequest,
  type Where,
} from 'payload'

import { type AccessUser, can } from '@/lib/access/can'
import { type Area, areaKey } from '@/lib/access/permissions'

const CONTEXT_KEY = 'accessUser'

/**
 * The signed-in user with `role` populated, loaded once per request and memoised on `req.context`.
 * The JWT strategy re-reads the user from the database on every request, so role and status changes apply
 * on the next request. If the role arrives unpopulated (e.g. GraphQL, depth 0) it is fetched here.
 */
export async function loadAccessUser(req: PayloadRequest): Promise<AccessUser | null> {
  const user = req.user as AccessUser | null | undefined
  if (!user || (req.user as { collection?: string }).collection !== 'users') return null
  const memo = req.context?.[CONTEXT_KEY] as { id: unknown; user: AccessUser } | undefined
  if (memo && memo.id === user.id) return memo.user

  let resolved: AccessUser = user
  if (user.role && typeof user.role !== 'object') {
    const role = await req.payload
      .findByID({ collection: 'roles', id: user.role, depth: 0, overrideAccess: true, req })
      .catch(() => null)
    resolved = { ...user, role: role ?? null }
  }
  if (req.context) req.context[CONTEXT_KEY] = { id: user.id, user: resolved }
  return resolved
}

export async function canReq(req: PayloadRequest, key: string): Promise<boolean> {
  return can(await loadAccessUser(req), key)
}

/** Boolean access: the signed-in user holds `key`. */
export function hasPermission(key: string): Access {
  return async ({ req }) => canReq(req, key)
}

export const never: Access = () => false

/** Sync nav check for `admin.hidden` (the admin user already has `role` populated). */
export function hiddenUnless(...keys: string[]): ({ user }: { user: unknown }) => boolean {
  return ({ user }) => !keys.some((key) => can(user as unknown as AccessUser, key))
}

export function fieldAccess(...keys: string[]): FieldAccess {
  return async ({ req }) => {
    const user = await loadAccessUser(req)
    return keys.every((key) => can(user, key))
  }
}

const PUBLISHED: Where = { _status: { equals: 'published' } }

function wantsPublish(data: unknown): boolean {
  return (data as { _status?: string } | undefined)?._status === 'published'
}

type AreaAccessOptions = {
  /** Anonymous visitors read published documents (collections with drafts). Default true. */
  publicRead?: boolean
}

/**
 * FR-AC-2 for one content area. Read: published for everyone (if `publicRead`), everything for `edit`.
 * Create/update: `publish`, or `edit` while the data is not being published. Delete: `publish`.
 * The admin computes the Publish button from `update` with `_status: 'published'`, so edit-only users
 * don't see it. Use with `publishGuardHook` to stop edit-only users changing a live document.
 */
export function areaAccess(area: Area, { publicRead = true }: AreaAccessOptions = {}) {
  const edit = areaKey(area, 'edit')
  const publish = areaKey(area, 'publish')
  const write: Access = async ({ req, data }) => {
    const user = await loadAccessUser(req)
    if (can(user, publish)) return true
    return can(user, edit) && !wantsPublish(data)
  }
  return {
    read: (async ({ req }) => {
      if (await canReq(req, edit)) return true
      return publicRead ? PUBLISHED : false
    }) as Access,
    readVersions: hasPermission(edit),
    create: write,
    update: write,
    delete: hasPermission(publish),
  }
}

function draftQuery(req: PayloadRequest): boolean {
  const draft = (req.query as Record<string, unknown> | undefined)?.draft
  return draft === true || draft === 'true'
}

function liveStatusKey(slug: string, id: unknown): string {
  return `liveStatus:${slug}:${String(id)}`
}

/** The `_status` of the collection row (the live document), remembered on `req.context` for the audit hook. */
export async function rememberLiveStatus(
  req: PayloadRequest,
  slug: string,
  id: string | number,
): Promise<string | undefined> {
  const row = (await req.payload.db.findOne({
    collection: slug as CollectionSlug,
    req,
    where: { id: { equals: id } },
  })) as { _status?: string } | null
  const status = row?._status
  if (req.context) req.context[liveStatusKey(slug, id)] = status ?? null
  return status
}

/** Live status captured before the change, if `publishGuardHook` ran for this document. */
export function liveStatusBefore(
  req: PayloadRequest,
  slug: string,
  id: unknown,
): string | undefined {
  const value = req.context?.[liveStatusKey(slug, id)]
  return typeof value === 'string' ? value : undefined
}

/**
 * Server-side half of "edit cannot publish" (FR-AC-2, FR-AC-5): an edit-only user may not publish,
 * unpublish, or change a published document other than by saving a new draft (`?draft=true`).
 * System writes (no user, e.g. migrations) are not checked here; they run with `overrideAccess`.
 */
export function publishGuardHook(
  resolveArea: (doc: Record<string, unknown>) => Area,
): CollectionBeforeChangeHook {
  return async ({ collection, data, operation, originalDoc, req }) => {
    // System changes made by our own hooks (e.g. archiving a statistic removes it from slots).
    if (!req.user || req.context?.systemChange) return data
    // `originalDoc` is the newest version, which may be a draft over a live document,
    // so the live status is read from the collection row itself.
    const live =
      operation === 'update' && originalDoc?.id != null
        ? await rememberLiveStatus(req, collection.slug, originalDoc.id)
        : undefined
    const merged = { ...(originalDoc ?? {}), ...(data ?? {}) } as Record<string, unknown>
    const area = resolveArea(merged)
    const user = await loadAccessUser(req)
    if (can(user, areaKey(area, 'publish'))) return data
    if (data?._status === 'published') {
      throw new APIError('You can save drafts here, but not publish.', 403)
    }
    if (live === 'published' && !draftQuery(req)) {
      throw new APIError(
        'This page is live. Save your change as a draft; someone who can publish will put it live.',
        403,
      )
    }
    return data
  }
}

/** Site pages: the `home` page is the Homepage area, every other page is Pages. */
export function siteKeyArea(doc: Record<string, unknown>): Area {
  return doc.key === 'home' ? 'homepage' : 'pages'
}

const HOME: Where = { key: { equals: 'home' } }
const NOT_HOME: Where = { key: { not_equals: 'home' } }

/**
 * Area access split by a field value: documents where `field = value` are in `matchArea`, the rest in `otherArea`.
 * Used by placement slots (`group = homepage` → Homepage, else Pages). Create and delete use `createDelete`.
 */
export function splitAreaAccess({
  field,
  value,
  matchArea,
  otherArea,
  createDelete,
}: {
  field: string
  value: string
  matchArea: Area
  otherArea: Area
  createDelete: string
}) {
  const MATCH: Where = { [field]: { equals: value } }
  const OTHER: Where = { [field]: { not_equals: value } }
  return {
    read: (async ({ req }) => {
      const user = await loadAccessUser(req)
      const a = can(user, areaKey(matchArea, 'edit'))
      const b = can(user, areaKey(otherArea, 'edit'))
      if (a && b) return true
      const or: Where[] = [PUBLISHED]
      if (a) or.push(MATCH)
      if (b) or.push(OTHER)
      return or.length === 1 ? PUBLISHED : { or }
    }) as Access,
    readVersions: (async ({ req }) => {
      const user = await loadAccessUser(req)
      return can(user, areaKey(matchArea, 'edit')) || can(user, areaKey(otherArea, 'edit'))
    }) as Access,
    create: hasPermission(createDelete),
    update: (async ({ req, data }) => {
      const user = await loadAccessUser(req)
      const allowed = (area: Area) =>
        can(user, areaKey(area, 'publish')) ||
        (can(user, areaKey(area, 'edit')) && !wantsPublish(data))
      const a = allowed(matchArea)
      const b = allowed(otherArea)
      if (a && b) return true
      if (a) return MATCH
      if (b) return OTHER
      return false
    }) as Access,
    delete: hasPermission(createDelete),
  }
}

export const sitePagesAccess = {
  read: (async ({ req }) => {
    const user = await loadAccessUser(req)
    const home = can(user, 'homepage.edit')
    const pages = can(user, 'pages.edit')
    if (home && pages) return true
    const or: Where[] = [PUBLISHED]
    if (home) or.push(HOME)
    if (pages) or.push(NOT_HOME)
    return or.length === 1 ? PUBLISHED : { or }
  }) as Access,
  readVersions: (async ({ req }) => {
    const user = await loadAccessUser(req)
    return can(user, 'homepage.edit') || can(user, 'pages.edit')
  }) as Access,
  create: (async ({ req, data }) => {
    const area = siteKeyArea((data ?? {}) as Record<string, unknown>)
    const user = await loadAccessUser(req)
    if (can(user, areaKey(area, 'publish'))) return true
    return can(user, areaKey(area, 'edit')) && !wantsPublish(data)
  }) as Access,
  update: (async ({ req, data }) => {
    const user = await loadAccessUser(req)
    const allowed = (area: Area) =>
      can(user, areaKey(area, 'publish')) ||
      (can(user, areaKey(area, 'edit')) && !wantsPublish(data))
    const home = allowed('homepage')
    const pages = allowed('pages')
    if (home && pages) return true
    if (home) return HOME
    if (pages) return NOT_HOME
    return false
  }) as Access,
  delete: never,
}

/** Contact data (FR-AC-3): read `<prefix>.view`, delete `<prefix>.delete`; writes only via Server Actions. */
export function dataAccess(prefix: 'submissions' | 'registrations' | 'brochureRequests') {
  return {
    read: hasPermission(`${prefix}.view`),
    create: never,
    update: never,
    delete: hasPermission(`${prefix}.delete`),
  }
}

const AREA_EDIT_KEYS = ['homepage.edit', 'pages.edit', 'brochures.edit', 'events.edit']

/** Media: upload or edit with any area's edit; delete with `media.delete`. */
export const anyAreaEdit: Access = async ({ req }) => {
  const user = await loadAccessUser(req)
  return AREA_EDIT_KEYS.some((key) => can(user, key))
}

export const hiddenUnlessAnyAreaEdit = hiddenUnless(...AREA_EDIT_KEYS)

/** Admin panel entry: an active account with a role (FR-AC-6). */
export const activeAccount = async ({ req }: { req: PayloadRequest }): Promise<boolean> => {
  const user = await loadAccessUser(req)
  return Boolean(
    user && user.accountStatus === 'active' && user.role && typeof user.role === 'object',
  )
}
