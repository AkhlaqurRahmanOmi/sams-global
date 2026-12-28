import { type Payload, type PayloadRequest } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { emailMetaHeaders, isEmailSenderConfigured, samsEmailAdapter } from '@/lib/email/adapter'
import { EmailLog } from '@/payload/collections/EmailLog'

const smtpMock = vi.hoisted(() => ({ createTransport: vi.fn(), sendMail: vi.fn() }))
vi.mock('nodemailer', () => ({ default: { createTransport: smtpMock.createTransport } }))

function stubSmtpEnv(overrides: Record<string, string> = {}) {
  const env = {
    EMAIL_FROM: 'noreply@samsglobal.co.uk',
    MAIL_DRIVER: 'smtp',
    MAIL_HOST: 'smtp.postmarkapp.com',
    MAIL_PORT: '587',
    MAIL_USERNAME: 'token',
    MAIL_PASSWORD: 'token',
    MAIL_ENCRYPTION: 'tls',
    ...overrides,
  }
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value)
}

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

    vi.stubEnv('EMAIL_FROM', '')
    vi.stubEnv('MAIL_DRIVER', '')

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
      vi.unstubAllEnvs()
    }
  })

  it('calls configured transport, strips internal headers, and logs "sent"', async () => {
    const createMock = vi.fn().mockResolvedValue({ id: 'log-2' })
    const transportSpy = vi.fn().mockResolvedValue({ messageId: 'msg-42' })

    const adapterFactory = samsEmailAdapter({
      from: 'events@samsglobal.co.uk',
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

  it('sends over SMTP with STARTTLS using the MAIL_* settings', async () => {
    stubSmtpEnv()
    smtpMock.sendMail.mockResolvedValue({ messageId: 'smtp-1' })
    smtpMock.createTransport.mockReturnValue({ sendMail: smtpMock.sendMail })
    const createMock = vi.fn().mockResolvedValue({ id: 'log-3' })
    try {
      const attachments = [
        { filename: 'invite.ics', content: 'BEGIN:VCALENDAR', contentType: 'text/calendar' },
      ]
      const result = await samsEmailAdapter()({
        payload: { create: createMock } as unknown as Payload,
      }).sendEmail({ to: 'priya@college.ac.uk', subject: 'Update', text: 'Hi', attachments })

      expect(result).toEqual({ logged: false, id: 'log-3', messageId: 'smtp-1' })
      expect(smtpMock.createTransport).toHaveBeenCalledWith(
        expect.objectContaining({
          host: 'smtp.postmarkapp.com',
          port: 587,
          secure: false,
          requireTLS: true,
          auth: { user: 'token', pass: 'token' },
        }),
      )
      expect(smtpMock.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({ from: 'SAMS Global <noreply@samsglobal.co.uk>', attachments }),
      )
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('logs "failed" and rethrows when SMTP rejects the message', async () => {
    stubSmtpEnv()
    smtpMock.sendMail.mockRejectedValue(new Error('535 Authentication failed'))
    smtpMock.createTransport.mockReturnValue({ sendMail: smtpMock.sendMail })
    const createMock = vi.fn().mockResolvedValue({ id: 'log-4' })
    try {
      const adapter = samsEmailAdapter()({ payload: { create: createMock } as unknown as Payload })
      await expect(
        adapter.sendEmail({ to: 'priya@college.ac.uk', subject: 'Update', text: 'Hi' }),
      ).rejects.toThrow('535 Authentication failed')
      expect(createMock).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: 'failed', error: '535 Authentication failed' }),
        }),
      )
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('counts as configured only with a sender, the smtp driver and credentials', () => {
    try {
      stubSmtpEnv()
      expect(isEmailSenderConfigured()).toBe(true)
      for (const key of [
        'EMAIL_FROM',
        'MAIL_DRIVER',
        'MAIL_HOST',
        'MAIL_USERNAME',
        'MAIL_PASSWORD',
      ]) {
        stubSmtpEnv({ [key]: '' })
        expect(isEmailSenderConfigured(), key).toBe(false)
      }
    } finally {
      vi.unstubAllEnvs()
    }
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
