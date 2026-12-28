import { type PayloadRequest } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { Users } from '@/payload/collections/Users'
import {
  cancelInviteHandler,
  inviteUserHandler,
  resendInviteHandler,
  revokeAccessHandler,
} from '@/payload/endpoints/usersInvite'

function adminUser(id = 'admin-1') {
  return {
    id,
    collection: 'users',
    email: 'admin@sams-admin.com',
    accountStatus: 'active',
    role: { id: 'role-admin', name: 'Administrator', fullAccess: true, permissions: [] },
    extraPermissions: [],
  }
}

describe('B12: user invitations, reset token, and login activation', () => {
  it('invites a user with an unusable password, accountStatus="invited", and calls forgotPassword', async () => {
    const createMock = vi.fn().mockImplementation(async ({ data }) => ({
      id: 'user-invited-1',
      ...data,
    }))
    const forgotMock = vi.fn().mockResolvedValue('reset-token-123')

    const req = {
      context: {},
      user: adminUser(),
      json: async () => ({
        email: 'New.Editor@SAMS.ac.uk',
        name: 'New Editor',
        roleId: 'role-editor',
        extraPermissions: ['events.edit'],
      }),
      payload: {
        find: vi.fn().mockResolvedValue({ docs: [] }),
        create: createMock,
        forgotPassword: forgotMock,
      },
    } as unknown as PayloadRequest

    const res = await inviteUserHandler(req)
    expect(res.status).toBe(201)

    expect(createMock).toHaveBeenCalledTimes(1)
    const createData = createMock.mock.calls[0]![0].data
    expect(createData.email).toBe('new.editor@sams.ac.uk')
    expect(createData.accountStatus).toBe('invited')
    expect(typeof createData.password).toBe('string')
    expect(createData.password.length).toBeGreaterThanOrEqual(32)

    expect(forgotMock).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'users',
        data: { email: 'new.editor@sams.ac.uk' },
      }),
    )
  })

  it('supports resend and cancel for invited users and blocks non-administrators', async () => {
    const deniedReq = {
      context: {},
      user: {
        id: 'u-ed',
        collection: 'users',
        accountStatus: 'active',
        role: { id: 'role-ed', fullAccess: false, permissions: ['pages.edit'] },
        extraPermissions: [],
      },
      json: async () => ({ email: 'someone@sams.ac.uk', roleId: 'role-ed' }),
      payload: {},
    } as unknown as PayloadRequest

    await expect(inviteUserHandler(deniedReq)).rejects.toMatchObject({ status: 403 })

    const forgotMock = vi.fn().mockResolvedValue('token-2')
    const deleteMock = vi.fn().mockResolvedValue({ id: 'user-invited-1' })
    const auditMock = vi.fn().mockResolvedValue({ id: 'aud-1' })

    const resendReq = {
      context: {},
      user: adminUser(),
      json: async () => ({ id: 'user-invited-1' }),
      payload: {
        findByID: vi.fn().mockResolvedValue({
          id: 'user-invited-1',
          email: 'invitee@sams.ac.uk',
          accountStatus: 'invited',
        }),
        forgotPassword: forgotMock,
        create: auditMock,
      },
    } as unknown as PayloadRequest

    const resendRes = await resendInviteHandler(resendReq)
    expect(resendRes.status).toBe(200)
    expect(forgotMock).toHaveBeenCalledTimes(1)
    expect(auditMock).toHaveBeenCalledWith(expect.objectContaining({ collection: 'audit-log' }))

    const cancelReq = {
      context: {},
      user: adminUser(),
      json: async () => ({ id: 'user-invited-1' }),
      payload: {
        findByID: vi.fn().mockResolvedValue({
          id: 'user-invited-1',
          email: 'invitee@sams.ac.uk',
          accountStatus: 'invited',
        }),
        delete: deleteMock,
      },
    } as unknown as PayloadRequest

    const cancelRes = await cancelInviteHandler(cancelReq)
    expect(cancelRes.status).toBe(200)
    expect(deleteMock).toHaveBeenCalledWith(
      expect.objectContaining({ collection: 'users', id: 'user-invited-1' }),
    )
  })

  it('lets invited users pass beforeLogin, flips invited -> active on afterLogin, and revokes via suspend', async () => {
    const beforeLogin = Users.hooks?.beforeLogin?.[0]
    const afterLogin = Users.hooks?.afterLogin?.[0]
    expect(beforeLogin).toBeTypeOf('function')
    expect(afterLogin).toBeTypeOf('function')

    expect(() =>
      beforeLogin!({
        collection: Users as never,
        context: {},
        req: {} as PayloadRequest,
        user: { id: 'u-susp', accountStatus: 'suspended' } as never,
      }),
    ).toThrow(/suspended/)

    const invitedUser = {
      id: 'u-inv',
      email: 'invitee@sams.ac.uk',
      accountStatus: 'invited',
    }
    const allowed = await beforeLogin!({
      collection: Users as never,
      context: {},
      req: {} as PayloadRequest,
      user: invitedUser as never,
    })
    expect((allowed as { id: string }).id).toBe('u-inv')

    const updateMock = vi.fn().mockResolvedValue({ ...invitedUser, accountStatus: 'active' })
    const auditMock = vi.fn().mockResolvedValue({ id: 'aud-activate' })
    const activated = await afterLogin!({
      collection: Users as never,
      context: {},
      req: {
        context: {},
        payload: { update: updateMock, create: auditMock },
      } as unknown as PayloadRequest,
      user: { ...invitedUser } as never,
      token: 'jwt-1',
    })

    expect(updateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'users',
        id: 'u-inv',
        data: { accountStatus: 'active' },
      }),
    )
    expect((activated as { accountStatus: string }).accountStatus).toBe('active')

    const revokeUpdateMock = vi.fn().mockResolvedValue({ id: 'u-inv', accountStatus: 'suspended' })
    const revokeRes = await revokeAccessHandler({
      context: {},
      user: adminUser(),
      json: async () => ({ id: 'u-inv' }),
      payload: { update: revokeUpdateMock },
    } as unknown as PayloadRequest)

    expect(revokeRes.status).toBe(200)
    expect(revokeUpdateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'users',
        id: 'u-inv',
        data: { accountStatus: 'suspended' },
      }),
    )
  })
})
