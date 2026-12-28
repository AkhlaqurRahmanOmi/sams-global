import { describe, expect, it } from 'vitest'

import {
  can,
  effectivePermissions,
  hasFullAccess,
  summarise,
  type AccessUser,
} from '@/lib/access/can'
import { isPermissionKey, PERMISSIONS, validatePermissionKeys } from '@/lib/access/permissions'
import { CSV_BOM, csvFilename, escapeCsvCell, toCsv } from '@/lib/csv'

const admin: AccessUser = {
  accountStatus: 'active',
  role: { name: 'Administrator', fullAccess: true, permissions: [] },
}
const editor: AccessUser = {
  accountStatus: 'active',
  role: {
    name: 'Content editor',
    permissions: ['homepage.edit', 'pages.edit', 'brochures.edit', 'events.edit'],
  },
}

describe('permission registry', () => {
  it('has unique keys and validates against them', () => {
    const keys = PERMISSIONS.map((p) => p.key)
    expect(new Set(keys).size).toBe(keys.length)
    expect(isPermissionKey('brochures.publish')).toBe(true)
    expect(isPermissionKey('brochures.nuke')).toBe(false)
    expect(validatePermissionKeys(['events.edit'])).toBe(true)
    expect(validatePermissionKeys(['events.edit', 'x.y'])).toMatch(/Unknown permission: x\.y/)
    expect(validatePermissionKeys(null)).toBe(true)
  })
})

describe('can / effectivePermissions', () => {
  it('full access passes every known key', () => {
    expect(effectivePermissions(admin)).toBe('all')
    expect(hasFullAccess(admin)).toBe(true)
    for (const p of PERMISSIONS) expect(can(admin, p.key)).toBe(true)
  })

  it('role only', () => {
    expect(can(editor, 'pages.edit')).toBe(true)
    expect(can(editor, 'pages.publish')).toBe(false)
    expect(can(editor, 'users.manage')).toBe(false)
  })

  it('role plus extras', () => {
    const u = { ...editor, extraPermissions: ['brochureRequests.view', 'brochures.publish'] }
    expect(can(u, 'brochureRequests.view')).toBe(true)
    expect(can(u, 'brochures.publish')).toBe(true)
    expect(can(u, 'brochureRequests.export')).toBe(false)
  })

  it('suspended user fails every check, even with full access', () => {
    expect(can({ ...admin, accountStatus: 'suspended' }, 'pages.edit')).toBe(false)
    expect(effectivePermissions({ ...editor, accountStatus: 'suspended' })).toEqual(new Set())
  })

  it('missing user, missing or unpopulated role grant nothing', () => {
    expect(can(null, 'pages.edit')).toBe(false)
    expect(can({ accountStatus: 'active' }, 'pages.edit')).toBe(false)
    expect(can({ accountStatus: 'active', role: 'some-id' }, 'pages.edit')).toBe(false)
    expect(
      can({ accountStatus: 'active', role: 'x', extraPermissions: ['pages.edit'] }, 'pages.edit'),
    ).toBe(false)
  })

  it('unknown keys are refused and stale stored keys ignored', () => {
    expect(can(admin, 'made.up')).toBe(false)
    const stale = { accountStatus: 'active', role: { permissions: ['old.key', 'events.edit'] } }
    expect(effectivePermissions(stale)).toEqual(new Set(['events.edit']))
  })

  it('publish implies edit, never the reverse', () => {
    const u = { accountStatus: 'active', role: { permissions: ['brochures.publish'] } }
    expect(can(u, 'brochures.edit')).toBe(true)
    expect(can(editor, 'brochures.publish')).toBe(false)
  })
})

describe('summarise', () => {
  it('matches the artboard wording', () => {
    expect(summarise(admin)).toBe('Full access')
    expect(summarise(editor)).toBe('Drafts Homepage, Pages, Brochures, Events & Insights')
    expect(
      summarise({ ...editor, extraPermissions: ['brochures.publish', 'brochureRequests.view'] }),
    ).toBe('Publishes Brochures · Drafts Homepage, Pages, Events & Insights · +1 data/admin')
    expect(summarise({ accountStatus: 'active', role: { permissions: [] } })).toBe(
      'No content access',
    )
    expect(summarise({ ...admin, accountStatus: 'suspended' })).toBe('Suspended')
  })
})

