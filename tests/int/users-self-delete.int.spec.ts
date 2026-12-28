import { type PayloadRequest } from 'payload'
import { describe, expect, it } from 'vitest'

import { SELF_DELETE_MESSAGE, Users } from '@/payload/collections/Users'

function user(id: string, fullAccess: boolean) {
  return {
    id,
    collection: 'users',
    email: `${id}@sams-admin.com`,
    accountStatus: 'active',
    role: { id: fullAccess ? 'role-admin' : 'role-editor', fullAccess, permissions: [] },
    extraPermissions: [],
  }
}

const req = (u: ReturnType<typeof user> | null) => ({ context: {}, user: u }) as unknown as PayloadRequest

describe('Users: nobody deletes their own account', () => {
  it('delete access lets an administrator delete others but never their own id', async () => {
    const access = Users.access!.delete!
    const result = await access({ req: req(user('admin-1', true)) } as never)
    expect(result).toEqual({ id: { not_equals: 'admin-1' } })
  })

  it('delete access refuses users without users.manage', async () => {
    const access = Users.access!.delete!
    expect(await access({ req: req(user('editor-1', false)) } as never)).toBe(false)
    expect(await access({ req: req(null) } as never)).toBe(false)
  })

  it('beforeDelete refuses deleting your own account even with overrideAccess', async () => {
    const [selfHook] = Users.hooks!.beforeDelete!
    await expect(
      (async () => selfHook({ id: 'admin-1', req: req(user('admin-1', true)) } as never))(),
    ).rejects.toThrow(SELF_DELETE_MESSAGE)
  })

  it('beforeDelete allows deleting someone else', async () => {
    const [selfHook] = Users.hooks!.beforeDelete!
    await expect(
      (async () => selfHook({ id: 'editor-9', req: req(user('admin-1', true)) } as never))(),
    ).resolves.toBeUndefined()
  })
})
