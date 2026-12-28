import { APIError, type CollectionBeforeValidateHook, type CollectionConfig } from 'payload'

import { areaAccess, fieldAccess, hiddenUnless, publishGuardHook } from '../access/guards'
import { auditContentAfterChange, auditContentAfterDelete } from '../hooks/audit'

import { isMonthOnly } from '@/lib/events/dates'
import { syncEventRemindersAfterChange } from '@/lib/email/reminders'
import { REMINDER_OFFSET_DEFS } from '@/lib/email/schedule'

import { hrefField } from '../fields/href'
import { validateNoBracketHint } from '../fields/noBracketHint'
import { richTextField } from '../fields/richText'
import { seoTab } from '../fields/seo'
import { revalidateEventsAfterChange, revalidateEventsAfterDelete } from '../hooks/revalidateTag'
import { createPublishedSlugLockHook } from '../hooks/slugLock'
import { eventEmailEndpoints } from '../endpoints/eventEmail'

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_24H_RE = /^\d{2}:\d{2}$/
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function validateIsoDate(value: unknown, required = false): true | string {
  if (value === undefined || value === null || value === '') {
    return required ? 'This field is required.' : true
  }
  if (typeof value !== 'string' || !ISO_DATE_RE.test(value.trim())) {
    return 'Use YYYY-MM-DD format.'
  }
  return true
}

function validateTime(value: unknown): true | string {
  if (value === undefined || value === null || value === '') {
    return true
  }
  if (typeof value !== 'string' || !TIME_24H_RE.test(value.trim())) {
    return 'Use HH:MM format (24-hour).'
  }
  return true
}

function validateSlug(value: unknown): true | string {
  if (typeof value !== 'string' || !value.trim()) {
    return 'Slug is required.'
  }
  const normalized = value.trim().toLowerCase()
  if (!SLUG_RE.test(normalized)) {
    return 'Slug must be lowercase letters, numbers, and hyphens.'
  }
  return true
}

export const validateAndCleanEvent: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  if (!data) return data

  if (typeof data.slug === 'string') {
    data.slug = data.slug.trim().toLowerCase()
  }

  const effectiveType = data.type ?? originalDoc?.type ?? 'event'
  const effectiveKind = data.kind ?? originalDoc?.kind
  const startDate = (data.startDate ?? originalDoc?.startDate) as string | undefined
  let endDate = (data.endDate ?? originalDoc?.endDate) as string | undefined
  const dateLabel = (data.dateLabel ?? originalDoc?.dateLabel) as string | undefined
  const registration = (data.registration ?? originalDoc?.registration ?? 'none') as string
  const registerUrl = (data.registerUrl ?? originalDoc?.registerUrl) as string | undefined
  const externalUrl = (data.externalUrl ?? originalDoc?.externalUrl) as string | undefined

  if (startDate && !endDate) {
    data.endDate = startDate
    endDate = startDate
  }

  if (startDate && endDate && endDate < startDate) {
    throw new APIError('End date must be on or after start date.', 400)
  }

  if (effectiveType === 'event') {
    if (!effectiveKind) {
      throw new APIError('Event kind is required for events.', 400)
    }
    if (
      effectiveKind === 'webinar' &&
      startDate &&
      endDate &&
      endDate > startDate &&
      !isMonthOnly(dateLabel)
    ) {
      throw new APIError(
        'A webinar must span a single day unless its date label is a month-only historical listing.',
        400,
      )
    }
    if (registration === 'external' && (!registerUrl || !registerUrl.trim())) {
      throw new APIError(
        'External registration URL is required when registration is external.',
        400,
      )
    }
  } else if (effectiveType === 'article') {
    if (!externalUrl || !externalUrl.trim()) {
      throw new APIError('Article URL is required for articles.', 400)
    }
  }

  const speakersSource = Array.isArray(data.speakers)
    ? data.speakers
    : Array.isArray(originalDoc?.speakers)
      ? originalDoc.speakers
      : []

  const speakerNames = new Set(
    speakersSource
      .map((s: { name?: string | null }) => (typeof s?.name === 'string' ? s.name.trim() : ''))
      .filter(Boolean),
  )

  if (Array.isArray(data.agenda)) {
    data.agenda = data.agenda.map(
      (day: {
        heading?: string | null
        sessions?: Array<{
          time?: string | null
          title?: string | null
          description?: string | null
          speakers?: string[] | null
        }> | null
      }) => {
        if (!Array.isArray(day?.sessions)) {
          return day
        }
        return {
          ...day,
          sessions: day.sessions.map((session) => {
            if (!Array.isArray(session?.speakers)) {
              return session
            }
            return {
              ...session,
              speakers: session.speakers.filter((name) => speakerNames.has(name.trim())),
            }
          }),
        }
      },
    )
  }

  return data
}

