import { type Payload, type PayloadRequest, type SanitizedCollectionConfig } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import {
  reschedulePendingRemindersForEvent,
  scheduleRemindersForRegistration,
  syncEventRemindersAfterChange,
} from '@/lib/email/reminders'
import { fetchPublishedEvents } from '@/lib/events-data'
import { EmailReminders } from '@/payload/collections/EmailReminders'
import { Events } from '@/payload/collections/Events'

function reqWithUser(user: Record<string, unknown> | null): PayloadRequest {
  return {
    context: {},
    user,
    payload: {},
  } as unknown as PayloadRequest
}

function findField(fields: unknown[], name: string): Record<string, unknown> | undefined {
  for (const field of fields as Array<Record<string, unknown>>) {
    if (field.name === name) return field
    if (field.type === 'tabs' && Array.isArray(field.tabs)) {
      for (const tab of field.tabs as Array<{ fields?: unknown[] }>) {
        if (tab.fields) {
          const hit = findField(tab.fields, name)
          if (hit) return hit
        }
      }
    }
    if (Array.isArray(field.fields)) {
      const hit = findField(field.fields, name)
      if (hit) return hit
    }
  }
  return undefined
}

vi.mock('payload', async (importOriginal) => {
  const actual = await importOriginal<typeof import('payload')>()
  return {
    ...actual,
    getPayload: vi.fn(async () => ({
      find: vi.fn().mockResolvedValue({
        docs: [
          {
            id: 'evt-pub-1',
            slug: 'webinar-one',
            type: 'event',
            kind: 'webinar',
            title: 'Webinar One',
            dateLabel: '20 July 2026',
            startDate: '2026-07-20',
            startTime: '14:00',
            endTime: '15:00',
            timeZone: 'Europe/London',
            registration: 'form',
            summary: 'Live compliance briefing.',
            meetLink: 'https://meet.google.com/secret-room-xyz',
            email: {
              confirmationSubject: 'Private subject',
              reminderOffsets: ['1d', '1h'],
            },
            archived: false,
            featured: false,
          },
        ],
      }),
    })),
  }
})

describe('D5: meetLink & email fields visibility and public isolation', () => {
  it('restricts meetLink and email fields to events.edit and strips them from public queries', async () => {
    const meetField = findField(Events.fields, 'meetLink')
    const emailGroup = findField(Events.fields, 'email')
    expect(meetField).toBeDefined()
    expect(emailGroup).toBeDefined()

    const noAccessUser = {
      id: 'u1',
      collection: 'users',
      accountStatus: 'active',
      role: { id: 'r1', fullAccess: false, permissions: ['registrations.view'] },
      extraPermissions: [],
    }
    const eventEditor = {
      id: 'u2',
      collection: 'users',
      accountStatus: 'active',
      role: { id: 'r2', fullAccess: false, permissions: ['events.edit'] },
      extraPermissions: [],
    }

    type FieldReadFn = (args: { req: PayloadRequest }) => Promise<boolean> | boolean
    const meetRead = (meetField!.access as { read: FieldReadFn }).read
    const emailRead = (emailGroup!.access as { read: FieldReadFn }).read
    expect(await meetRead({ req: reqWithUser(null) })).toBe(false)
    expect(await meetRead({ req: reqWithUser(noAccessUser) })).toBe(false)
    expect(await meetRead({ req: reqWithUser(eventEditor) })).toBe(true)
    expect(await emailRead({ req: reqWithUser(null) })).toBe(false)
    expect(await emailRead({ req: reqWithUser(eventEditor) })).toBe(true)

    const publicEvents = await fetchPublishedEvents()
    expect(publicEvents).toHaveLength(1)
    expect(publicEvents[0]).not.toHaveProperty('meetLink')
    expect(publicEvents[0]).not.toHaveProperty('email')
    expect(JSON.stringify(publicEvents)).not.toContain('secret-room-xyz')
  })
})

