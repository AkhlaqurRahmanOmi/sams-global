import { getServerSideURL } from '../getURL'
import { lexicalToMarkdown } from '../richtext/paste'
import { buildEventIcs } from './ics'
import { safeTimeZone } from './schedule'

export const DEFAULT_CONFIRMATION_SUBJECT = 'Your place is confirmed: {event}'
export const DEFAULT_CONFIRMATION_BODY =
  'Hi {first_name},\n\nThank you for registering for {event}. Your place is confirmed and a calendar invite is attached.'

export const DEFAULT_REMINDER_SUBJECT = 'Reminder: {event} starts soon'
export const DEFAULT_REMINDER_BODY =
  'Hi {first_name},\n\nJust a quick reminder that {event} is coming up soon. Everything you need to attend is below.'

export const DO_NOT_SHARE_MEET_NOTICE =
  'Please do not share this link — it is only for registered attendees.'

export type EventEmailRenderKind = 'confirmation' | 'reminder' | 'joining-link' | 'update'

export type EventForEmail = {
  id: string | number
  slug: string
  title: string
  kind?: string | null
  dateLabel?: string | null
  startDate: string
  endDate?: string | null
  startTime?: string | null
  endTime?: string | null
  timeZone?: string | null
  location?: string | null
  meetLink?: string | null
  email?: {
    confirmationSubject?: string | null
    confirmationBody?: unknown
    reminderSubject?: string | null
    reminderBody?: unknown
  } | null
}

export function extractFirstName(fullName?: string | null): string {
  const trimmed = (fullName ?? '').trim()
  if (!trimmed) return 'there'
  return trimmed.split(/\s+/)[0] || 'there'
}

export function fillPlaceholders(
  template: string,
  vars: { firstName: string; eventTitle: string },
): string {
  return template
    .replace(/\{first_name\}/g, vars.firstName)
    .replace(/\{event\}/g, vars.eventTitle)
}

export function bodyToMarkdown(body: unknown): string {
  if (typeof body === 'string') return body
  if (body && typeof body === 'object') return lexicalToMarkdown(body)
  return ''
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function markdownParagraphsToHtml(markdown: string): string {
  const blocks = markdown.trim().split(/\n{2,}/).filter(Boolean)
  return blocks
    .map((block) => {
      const escaped = escapeHtml(block)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(
          /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
          '<a href="$2" rel="noopener noreferrer">$1</a>',
        )
        .replace(/\n/g, '<br>')
      return `<p>${escaped}</p>`
    })
    .join('\n')
}

export function buildEventEmail(params: {
  event: EventForEmail
  recipientName: string
  kind: EventEmailRenderKind
  subjectOverride?: string | null
  bodyOverride?: unknown
  siteUrl?: string
}): {
  subject: string
  text: string
  html: string
  ics: { filename: string; content: string; contentType: string }
} {
  const { event, recipientName, kind } = params
  const baseUrl = (params.siteUrl ?? getServerSideURL()).replace(/\/+$/, '')
  const eventUrl = `${baseUrl}/events-and-insights/${event.slug}/`
  const firstName = extractFirstName(recipientName)
  const vars = { firstName, eventTitle: event.title }

  const rawSubject =
    params.subjectOverride?.trim() ||
    (kind === 'confirmation'
      ? event.email?.confirmationSubject?.trim() || DEFAULT_CONFIRMATION_SUBJECT
      : kind === 'reminder'
        ? event.email?.reminderSubject?.trim() || DEFAULT_REMINDER_SUBJECT
        : kind === 'joining-link'
          ? `Updated joining link for ${event.title}`
          : `Update: ${event.title}`)

  const rawBody =
    bodyToMarkdown(params.bodyOverride).trim() ||
    (kind === 'confirmation'
      ? bodyToMarkdown(event.email?.confirmationBody).trim() || DEFAULT_CONFIRMATION_BODY
      : kind === 'reminder'
        ? bodyToMarkdown(event.email?.reminderBody).trim() || DEFAULT_REMINDER_BODY
        : kind === 'joining-link'
          ? `Hi {first_name},\n\nThe joining link for {event} has changed. Please use the updated link below.`
          : `Hi {first_name},\n\nHere is an update regarding {event}.`)

  const subject = fillPlaceholders(rawSubject, vars)
  const bodyMarkdown = fillPlaceholders(rawBody, vars)

  const tz = safeTimeZone(event.timeZone)
  const timeText = event.startTime
    ? event.endTime
      ? `${event.startTime}–${event.endTime} (${tz})`
      : `${event.startTime} (${tz})`
    : `All day / date only (${tz})`

  const detailLines: string[] = [
    `Event: ${event.title}`,
    `Date: ${event.dateLabel?.trim() || event.startDate}`,
    `Time: ${timeText}`,
  ]

  if (event.kind === 'webinar') {
    if (event.meetLink?.trim()) {
      detailLines.push(`Joining link: ${event.meetLink.trim()}`)
      detailLines.push(DO_NOT_SHARE_MEET_NOTICE)
    }
  } else if (event.location?.trim()) {
    detailLines.push(`Location: ${event.location.trim()}`)
  }

  detailLines.push(`Event page: ${eventUrl}`)

  const text = `${bodyMarkdown}\n\n---\n${detailLines.join('\n')}`

  const htmlDetails = detailLines
    .map((line) => {
      if (line.startsWith('Joining link: ')) {
        const href = escapeHtml(line.slice('Joining link: '.length))
        return `<li><strong>Joining link:</strong> <a href="${href}">${href}</a></li>`
      }
      if (line.startsWith('Event page: ')) {
        const href = escapeHtml(line.slice('Event page: '.length))
        return `<li><strong>Event page:</strong> <a href="${href}">${href}</a></li>`
      }
      if (line === DO_NOT_SHARE_MEET_NOTICE) {
        return `<li><strong>${escapeHtml(line)}</strong></li>`
      }
      const colonIdx = line.indexOf(': ')
      if (colonIdx > 0) {
        return `<li><strong>${escapeHtml(line.slice(0, colonIdx))}:</strong> ${escapeHtml(line.slice(colonIdx + 2))}</li>`
      }
      return `<li>${escapeHtml(line)}</li>`
    })
    .join('\n')

  const html = [
    '<div style="font-family:sans-serif;line-height:1.5;color:#111">',
    markdownParagraphsToHtml(bodyMarkdown),
    '<hr>',
    '<ul>',
    htmlDetails,
    '</ul>',
    '</div>',
  ].join('\n')

  const icsDescription = [
    event.dateLabel?.trim() || event.startDate,
    event.kind === 'webinar' && event.meetLink?.trim()
      ? `Joining link: ${event.meetLink.trim()}\n${DO_NOT_SHARE_MEET_NOTICE}`
      : null,
    `Event page: ${eventUrl}`,
  ]
    .filter(Boolean)
    .join('\n')

  const icsContent = buildEventIcs({
    uidKey: `event-${event.id}`,
    title: event.title,
    startDate: event.startDate,
    endDate: event.endDate,
    startTime: event.startTime,
    endTime: event.endTime,
    timeZone: tz,
    kind: event.kind,
    location: event.location,
    url: eventUrl,
    description: icsDescription,
  })

  return {
    subject,
    text,
    html,
    ics: {
      filename: 'invite.ics',
      content: icsContent,
      contentType: 'text/calendar; charset=utf-8',
    },
  }
}
