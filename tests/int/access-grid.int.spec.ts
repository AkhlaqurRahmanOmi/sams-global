import { describe, expect, it } from 'vitest'

import { can, type AccessRole } from '@/lib/access/can'
import {
  fromAccessGridState,
  normalizeExtraPermissions,
  toAccessGridState,
  type AreaAccessLevel,
} from '@/lib/access/grid'
import { AREAS, areaKey, PERMISSIONS } from '@/lib/access/permissions'

const LEVELS: readonly AreaAccessLevel[] = ['none', 'edit', 'publish']

const ADMIN_ROLE: AccessRole = {
  name: 'Administrator',
  fullAccess: true,
  permissions: [],
}

const EDITOR_ROLE: AccessRole = {
  name: 'Content editor',
  fullAccess: false,
  permissions: ['homepage.edit', 'pages.edit', 'brochures.edit', 'events.edit'],
}

const PUBLISHER_ROLE: AccessRole = {
  name: 'Content publisher',
  fullAccess: false,
  permissions: ['homepage.publish', 'pages.publish', 'brochures.publish', 'events.publish'],
}

const CUSTOM_EMPTY_ROLE: AccessRole = {
  name: 'Enquiry handler',
  fullAccess: false,
  permissions: ['submissions.view'],
}

describe('B10: access grid round-trip', () => {
  it('round-trips every area combination (81 states) on an empty non-full role', () => {
    const emptyRole: AccessRole = { name: 'Custom minimal', fullAccess: false, permissions: [] }

    for (const h of LEVELS) {
      for (const p of LEVELS) {
        for (const b of LEVELS) {
          for (const e of LEVELS) {
            const seedExtras: string[] = []
            if (h !== 'none') seedExtras.push(areaKey('homepage', h))
            if (p !== 'none') seedExtras.push(areaKey('pages', p))
            if (b !== 'none') seedExtras.push(areaKey('brochures', b))
            if (e !== 'none') seedExtras.push(areaKey('events', e))

            const grid = toAccessGridState(emptyRole, seedExtras)
            expect(grid.areas.homepage.level).toBe(h)
            expect(grid.areas.pages.level).toBe(p)
            expect(grid.areas.brochures.level).toBe(b)
            expect(grid.areas.events.level).toBe(e)

            const roundTripped = fromAccessGridState(grid, emptyRole)
            expect(roundTripped).toEqual(seedExtras)
          }
        }
      }
    }
  })

  it('round-trips all area publish upgrades and every data/admin flag on Content editor', () => {
    const nonAreaKeys = PERMISSIONS.filter((p) => p.group !== 'area').map((p) => p.key)

    // Toggle every 4-bit combination of areas + every individual data/admin flag
    for (let mask = 0; mask < 16; mask++) {
      const areaExtras = AREAS.filter((_, idx) => Boolean(mask & (1 << idx))).map((a) =>
        areaKey(a.key, 'publish'),
      )
      const extras = [...areaExtras, nonAreaKeys[mask % nonAreaKeys.length]!]
      const grid = toAccessGridState(EDITOR_ROLE, extras)
      const back = fromAccessGridState(grid, EDITOR_ROLE)

      expect(back).toEqual(normalizeExtraPermissions(EDITOR_ROLE, extras))

      // Effective permission equality check against `can()`
      const userBefore = { accountStatus: 'active', role: EDITOR_ROLE, extraPermissions: extras }
      const userAfter = { accountStatus: 'active', role: EDITOR_ROLE, extraPermissions: back }
      for (const perm of PERMISSIONS) {
        expect(can(userAfter, perm.key)).toBe(can(userBefore, perm.key))
      }
    }
  })

  it('locks all grid cells on Administrator (fullAccess) and Content publisher (areas) and marks custom roles as locked', () => {
    const adminGrid = toAccessGridState(ADMIN_ROLE, ['submissions.view'])
    expect(adminGrid.isFullAccess).toBe(true)
    expect(Object.values(adminGrid.areas).every((c) => c.locked && c.level === 'publish')).toBe(true)
    expect(Object.values(adminGrid.flags).every((f) => f.locked && f.checked)).toBe(true)
    expect(fromAccessGridState(adminGrid, ADMIN_ROLE)).toEqual([])

    const pubGrid = toAccessGridState(PUBLISHER_ROLE, ['registrations.view'])
    expect(Object.values(pubGrid.areas).every((c) => c.locked && c.level === 'publish')).toBe(true)
    expect(pubGrid.flags['registrations.view']?.checked).toBe(true)
    expect(fromAccessGridState(pubGrid, PUBLISHER_ROLE)).toEqual(['registrations.view'])

    const customGrid = toAccessGridState(CUSTOM_EMPTY_ROLE, ['submissions.export'])
    expect(customGrid.isCustomRole).toBe(true)
    expect(Object.values(customGrid.areas).every((c) => c.locked)).toBe(true)
    expect(Object.values(customGrid.flags).every((f) => f.locked)).toBe(true)
    expect(customGrid.flags['submissions.view']?.checked).toBe(true)
    expect(customGrid.flags['submissions.export']?.checked).toBe(true)
    expect(fromAccessGridState(customGrid, CUSTOM_EMPTY_ROLE)).toEqual(['submissions.export'])
  })
})