describe('D6: EmailReminders scheduling and reschedule rules', () => {
  it('schedules reminders on registration only for published events (never drafts)', async () => {
    const createMock = vi.fn().mockResolvedValue({ id: 'rem-1' })
    const payload = {
      find: vi.fn().mockResolvedValue({ docs: [] }),
      create: createMock,
    } as unknown as Payload

    const draftCount = await scheduleRemindersForRegistration({
      payload,
      event: {
        id: 'evt-draft',
        _status: 'draft',
        type: 'event',
        kind: 'webinar',
        registration: 'form',
        startDate: '2026-08-20',
        startTime: '14:00',
        timeZone: 'Europe/London',
      },
      registrationId: 'reg-1',
      now: new Date('2026-08-01T10:00:00Z'),
    })
    expect(draftCount).toBe(0)
    expect(createMock).not.toHaveBeenCalled()

    const pubCount = await scheduleRemindersForRegistration({
      payload,
      event: {
        id: 'evt-pub',
        _status: 'published',
        type: 'event',
        kind: 'webinar',
        registration: 'form',
        startDate: '2026-08-20',
        startTime: '14:00',
        timeZone: 'Europe/London',
      },
      registrationId: 'reg-1',
      now: new Date('2026-08-01T10:00:00Z'),
    })
    // Default webinar offsets: 1d and 1h
    expect(pubCount).toBe(2)
    expect(createMock).toHaveBeenCalledTimes(2)
    const offsetsCreated = createMock.mock.calls.map((c) => c[0].data.offset)
    expect(offsetsCreated).toEqual(['1d', '1h'])
  })

  it('deletes only pending rows on published reschedule, keeps sent rows untouched, and ignores drafts', async () => {
    const deleteMock = vi.fn().mockResolvedValue({ docs: [] })
    const createMock = vi.fn().mockResolvedValue({ id: 'rem-new' })
    const findMock = vi
      .fn()
      // registrations
      .mockResolvedValueOnce({ docs: [{ id: 'reg-1' }] })
      // already sent/claimed reminders: 1d was already sent!
      .mockResolvedValueOnce({ docs: [{ id: 'rem-sent', registration: 'reg-1', offset: '1d', status: 'sent' }] })

    const payload = {
      delete: deleteMock,
      find: findMock,
      create: createMock,
    } as unknown as Payload

    // Draft save must do nothing
    const draftRes = await reschedulePendingRemindersForEvent({
      payload,
      event: {
        id: 'evt-1',
        _status: 'draft',
        type: 'event',
        kind: 'webinar',
        registration: 'form',
        startDate: '2026-09-10',
      },
    })
    expect(draftRes).toEqual({ deletedPending: false, created: 0 })
    expect(deleteMock).not.toHaveBeenCalled()

    // Published reschedule deletes ONLY pending, leaves sent 1d untouched, creates new 1h pending
    const pubRes = await reschedulePendingRemindersForEvent({
      payload,
      event: {
        id: 'evt-1',
        _status: 'published',
        type: 'event',
        kind: 'webinar',
        registration: 'form',
        startDate: '2026-09-12',
        startTime: '14:00',
        timeZone: 'Europe/London',
      },
      now: new Date('2026-09-01T00:00:00Z'),
    })

    expect(deleteMock).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'email-reminders',
        where: {
          and: [{ event: { equals: 'evt-1' } }, { status: { equals: 'pending' } }],
        },
      }),
    )
    expect(pubRes.created).toBe(1)
    expect(createMock).toHaveBeenCalledTimes(1)
    expect(createMock.mock.calls[0]![0].data.offset).toBe('1h')

    // Hook also ignores draft saves cleanly
    const hookPayload = { delete: vi.fn(), find: vi.fn(), create: vi.fn() } as unknown as Payload
    await syncEventRemindersAfterChange({
      collection: Events as unknown as SanitizedCollectionConfig,
      context: {},
      data: {},
      doc: { id: 'evt-1', _status: 'draft', startDate: '2026-09-15' },
      operation: 'update',
      previousDoc: { id: 'evt-1', _status: 'published', startDate: '2026-09-12' },
      req: { payload: hookPayload, context: {} } as unknown as PayloadRequest,
    })
    expect(hookPayload.delete).not.toHaveBeenCalled()
    expect(EmailReminders.slug).toBe('email-reminders')
  })
})
