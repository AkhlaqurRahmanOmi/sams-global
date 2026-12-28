import { type Payload, type PayloadRequest } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { DO_NOT_SHARE_MEET_NOTICE } from '@/lib/email/render'
import {
  sendJoiningLinkHandler,
  sendOneOffUpdateHandler,
} from '@/payload/endpoints/eventEmail'
import { runSendDueReminders } from '@/payload/jobs/sendDueReminders'

const mockState = vi.hoisted(() => ({
  getEventBySlug: vi.fn(),
  getPayloadClient: vi.fn(),
}))

vi.mock('next/headers', () => ({
  headers: vi.fn(async () => new Headers({ 'x-forwarded-for': '203.0.113.10' })),
}))

vi.mock('@/lib/events-data', () => ({
  getEventBySlug: mockState.getEventBySlug,
}))

vi.mock('@/lib/payload', () => ({
  getPayloadClient: mockState.getPayloadClient,
}))

import { registerForEvent } from '@/app/(site)/events-and-insights/[slug]/actions'

function reqWithUser(
  user: Record<string, unknown> | null,
  overrides: Partial<PayloadRequest> = {},
): PayloadRequest {
  return {
    context: {},
    user,
    routeParams: { id: 'evt-1' },
    json: async () => ({}),
    payload: {},
    ...overrides,
  } as unknown as PayloadRequest
}

describe('D7: sendDueReminders parallel race-free claim and delivery', () => {
  it('claims due pending rows atomically so two concurrent runs send each reminder once', async () => {
    const store = [
      {
        id: 'rem-1',
        event: 'evt-1',
        registration: 'reg-1',
        offset: '1d',
        sendAt: '2026-07-19T13:00:00.000Z',
        status: 'pending',
      },
      {
        id: 'rem-2',
        event: 'evt-1',
        registration: 'reg-2',
        offset: '1h',
        sendAt: '2026-07-20T12:00:00.000Z',
        status: 'pending',
      },
      {
        id: 'rem-future',
        event: 'evt-1',
        registration: 'reg-1',
        offset: '15m',
        sendAt: '2026-07-20T13:45:00.000Z',
        status: 'pending',
      },
    ]

    const sendEmailMock = vi.fn().mockResolvedValue({ logged: true })
    const eventDoc = {
      id: 'evt-1',
      _status: 'published',
      type: 'event',
      kind: 'webinar',
      slug: 'webinar-july',
      title: 'Webinar July',
      startDate: '2026-07-20',
      startTime: '14:00',
      endTime: '15:00',
      timeZone: 'Europe/London',
      meetLink: 'https://meet.google.com/aaa-bbbb-ccc',
      archived: false,
    }
    const regs: Record<string, { id: string; name: string; email: string }> = {
      'reg-1': { id: 'reg-1', name: 'Alex Jones', email: 'alex@uni.ac.uk' },
      'reg-2': { id: 'reg-2', name: 'Priya Shah', email: 'priya@uni.ac.uk' },
    }

    // Simulates atomic `UPDATE ... WHERE status='pending' RETURNING` with serialised claim lock
    const payload = {
      db: {
        pool: {
          query: async (_sql: string, params: unknown[]) => {
            const nowIso = String(params[0])
            const claimed: Array<Record<string, unknown>> = []
            for (const row of store) {
              if (row.status === 'pending' && row.sendAt <= nowIso) {
                row.status = 'claimed'
                claimed.push({
                  id: row.id,
                  event: row.event,
                  registration: row.registration,
                  offset: row.offset,
                  sendAt: row.sendAt,
                })
              }
            }
            return { rows: claimed }
          },
        },
      },
      findByID: vi.fn(async ({ collection, id }) => {
        if (collection === 'events') return eventDoc
        if (collection === 'registrations') return regs[String(id)] ?? null
        return null
      }),
      update: vi.fn(async ({ id, data }) => {
        const target = store.find((r) => r.id === id)
        if (target && data?.status) target.status = data.status
        return target
      }),
      sendEmail: sendEmailMock,
    } as unknown as Payload

    const [runA, runB] = await Promise.all([
      runSendDueReminders({ payload, now: new Date('2026-07-20T12:30:00.000Z') }),
      runSendDueReminders({ payload, now: new Date('2026-07-20T12:30:00.000Z') }),
    ])

    expect(runA.claimed + runB.claimed).toBe(2)
    expect(runA.sent + runB.sent).toBe(2)
    expect(sendEmailMock).toHaveBeenCalledTimes(2)
    expect(store.find((r) => r.id === 'rem-1')?.status).toBe('sent')
    expect(store.find((r) => r.id === 'rem-2')?.status).toBe('sent')
    expect(store.find((r) => r.id === 'rem-future')?.status).toBe('pending')
  })
})