describe('csv', () => {
  it('escapes formulas, quotes and newlines', () => {
    expect(escapeCsvCell('=SUM(A1)')).toBe("'=SUM(A1)")
    expect(escapeCsvCell('+44 20')).toBe("'+44 20")
    expect(escapeCsvCell('-1')).toBe("'-1")
    expect(escapeCsvCell('@cmd')).toBe("'@cmd")
    expect(escapeCsvCell('a "b", c')).toBe('"a ""b"", c"')
    expect(escapeCsvCell('line\nbreak')).toBe('"line\nbreak"')
    expect(escapeCsvCell(null)).toBe('')
    expect(escapeCsvCell(['A', 'B'])).toBe('A; B')
  })

  it('builds a BOM-prefixed file with header and CRLF rows', () => {
    const csv = toCsv(
      [{ n: 'Ann', d: new Date('2026-12-11T10:00:00Z') }],
      [
        { header: 'Name', value: (r) => r.n },
        { header: 'Date', value: (r) => r.d },
      ],
    )
    expect(csv.startsWith(CSV_BOM)).toBe(true)
    expect(csv).toBe(`${CSV_BOM}Name,Date\r\nAnn,2026-12-11T10:00:00.000Z\r\n`)
    expect(csvFilename('registrations', new Date('2026-12-11T23:00:00Z'))).toBe(
      'registrations-2026-12-11.csv',
    )
  })
})

describe('payload config: every collection and global is guarded', async () => {
  const { default: configPromise } = await import('@/payload.config')
  const config = await configPromise

  // A signed-in, active user whose role grants nothing. Under the old `authenticated` helper they could do anything.
  const nobody = {
    id: '00000000-0000-0000-0000-000000000001',
    collection: 'users',
    accountStatus: 'active',
    role: { name: 'Empty', fullAccess: false, permissions: [] },
  }
  const req = () => ({ user: nobody, context: {}, query: {}, payload: {} }) as never

  // Public reads that stay public (published-only or anyone), and the user's own account.
  const PUBLIC_READ = new Set(['media'])
  const OWN_ONLY = new Set(['users'])
  const INTERNAL = /^payload-/

  for (const collection of config.collections.filter((c) => !INTERNAL.test(c.slug))) {
    it(`${collection.slug}: no write for a user without permissions`, async () => {
      for (const op of ['create', 'update', 'delete'] as const) {
        const fn = collection.access?.[op]
        expect(fn, `${collection.slug}.${op} must be set`).toBeTypeOf('function')
        const result = await fn!({ req: req(), data: {} } as never)
        if (OWN_ONLY.has(collection.slug) && op === 'update') {
          expect(result).toEqual({ id: { equals: nobody.id } })
        } else {
          expect(result, `${collection.slug}.${op}`).toBe(false)
        }
      }
    })

    it(`${collection.slug}: read is never "any signed-in user"`, async () => {
      const result = await collection.access.read!({ req: req() } as never)
      if (PUBLIC_READ.has(collection.slug)) expect(result).toBe(true)
      else if (OWN_ONLY.has(collection.slug)) expect(result).toEqual({ id: { equals: nobody.id } })
      else expect(result === false || (typeof result === 'object' && result !== null)).toBe(true)
      if (typeof result === 'object' && result !== null && !OWN_ONLY.has(collection.slug)) {
        expect(JSON.stringify(result)).toContain('published')
      }
    })
  }

  for (const global of config.globals) {
    it(`global ${global.slug}: update needs settings.manage`, async () => {
      expect(await global.access.update!({ req: req() } as never)).toBe(false)
    })
  }

  it('a suspended full-access user fails every guard', async () => {
    const suspended = { ...nobody, accountStatus: 'suspended', role: { fullAccess: true } }
    const users = config.collections.find((c) => c.slug === 'users')!
    expect(await users.access.admin!({ req: { user: suspended, context: {} } } as never)).toBe(false)
    expect(await users.access.read!({ req: { user: suspended, context: {} } } as never)).toBe(false)
  })
})
