'use server'

import { headers } from 'next/headers'

import {
  extractClientIp,
  hashIp,
  isOverLimit,
  rateLimitWindowStart,
} from '@/lib/contact/rate-limit'
import { isUpcomingEvent, todayIn } from '@/lib/events/dates'
import {
  cleanSource,
  type RegistrationActionState,
  type RegistrationFormValues,
  validateRegistration,
} from '@/lib/events/validate'
import { doneFactsFor } from '@/lib/events/view'
import { emailMetaHeaders } from '@/lib/email/adapter'
import { scheduleRemindersForRegistration, type ReminderEventDoc } from '@/lib/email/reminders'
import { buildEventEmail, type EventForEmail } from '@/lib/email/render'
import { getEventBySlug } from '@/lib/events-data'
import { getPayloadClient } from '@/lib/payload'

function readString(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

function firstNameFrom(name: string): string {
  return name.trim().split(/\s+/)[0] ?? ''
}

export async function registerForEvent(
  _prevState: RegistrationActionState,
  formData: FormData,
): Promise<RegistrationActionState> {
  const slug = readString(formData, 'slug').trim().toLowerCase()
  const source = cleanSource(readString(formData, 'source'))

  const values: RegistrationFormValues = {
    name: readString(formData, 'name'),
    email: readString(formData, 'email'),
    organisation: readString(formData, 'organisation'),
  }

  const honeypot = readString(formData, 'website').trim()
  if (honeypot.length > 0) {
    return {
      status: 'sent',
      firstName: firstNameFrom(values.name),
      title: 'this event',
      facts: [],
    }
  }

  try {
    const event = slug ? await getEventBySlug(slug) : null
    if (
      !event ||
      event.archived ||
      event.registration !== 'form' ||
      !isUpcomingEvent(event, todayIn(event.timeZone))
    ) {
      return {
        status: 'closed',
        message: 'Registration for this event is not open.',
        values,
      }
    }

    const validated = validateRegistration(values)
    if (!validated.ok) {
      return {
        status: 'invalid',
        errors: validated.errors,
        values,
      }
    }

    const requestHeaders = await headers()
    const ip = extractClientIp(requestHeaders)
    const secret = process.env.PAYLOAD_SECRET ?? ''
    const ipHash = hashIp(ip, secret)

    const payload = await getPayloadClient()
    const { totalDocs } = await payload.count({
      collection: 'registrations',
      overrideAccess: true,
      where: {
        and: [
          { ipHash: { equals: ipHash } },
          { createdAt: { greater_than_equal: rateLimitWindowStart() } },
        ],
      },
    })

    if (isOverLimit(totalDocs)) {
      return {
        status: 'limited',
        message:
          'You have sent several requests recently. Please wait a few minutes or contact us directly.',
        values,
      }
    }

    const normalizedEmail = validated.data.email.toLowerCase()
    const existing = await payload.find({
      collection: 'registrations',
      depth: 0,
      limit: 1,
      overrideAccess: true,
      where: {
        and: [{ event: { equals: event.id } }, { email: { equals: normalizedEmail } }],
      },
    })

    if (existing.totalDocs === 0) {
      const created = await payload.create({
        collection: 'registrations',
        overrideAccess: true,
        data: {
          event: event.id,
          name: validated.data.name,
          email: normalizedEmail,
          organisation: validated.data.organisation,
          ...(source ? { source } : {}),
          ipHash,
        },
      })

      const fullEventDoc = (await payload
        .findByID({
          collection: 'events',
          id: event.id,
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null)) as (EventForEmail & ReminderEventDoc) | null

      const emailEvent: EventForEmail & ReminderEventDoc = fullEventDoc ?? {
        id: event.id,
        slug: event.slug,
        title: event.title,
        kind: event.kind,
        dateLabel: event.dateLabel,
        startDate: event.startDate,
        endDate: event.endDate,
        startTime: event.startTime,
        endTime: event.endTime,
        timeZone: event.timeZone,
        location: event.location,
        _status: 'published',
        type: 'event',
        registration: event.registration,
        archived: event.archived,
      }

      const mail = buildEventEmail({
        event: emailEvent,
        recipientName: validated.data.name,
        kind: 'confirmation',
      })

      await payload.sendEmail({
        to: normalizedEmail,
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
        attachments: [mail.ics],
        headers: emailMetaHeaders({
          kind: 'confirmation',
          eventId: String(emailEvent.id),
          registrationId: String(created.id),
          meetLink: emailEvent.kind === 'webinar' ? (emailEvent.meetLink ?? undefined) : undefined,
        }),
      })

      await scheduleRemindersForRegistration({
        payload,
        event: emailEvent,
        registrationId: created.id,
      })
    }

    return {
      status: 'sent',
      firstName: firstNameFrom(validated.data.name),
      title: event.title,
      facts: doneFactsFor(event),
    }
  } catch (error) {
    console.error('Event registration failed', error)
    return {
      status: 'error',
      message:
        'We couldn’t complete your registration. Nothing was saved. Please try again or contact us directly.',
      values,
    }
  }
}
