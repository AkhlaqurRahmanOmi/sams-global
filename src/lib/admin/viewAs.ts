/**
 * Read-only "View as" preview helpers (spec 19, Q-AD-1, Task A6). Pure: no Payload imports.
 * Administrators can preview what another role sees via an HttpOnly cookie; all writes are
 * refused with 403 while the cookie is active. It never signs in as another person.
 */
import { type AccessRole, type AccessUser, hasFullAccess } from '@/lib/access/can'

export const VIEW_AS_COOKIE = 'sams_view_as'

export type ViewAsRole = AccessRole & {
  id: string
  name: string
  description?: string | null
}

const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,64}$/

export function parseViewAsCookie(cookieHeader: string | null | undefined): string | null {
  if (!cookieHeader) return null
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    const name = part.slice(0, idx).trim()
    if (name !== VIEW_AS_COOKIE) continue
    const raw = decodeURIComponent(part.slice(idx + 1).trim())
    return SAFE_ID_RE.test(raw) ? raw : null
  }
  return null
}

export function serializeViewAsCookie(roleId: string | null, secure: boolean): string {
  const attrs = ['Path=/', 'HttpOnly', 'SameSite=Lax']
  if (secure) attrs.push('Secure')
  if (!roleId) {
    return `${VIEW_AS_COOKIE}=; Max-Age=0; ${attrs.join('; ')}`
  }
  return `${VIEW_AS_COOKIE}=${encodeURIComponent(roleId)}; Max-Age=28800; ${attrs.join('; ')}`
}

export function resolveViewAsUser<T extends AccessUser>(
  realUser: T | null | undefined,
  roles: readonly ViewAsRole[],
  cookieRoleId: string | null | undefined,
): { effectiveUser: T | null; viewingAsRole: ViewAsRole | null } {
  if (!realUser) return { effectiveUser: null, viewingAsRole: null }
  if (!cookieRoleId || !hasFullAccess(realUser)) {
    return { effectiveUser: realUser, viewingAsRole: null }
  }
  const match = roles.find((r) => String(r.id) === String(cookieRoleId)) ?? null
  if (!match) return { effectiveUser: realUser, viewingAsRole: null }

  return {
    effectiveUser: {
      ...realUser,
      role: match,
      extraPermissions: [],
    },
    viewingAsRole: match,
  }
}

export function shouldBlockViewAsWrite({
  operation,
  realUser,
  cookieRoleId,
  skipGuard = false,
}: {
  operation: string
  realUser: AccessUser | null | undefined
  cookieRoleId: string | null | undefined
  skipGuard?: boolean
}): boolean {
  if (skipGuard || !cookieRoleId) return false
  if (operation !== 'create' && operation !== 'update' && operation !== 'delete') return false
  return hasFullAccess(realUser)
}