describe('D8: registerForEvent sends confirmation email with ICS and schedules reminders', () => {
  it('emails webinar Meet link + do-not-share notice + invite.ics after storing registration', async () => {
    mockState.getEventBySlug.mockResolvedValue({
      id: 'evt-web',
      slug: 'ukvi-webinar',
      type: 'event',
      kind: 'webinar',
      title: 'UKVI Readiness Webinar',
      dateLabel: '30 September 2099',
      startDate: '2099-09-30',
      startTime: '10:00',
      endTime: '11:00',
      timeZone: 'Europe/London',
      registration: 'form',
      archived: false,
      summary: 'Readiness session.',
    })

    const sendEmailMock = vi.fn().mockResolvedValue({ logged: true })
    const createMock = vi.fn(async ({ collection, data }) => ({
      id: `${collection}-1`,
      ...data,
    }))

    mockState.getPayloadClient.mockResolvedValue({
      count: vi.fn().mockResolvedValue({ totalDocs: 0 }),
      find: vi.fn().mockResolvedValue({ totalDocs: 0, docs: [] }),
      create: createMock,
      findByID: vi.fn().mockResolvedValue({
        id: 'evt-web',
        _status: 'published',
        type: 'event',
        kind: 'webinar',
        registration: 'form',
        slug: 'ukvi-webinar',
        title: 'UKVI Readiness Webinar',
        dateLabel: '30 September 2099',
        startDate: '2099-09-30',
        startTime: '10:00',
        endTime: '11:00',
        timeZone: 'Europe/London',
        meetLink: 'https://meet.google.com/live-link-123',
        archived: false,
      }),
      sendEmail: sendEmailMock,
    })

    const fd = new FormData()
    fd.set('slug', 'ukvi-webinar')
    fd.set('name', 'Samira Patel')
    fd.set('email', 'samira@college.ac.uk')
    fd.set('organisation', 'Midlands College')

    const result = await registerForEvent({ status: 'idle' }, fd)
    expect(result.status).toBe('sent')

    expect(sendEmailMock).toHaveBeenCalledTimes(1)
    const msg = sendEmailMock.mock.calls[0]![0]
    expect(msg.to).toBe('samira@college.ac.uk')
    expect(msg.text).toContain('https://meet.google.com/live-link-123')
    expect(msg.text).toContain(DO_NOT_SHARE_MEET_NOTICE)
    expect(msg.attachments[0].filename).toBe('invite.ics')
    expect(msg.attachments[0].content).toContain('DTSTART;TZID=Europe/London:20990930T100000')

    // Stored 1 registration + 2 default webinar reminders (1d, 1h)
    const reminderCreates = createMock.mock.calls.filter(
      (c) => c[0].collection === 'email-reminders',
    )
    expect(reminderCreates).toHaveLength(2)
  })
})

describe('D9: joining-link and one-off update endpoints', () => {
  it('returns 403 when user lacks registrations.email permission', async () => {
    const editorOnly = {
      id: 'u1',
      collection: 'users',
      accountStatus: 'active',
      role: { id: 'r1', fullAccess: false, permissions: ['events.edit', 'registrations.view'] },
      extraPermissions: [],
    }

    await expect(sendJoiningLinkHandler(reqWithUser(editorOnly))).rejects.toThrow(/permission/i)
    await expect(sendOneOffUpdateHandler(reqWithUser(editorOnly))).rejects.toThrow(/permission/i)
  })

  it('sends joining link to stale recipients and one-off update to all registrants, recording audit rows', async () => {
    const sendEmailMock = vi.fn().mockResolvedValue({ logged: true })
    const auditCreates: Array<Record<string, unknown>> = []
    const emailUser = {
      id: 'u2',
      email: 'events@sams-admin.com',
      collection: 'users',
      accountStatus: 'active',
      role: { id: 'r2', fullAccess: false, permissions: ['registrations.email'] },
      extraPermissions: [],
    }

    const payload = {
      findByID: vi.fn().mockResolvedValue({
        id: 'evt-1',
        _status: 'published',
        type: 'event',
        kind: 'webinar',
        slug: 'webinar-1',
        title: 'Webinar 1',
        startDate: '2026-10-01',
        startTime: '11:00',
        timeZone: 'Europe/London',
        meetLink: 'https://meet.google.com/new-room-999',
      }),
      find: vi.fn(async ({ collection }) => {
        if (collection === 'registrations') {
          return {
            docs: [
              { id: 'reg-stale', name: 'Old Recipient', email: 'old@uni.ac.uk' },
              { id: 'reg-fresh', name: 'Fresh Recipient', email: 'fresh@uni.ac.uk' },
            ],
          }
        }
        if (collection === 'email-log') {
          return {
            docs: [
              {
                id: 'log-old',
                registration: 'reg-stale',
                meetLink: 'https://meet.google.com/old-room-111',
                sentAt: '2026-09-01T10:00:00Z',
              },
              {
                id: 'log-fresh',
                registration: 'reg-fresh',
                meetLink: 'https://meet.google.com/new-room-999',
                sentAt: '2026-09-02T10:00:00Z',
              },
            ],
          }
        }
        return { docs: [] }
      }),
      create: vi.fn(async ({ collection, data }) => {
        if (collection === 'audit-log') auditCreates.push(data)
        return { id: 'created-1', ...data }
      }),
      sendEmail: sendEmailMock,
    } as unknown as Payload

    const linkRes = await sendJoiningLinkHandler(reqWithUser(emailUser, { payload }))
    expect(linkRes.status).toBe(200)
    const linkJson = await linkRes.json()
    expect(linkJson).toEqual({ sent: 1, recipients: 1, totalRegistrations: 2 })
    expect(sendEmailMock).toHaveBeenCalledTimes(1)
    expect(sendEmailMock.mock.calls[0]![0].to).toBe('old@uni.ac.uk')

    const updateRes = await sendOneOffUpdateHandler(
      reqWithUser(emailUser, {
        payload,
        json: async () => ({ subject: 'Room change', message: 'Hi {first_name}, new info.' }),
      }),
    )
    expect(updateRes.status).toBe(200)
    const updateJson = await updateRes.json()
    expect(updateJson).toEqual({ sent: 2, recipients: 2, totalRegistrations: 2 })
    expect(auditCreates).toHaveLength(2)
    expect(auditCreates[0]?.action).toBe('email.send')
    expect(auditCreates[1]?.action).toBe('email.send')
  })
})
