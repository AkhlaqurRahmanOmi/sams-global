import { APIError } from 'payload'

import { can, type AccessUser } from '@/lib/access/can'
import { requirePermissionFromHeaders } from '@/lib/access/require'

export const PREVIEW_RESPONSE_HEADERS = {
  'X-Robots-Tag': 'noindex, nofollow',
  'Cache-Control': 'private, no-store',
} as const

/** Pure session check for preview routes (FR-PB-13, Task C1). */
export function assertPreviewPermission(
  user: AccessUser | null | undefined,
  permissionKey: string,
): AccessUser {
  if (!user) {
    throw new APIError('Sign in to view previews.', 401)
  }
  if (!can(user, permissionKey)) {
    throw new APIError('You do not have permission to view this preview.', 403)
  }
  return user
}

/** Authenticates a preview request from request headers; throws 401/403 if disallowed. */
export async function requirePreviewSession(
  permissionKey: string,
  headerSource: Headers,
): Promise<AccessUser> {
  const { user } = await requirePermissionFromHeaders(permissionKey, headerSource)
  return user
}
