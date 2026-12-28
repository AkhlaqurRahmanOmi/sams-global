import type { AccessRole } from './can'
import { AREAS, type Area, areaKey, isPermissionKey, PERMISSIONS } from './permissions'

export type AreaAccessLevel = 'none' | 'edit' | 'publish'

export type AreaCellState = {
  level: AreaAccessLevel
  roleLevel: AreaAccessLevel
  locked: boolean
}

export type PermissionFlagState = {
  key: string
  label: string
  group: 'data' | 'admin'
  checked: boolean
  roleGranted: boolean
  locked: boolean
}

export type AccessGridState = {
  isFullAccess: boolean
  isCustomRole: boolean
  areas: Record<Area, AreaCellState>
  flags: Record<string, PermissionFlagState>
}

const STANDARD_ROLE_NAMES = new Set(['Administrator', 'Content editor', 'Content publisher'])

const LEVEL_RANK: Record<AreaAccessLevel, number> = {
  none: 0,
  edit: 1,
  publish: 2,
}

function maxLevel(a: AreaAccessLevel, b: AreaAccessLevel): AreaAccessLevel {
  return LEVEL_RANK[a] >= LEVEL_RANK[b] ? a : b
}

function areaLevelFromKeys(keys: ReadonlySet<string>, area: Area, fullAccess: boolean): AreaAccessLevel {
  if (fullAccess || keys.has(areaKey(area, 'publish'))) return 'publish'
  if (keys.has(areaKey(area, 'edit'))) return 'edit'
  return 'none'
}

export function isCustomAccessRole(role: AccessRole | null | undefined): boolean {
  if (!role || role.fullAccess) return false
  const name = (role.name ?? '').trim()
  return Boolean(name) && !STANDARD_ROLE_NAMES.has(name)
}

/**
 * Strips redundant `extraPermissions` that are already covered by `role` or implied by
 * `.publish` -> `.edit`, returning keys in canonical `PERMISSIONS` order (spec 19, Task B10).
 */
export function normalizeExtraPermissions(
  role: AccessRole | null | undefined,
  extraPermissions: readonly (string | null | undefined)[] | null | undefined,
): string[] {
  if (!role || role.fullAccess) return []
  const roleKeys = new Set((role.permissions ?? []).filter((k): k is string => isPermissionKey(k)))
  const rawExtras = new Set((extraPermissions ?? []).filter((k): k is string => isPermissionKey(k)))

  const out: string[] = []
  for (const areaDef of AREAS) {
    const area = areaDef.key
    const rLevel = areaLevelFromKeys(roleKeys, area, false)
    const eLevel = areaLevelFromKeys(rawExtras, area, false)
    if (eLevel === 'publish' && rLevel !== 'publish') {
      out.push(areaKey(area, 'publish'))
    } else if (eLevel === 'edit' && rLevel === 'none') {
      out.push(areaKey(area, 'edit'))
    }
  }

  for (const perm of PERMISSIONS) {
    if (perm.group === 'area') continue
    if (rawExtras.has(perm.key) && !roleKeys.has(perm.key)) {
      out.push(perm.key)
    }
  }

  return out
}

/** Maps a user's `role` + `extraPermissions` onto the Users & access grid (spec 19 AD-10, B10). */
export function toAccessGridState(
  role: AccessRole | null | undefined,
  extraPermissions: readonly (string | null | undefined)[] | null | undefined,
): AccessGridState {
  const fullAccess = Boolean(role?.fullAccess)
  const customRole = isCustomAccessRole(role)
  const roleKeys = new Set((role?.permissions ?? []).filter((k): k is string => isPermissionKey(k)))
  const extraKeys = new Set(normalizeExtraPermissions(role, extraPermissions))

  const areas = {} as Record<Area, AreaCellState>
  for (const areaDef of AREAS) {
    const area = areaDef.key
    const roleLevel = areaLevelFromKeys(roleKeys, area, fullAccess)
    const extraLevel = fullAccess ? 'none' : areaLevelFromKeys(extraKeys, area, false)
    areas[area] = {
      level: maxLevel(roleLevel, extraLevel),
      roleLevel,
      locked: fullAccess || customRole || roleLevel === 'publish',
    }
  }

  const flags: Record<string, PermissionFlagState> = {}
  for (const perm of PERMISSIONS) {
    if (perm.group === 'area') continue
    const roleGranted = fullAccess || roleKeys.has(perm.key)
    const extraGranted = !fullAccess && extraKeys.has(perm.key)
    flags[perm.key] = {
      key: perm.key,
      label: perm.label,
      group: perm.group,
      checked: roleGranted || extraGranted,
      roleGranted,
      locked: fullAccess || customRole || roleGranted,
    }
  }

  return {
    isFullAccess: fullAccess,
    isCustomRole: customRole,
    areas,
    flags,
  }
}

/** Maps edited grid selections back into minimal `extraPermissions` for the user's `role` (B10). */
export function fromAccessGridState(
  grid: AccessGridState,
  role: AccessRole | null | undefined,
): string[] {
  if (!role || role.fullAccess) return []
  const roleKeys = new Set((role.permissions ?? []).filter((k): k is string => isPermissionKey(k)))

  const out: string[] = []
  for (const areaDef of AREAS) {
    const area = areaDef.key
    const roleLevel = areaLevelFromKeys(roleKeys, area, false)
    const desired = grid.areas[area]?.level ?? roleLevel
    if (desired === 'publish' && roleLevel !== 'publish') {
      out.push(areaKey(area, 'publish'))
    } else if (desired === 'edit' && roleLevel === 'none') {
      out.push(areaKey(area, 'edit'))
    }
  }

  for (const perm of PERMISSIONS) {
    if (perm.group === 'area') continue
    const checked = Boolean(grid.flags[perm.key]?.checked)
    if (checked && !roleKeys.has(perm.key)) {
      out.push(perm.key)
    }
  }

  return out
}
