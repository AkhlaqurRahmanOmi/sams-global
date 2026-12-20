import { type Payload, type PayloadRequest } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { emailMetaHeaders, samsEmailAdapter } from '@/lib/email/adapter'
import { EmailLog } from '@/payload/collections/EmailLog'

function reqWithUser(user: Record<string, unknown> | null): PayloadRequest {
  return {
    context: {},
    user,
    payload: {},
  } as unknown as PayloadRequest
}

describe('D1 & D2: samsEmailAdapter logged mode and EmailLog permissions', () => {
  it('writes an email-log row with status "logged" and calls no transport when unconfigured', async () => {
    const createMock = vi.fn().mockImplementation(async ({ data }) => ({
      id: 'log-1',
      ...data,
    }))
    const transportSpy = vi.fn()

    const prevFrom = process.env.EMAIL_FROM
    const prevTransport = process.env.EMAIL_TRANSPORT_URL
    delete process.env.EMAIL_FROM
    delete process.env.EMAIL_TRANSPORT_URL

    try {
      const adapterFactory = samsEmailAdapter({ transport: transportSpy })
      const initialized = adapterFactory({
        payload: { create: createMock } as unknown as Payload,
      })

      const result = await initialized.sendEmail({
        to: 'alex.jones@university.ac.uk',
        subject: 'Your webinar place is confirmed',
        text: 'Hello Alex',
        headers: emailMetaHeaders({
          kind: 'confirmation',
          eventId: 'evt-1',
          registrationId: 'reg-1',
          meetLink: 'https://meet.google.com/abc-defg-hij',
        }),
      })

      expect(result).toEqual({ logged: true, id: 'log-1' })
      expect(transportSpy).not.toHaveBeenCalled()
      expect(createMock).toHaveBeenCalledWith(
        expect.objectContaining({
          collection: 'email-log',
          overrideAccess: true,
          data: expect.objectContaining({
            to: 'alex.jones@university.ac.uk',
            subject: 'Your webinar place is confirmed',
            kind: 'confirmation',
            event: 'evt-1',
            registration: 'reg-1',
            meetLink: 'https://meet.google.com/abc-defg-hij',
            status: 'logged',
          }),
        }),
      )
    } finally {
      if (prevFrom !== undefined) process.env.EMAIL_FROM = prevFrom
      if (prevTransport !== undefined) process.env.EMAIL_TRANSPORT_URL = prevTransport
    }
  })

  it('calls configured transport, strips internal headers, and logs "sent"', async () => {
    const createMock = vi.fn().mockResolvedValue({ id: 'log-2' })
    const transportSpy = vi.fn().mockResolvedValue({ messageId: 'msg-42' })

    const adapterFactory = samsEmailAdapter({
      from: 'events@samsglobal.co.uk',
      transportUrl: 'smtp://configured',
      transport: transportSpy,
    })
    const initialized = adapterFactory({
      payload: { create: createMock } as unknown as Payload,
    })

    const result = await initialized.sendEmail({
      to: 'priya@college.ac.uk',
      subject: 'Reminder',
      text: 'Starts in 1 hour',
      headers: emailMetaHeaders({ kind: 'reminder', eventId: 'evt-1' }),
    })

    expect(result).toEqual({ logged: false, id: 'log-2', messageId: 'msg-42' })
    expect(transportSpy).toHaveBeenCalledTimes(1)
    expect(transportSpy.mock.calls[0]![0].headers).toBeUndefined()
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'sent', kind: 'reminder' }),
      }),
    )
  })

  it('rejects EmailLog reads without registrations.email permission and allows with it', async () => {
    const editorWithoutEmail = {
      id: 'user-1',
      collection: 'users',
      accountStatus: 'active',
      role: { id: 'r1', fullAccess: false, permissions: ['events.edit', 'registrations.view'] },
      extraPermissions: [],
    }
    const emailEditor = {
      id: 'user-2',
      collection: 'users',
      accountStatus: 'active',
      role: { id: 'r2', fullAccess: false, permissions: ['registrations.email'] },
      extraPermissions: [],
    }
    const admin = {
      id: 'user-3',
      collection: 'users',
      accountStatus: 'active',
      role: { id: 'r3', fullAccess: true, permissions: [] },
      extraPermissions: [],
    }

    const read = EmailLog.access?.read
    expect(read).toBeTypeOf('function')
    expect(await read!({ req: reqWithUser(null) })).toBe(false)
    expect(await read!({ req: reqWithUser(editorWithoutEmail) })).toBe(false)
    expect(await read!({ req: reqWithUser(emailEditor) })).toBe(true)
    expect(await read!({ req: reqWithUser(admin) })).toBe(true)

    expect(await EmailLog.access?.create!({ req: reqWithUser(admin) })).toBe(false)
    expect(await EmailLog.access?.update!({ req: reqWithUser(admin) })).toBe(false)
    expect(await EmailLog.access?.delete!({ req: reqWithUser(admin) })).toBe(false)
  })
})
