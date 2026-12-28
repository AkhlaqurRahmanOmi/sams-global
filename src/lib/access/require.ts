/**
 * Route-level guard (spec 12-access): the same `can()` check for custom endpoints, route handlers and
 * staff Server Actions. 401 when signed out, 403 when not allowed. Public Server Actions stay public.
 */
import { APIError, createLocalReq, type PayloadRequest } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'
import { loadAccessUser } from '@/payload/access/guards'

export async function requirePermission(key: string, req: PayloadRequest): Promise<AccessUser> {
  if (!req.user) throw new APIError('Sign in to continue.', 401)
  const user = await loadAccessUser(req)
  if (!can(user, key)) throw new APIError('You do not have permission to do this.', 403)
  return user as AccessUser
}

/** For route handlers and Server Actions: authenticates from request headers (session cookie or API key). */
export async function requirePermissionFromHeaders(
  key: string,
  headers: Headers,
): Promise<{ user: AccessUser; req: PayloadRequest }> {
  // Imported lazily: this module is also loaded by the Payload config (export endpoints).
  const { getPayloadClient } = await import('@/lib/payload')
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers })
  const req = await createLocalReq({ user: user ?? undefined }, payload)
  return { user: await requirePermission(key, req), req }
}
