/**
 * The one access guard (spec 12-access). Pure: no Payload imports, computed per request from stored records.
 */
import { AREAS, type Area, areaKey, isPermissionKey } from './permissions'

export type AccessRole = {
  name?: string | null
  fullAccess?: boolean | null
  permissions?: readonly (string | null | undefined)[] | null
}

export type AccessUser = {
  id?: string | number
  accountStatus?: string | null
  /** Populated role, or an unpopulated id (which grants nothing). */
  role?: AccessRole | string | number | null
  extraPermissions?: readonly (string | null | undefined)[] | null
}

export type Effective = 'all' | ReadonlySet<string>

const NONE: ReadonlySet<string> = new Set()

function populatedRole(user: AccessUser): AccessRole | null {
  return user.role && typeof user.role === 'object' ? user.role : null
}

/** Role permissions ∪ user extras; empty if user, role or active status is missing; `'all'` for full access. */
export function effectivePermissions(user: AccessUser | null | undefined): Effective {
  if (!user || user.accountStatus !== 'active') return NONE
  const role = populatedRole(user)
  if (!role) return NONE
  if (role.fullAccess) return 'all'
  const keys = new Set<string>()
  for (const k of [...(role.permissions ?? []), ...(user.extraPermissions ?? [])]) {
    if (isPermissionKey(k)) keys.add(k)
  }
  return keys
}

export function hasKey(effective: Effective, key: string): boolean {
  if (!isPermissionKey(key)) return false
  if (effective === 'all') return true
  if (effective.has(key)) return true
  // Publish implies edit.
  if (key.endsWith('.edit')) return effective.has(`${key.slice(0, -'.edit'.length)}.publish`)
  return false
}

export function can(user: AccessUser | null | undefined, key: string): boolean {
  return hasKey(effectivePermissions(user), key)
}

export function hasFullAccess(user: AccessUser | null | undefined): boolean {
  return effectivePermissions(user) === 'all'
}

export function areaLevel(
  user: AccessUser | null | undefined,
  area: Area,
): 'none' | 'edit' | 'publish' {
  const eff = effectivePermissions(user)
  if (hasKey(eff, areaKey(area, 'publish'))) return 'publish'
  if (hasKey(eff, areaKey(area, 'edit'))) return 'edit'
  return 'none'
}

/** One-line access summary for the users list, as drawn in Admin-Users. */
export function summarise(user: AccessUser | null | undefined): string {
  if (!user) return 'No access'
  if (user.accountStatus !== 'active') return 'Suspended'
  const eff = effectivePermissions(user)
  if (eff === 'all') return 'Full access'
  const pub: string[] = []
  const ed: string[] = []
  for (const a of AREAS) {
    if (hasKey(eff, areaKey(a.key, 'publish'))) pub.push(a.label)
    else if (hasKey(eff, areaKey(a.key, 'edit'))) ed.push(a.label)
  }
  const parts = [
    pub.length ? `Publishes ${pub.join(', ')}` : '',
    ed.length ? `Drafts ${ed.join(', ')}` : '',
  ]
  const content = parts.filter(Boolean).join(' · ') || 'No content access'
  const data = [...eff].filter((k) => !/\.(edit|publish)$/.test(k)).length
  return data ? `${content} · +${data} data/admin` : content
}