export const Events: CollectionConfig = {
  slug: 'events',
  access: areaAccess('events'),
  admin: {
    hidden: hiddenUnless('events.edit'),
    defaultColumns: ['title', 'type', 'kind', 'startDate', 'archived', '_status'],
    group: 'Events & Insights',
    useAsTitle: 'title',
    components: {
      views: {
        list: { Component: '/payload/admin/views/EventsListView#EventsListView' },
        edit: { root: { Component: '/payload/admin/views/EventsEditView#EventsEditView' } },
      },
    },
  },
  defaultSort: '-startDate',
  endpoints: eventEmailEndpoints,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Basics',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              validate: (value: unknown) => validateNoBracketHint(value, { required: true }),
            },
            {
              name: 'slug',
              type: 'text',
              index: true,
              required: true,
              unique: true,
              admin: {
                description: 'Lowercase URL slug. Locked once first published.',
              },
              validate: validateSlug,
            },
            {
              name: 'type',
              type: 'select',
              defaultValue: 'event',
              options: [
                { label: 'Event', value: 'event' },
                { label: 'Article', value: 'article' },
              ],
              required: true,
            },
            {
              name: 'kind',
              type: 'select',
              options: [
                { label: 'SAMS in-person event', value: 'in-person' },
                { label: 'Event we’re attending', value: 'attending' },
                { label: 'SAMS webinar', value: 'webinar' },
              ],
              admin: {
                condition: (data) => data?.type !== 'article',
              },
            },
            {
              name: 'organiser',
              type: 'text',
              admin: {
                condition: (data) => data?.type !== 'article',
              },
              validate: (value: unknown) => validateNoBracketHint(value),
            },
            {
              name: 'role',
              type: 'text',
              admin: {
                condition: (data) => data?.type !== 'article',
              },
              validate: (value: unknown) => validateNoBracketHint(value),
            },
            {
              name: 'featured',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                condition: (data) => data?.type !== 'article',
              },
            },
            {
              name: 'featureLabel',
              label: 'Featured badge label',
              type: 'text',
              admin: {
                condition: (data) => data?.type !== 'article' && Boolean(data?.featured),
              },
              validate: (value: unknown) => validateNoBracketHint(value),
            },
            {
              name: 'archived',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description: 'Archived events stay at their URL but leave all listings.',
              },
            },
          ],
        },
        {
          label: 'When and where',
          fields: [
            {
              name: 'startDate',
              label: 'Start date',
              type: 'text',
              required: true,
              admin: {
                description: 'YYYY-MM-DD',
              },
              validate: (value: unknown) => validateIsoDate(value, true),
            },
            {
              name: 'endDate',
              label: 'End date',
              type: 'text',
              admin: {
                description: 'YYYY-MM-DD. Defaults to start date if left blank.',
              },
              validate: (value: unknown) => validateIsoDate(value, false),
            },
            {
              name: 'dateLabel',
              label: 'Displayed date',
              type: 'text',
              required: true,
              admin: {
                description: 'As displayed, e.g. "15–16 September 2025" or "November 2025".',
              },
              validate: (value: unknown) => validateNoBracketHint(value, { required: true }),
            },
            {
              name: 'startTime',
              label: 'Start time',
              type: 'text',
              admin: {
                condition: (data) => data?.type !== 'article',
                description: 'HH:MM (24-hour local time)',
              },
              validate: validateTime,
            },
            {
              name: 'endTime',
              label: 'End time',
              type: 'text',
              admin: {
                condition: (data) => data?.type !== 'article',
                description: 'HH:MM (24-hour local time)',
              },
              validate: validateTime,
            },
            {
              name: 'timeZone',
              label: 'Time zone',
              type: 'text',
              defaultValue: 'Europe/London',
              admin: {
                condition: (data) => data?.type !== 'article',
                description: 'IANA time zone name, e.g. Europe/London.',
              },
            },
            {
              name: 'location',
              type: 'text',
              admin: {
                description: 'Venue/city for events, or publisher name for articles.',
              },
              validate: (value: unknown) => validateNoBracketHint(value),
            },
            {
              name: 'meetLink',
              label: 'Google Meet joining link',
              type: 'text',
              access: {
                read: fieldAccess('events.edit'),
                create: fieldAccess('events.edit'),
                update: fieldAccess('events.edit'),
              },
              admin: {
                condition: (data) => data?.type !== 'article' && data?.kind === 'webinar',
                description:
                  'Restricted to editors with events.edit and sent only to registered attendees.',
              },
              validate: (value: unknown) => {
                if (value === null || value === undefined || value === '') return true
                if (typeof value !== 'string') return 'Enter a valid https:// joining link.'
                const trimmed = value.trim()
                if (!trimmed) return true
                if (!trimmed.startsWith('https://') || /\s/.test(trimmed)) {
                  return 'Joining link must start with https:// and contain no spaces.'
                }
                return true
              },
            },
          ],
        },
        {
          label: 'Registration',
          fields: [
            {
              name: 'registration',
              type: 'select',
              defaultValue: 'none',
              options: [
                { label: 'SAMS registration form', value: 'form' },
                { label: 'Organiser / external link', value: 'external' },
                { label: 'Register your interest', value: 'interest' },
                { label: 'By invitation only', value: 'invite' },
                { label: 'None', value: 'none' },
              ],
              admin: {
                condition: (data) => data?.type !== 'article',
              },
            },
            hrefField({
              name: 'registerUrl',
              label: 'External registration URL',
              httpsOnly: true,
              admin: {
                condition: (data) =>
                  data?.type !== 'article' &&
                  (data?.registration === 'external' || data?.kind === 'attending'),
              },
            }),
          ],
        },
        {
          label: 'Text',
          fields: [
            {
              name: 'summary',
              type: 'textarea',
              required: true,
              validate: (value: unknown) => validateNoBracketHint(value, { required: true }),
            },
            {
              name: 'about',
              type: 'textarea',
              admin: {
                condition: (data) => data?.type !== 'article',
                description:
                  'Plain text; blank lines separate paragraphs, "- " lines form bullets.',
              },
              validate: (value: unknown) => validateNoBracketHint(value),
            },
            {
              name: 'recap',
              type: 'textarea',
              admin: {
                condition: (data) => data?.type !== 'article',
                description:
                  'Plain text; blank lines separate paragraphs, "- " lines form bullets.',
              },
              validate: (value: unknown) => validateNoBracketHint(value),
            },
            {
              name: 'details',
              label: 'Event details',
              type: 'textarea',
              admin: {
                condition: (data) => data?.type !== 'article' && data?.kind === 'in-person',
                description: 'Additional plain-text details for in-person events.',
              },
              validate: (value: unknown) => validateNoBracketHint(value),
            },
          ],
        },
        {
          label: 'Speakers and agenda',
          fields: [
            {
              name: 'speakers',
              type: 'array',
              admin: {
                condition: (data) => data?.type !== 'article',
              },
              fields: [
                {
                  name: 'name',
                  type: 'text',
                  required: true,
                  validate: (value: unknown) => validateNoBracketHint(value, { required: true }),
                },
                {
                  name: 'role',
                  type: 'text',
                  validate: (value: unknown) => validateNoBracketHint(value),
                },
                {
                  name: 'org',
                  label: 'Organisation',
                  type: 'text',
                  validate: (value: unknown) => validateNoBracketHint(value),
                },
              ],
            },
            {
              name: 'agenda',
              type: 'array',
              admin: {
                condition: (data) => data?.type !== 'article' && data?.kind === 'in-person',
              },
              fields: [
                {
                  name: 'heading',
                  type: 'text',
                  validate: (value: unknown) => validateNoBracketHint(value),
                },
                {
                  name: 'sessions',
                  type: 'array',
                  fields: [
                    {
                      name: 'time',
                      type: 'text',
                      validate: (value: unknown) => validateNoBracketHint(value),
                    },
                    {
                      name: 'title',
                      type: 'text',
                      validate: (value: unknown) => validateNoBracketHint(value),
                    },
                    {
                      name: 'description',
                      type: 'textarea',
                      validate: (value: unknown) => validateNoBracketHint(value),
                    },
                    {
                      name: 'speakers',
                      type: 'text',
                      hasMany: true,
                      admin: {
                        description: 'Speaker names matching the Speakers list on this event.',
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Links',
          fields: [
            hrefField({
              name: 'externalUrl',
              label: 'Article URL',
              httpsOnly: true,
              admin: {
                condition: (data) => data?.type === 'article',
              },
            }),
            hrefField({
              name: 'recordingUrl',
              label: 'Recording URL',
              httpsOnly: true,
              admin: {
                condition: (data) => data?.type !== 'article',
              },
            }),
            hrefField({
              name: 'articleUrl',
              label: 'Write-up article URL',
              httpsOnly: true,
              admin: {
                condition: (data) => data?.type !== 'article',
              },
            }),
            hrefField({
              name: 'slidesUrl',
              label: 'Slides URL',
              httpsOnly: true,
              admin: {
                condition: (data) => data?.type !== 'article',
              },
            }),
          ],
        },
        {
          label: 'Emails',
          fields: [
            {
              name: 'email',
              type: 'group',
              access: {
                read: fieldAccess('events.edit'),
                create: fieldAccess('events.edit'),
                update: fieldAccess('events.edit'),
              },
              admin: {
                condition: (data) => data?.type !== 'article',
              },
              fields: [
                {
                  name: 'confirmationSubject',
                  label: 'Confirmation subject',
                  type: 'text',
                  admin: {
                    description: 'Supports {first_name} and {event}.',
                  },
                },
                richTextField({
                  name: 'confirmationBody',
                  label: 'Confirmation message',
                  description:
                    'Supports {first_name} and {event}. Event details and invite.ics are appended.',
                }),
                {
                  name: 'reminderOffsets',
                  label: 'Scheduled reminders',
                  type: 'select',
                  hasMany: true,
                  options: REMINDER_OFFSET_DEFS.map((o) => ({ label: o.label, value: o.value })),
                },
                {
                  name: 'reminderSubject',
                  label: 'Reminder subject',
                  type: 'text',
                  admin: {
                    description: 'Supports {first_name} and {event}.',
                  },
                },
                {
                  name: 'reminderBody',
                  label: 'Reminder message',
                  type: 'textarea',
                  admin: {
                    description: 'Supports {first_name} and {event}.',
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'Tracking',
          fields: [
            {
              name: 'trackingLinks',
              label: 'Tracking links',
              type: 'array',
              fields: [
                {
                  name: 'key',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'label',
                  type: 'text',
                  required: true,
                },
              ],
            },
          ],
        },
        seoTab,
      ],
    },
  ],
  hooks: {
    beforeValidate: [validateAndCleanEvent],
    beforeChange: [
      publishGuardHook(() => 'events'),
      createPublishedSlugLockHook('events', 'an event'),
    ],
    afterChange: [
      revalidateEventsAfterChange,
      auditContentAfterChange,
      syncEventRemindersAfterChange,
    ],
    afterDelete: [revalidateEventsAfterDelete, auditContentAfterDelete],
  },
  versions: {
    drafts: true,
  },
}
