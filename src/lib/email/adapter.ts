import type { EmailAdapter, SendEmailOptions } from 'payload'

export const EMAIL_KINDS = [
  'confirmation',
  'reminder',
  'joining-link',
  'update',
  'invitation',
  'code',
  'reset',
] as const

export type EmailKind = (typeof EMAIL_KINDS)[number]

export type EmailSendMeta = {
  kind?: EmailKind
  eventId?: string | null
  registrationId?: string | null
  meetLink?: string | null
}

export type EmailTransportResult = {
  messageId?: string
}

export type EmailTransport = (
  message: SendEmailOptions & { from: string },
) => Promise<EmailTransportResult | void>

export type SamsEmailAdapterOptions = {
  from?: string
  transportUrl?: string
  defaultFromName?: string
  transport?: EmailTransport
}

const HEADER_KIND = 'x-sams-kind'
const HEADER_EVENT_ID = 'x-sams-event-id'
const HEADER_REGISTRATION_ID = 'x-sams-registration-id'
const HEADER_MEET_LINK = 'x-sams-meet-link'

/** Attaches internal email-log tracking metadata headers onto a Payload email message. */
export function emailMetaHeaders(meta: EmailSendMeta): Record<string, string> {
  const headers: Record<string, string> = {}
  if (meta.kind) headers[HEADER_KIND] = meta.kind
  if (meta.eventId) headers[HEADER_EVENT_ID] = String(meta.eventId)
  if (meta.registrationId) headers[HEADER_REGISTRATION_ID] = String(meta.registrationId)
  if (meta.meetLink) headers[HEADER_MEET_LINK] = meta.meetLink
  return headers
}

export function isEmailSenderConfigured(
  from = process.env.EMAIL_FROM,
  transportUrl = process.env.EMAIL_TRANSPORT_URL,
): boolean {
  return Boolean(from?.trim() && transportUrl?.trim())
}

export function formatEmailFrom(from = process.env.EMAIL_FROM): string {
  return from?.trim() || 'events@samsglobal.co.uk'
}

function normalizeAddressList(value: SendEmailOptions['to']): string {
  if (!value) return ''
  const items = Array.isArray(value) ? value : [value]
  return items
    .map((item) => {
      if (typeof item === 'string') return item.trim()
      if (item && typeof item === 'object' && 'address' in item) {
        return String(item.address).trim()
      }
      return ''
    })
    .filter(Boolean)
    .join(', ')
}

function readHeaderString(
  headers: SendEmailOptions['headers'],
  target: string,
): string | undefined {
  if (!headers) return undefined
  const lowerTarget = target.toLowerCase()
  if (Array.isArray(headers)) {
    const match = headers.find((h) => h.key.toLowerCase() === lowerTarget)
    return match ? String(match.value) : undefined
  }
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === lowerTarget) {
      if (typeof v === 'string') return v
      if (Array.isArray(v) && v.length > 0) return String(v[0])
      if (v && typeof v === 'object' && 'value' in v) return String(v.value)
    }
  }
  return undefined
}

function stripInternalHeaders(
  headers: SendEmailOptions['headers'],
): SendEmailOptions['headers'] | undefined {
  if (!headers) return undefined
  const internal = new Set([
    HEADER_KIND,
    HEADER_EVENT_ID,
    HEADER_REGISTRATION_ID,
    HEADER_MEET_LINK,
  ])
  if (Array.isArray(headers)) {
    const filtered = headers.filter((h) => !internal.has(h.key.toLowerCase()))
    return filtered.length ? filtered : undefined
  }
  const filtered: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(headers as Record<string, unknown>)) {
    if (!internal.has(k.toLowerCase())) filtered[k] = v
  }
  return Object.keys(filtered).length
    ? (filtered as SendEmailOptions['headers'])
    : undefined
}

function inferKind(message: SendEmailOptions): EmailKind {
  const rawKind = readHeaderString(message.headers, HEADER_KIND)
  if (rawKind && (EMAIL_KINDS as readonly string[]).includes(rawKind)) {
    return rawKind as EmailKind
  }
  const subject = (message.subject ?? '').toLowerCase()
  if (subject.includes('invite') || subject.includes('invitation')) return 'invitation'
  if (subject.includes('reset') || subject.includes('password')) return 'reset'
  if (subject.includes('code') || subject.includes('verification')) return 'code'
  return 'update'
}

async function sendViaWebhook(
  transportUrl: string,
  message: SendEmailOptions & { from: string },
): Promise<EmailTransportResult> {
  if (transportUrl.startsWith('http://') || transportUrl.startsWith('https://')) {
    const response = await fetch(transportUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        from: message.from,
        to: message.to,
        subject: message.subject,
        text: message.text,
        html: message.html,
        attachments: message.attachments,
      }),
    })
    if (!response.ok) {
      throw new Error(`Email webhook returned HTTP ${response.status}`)
    }
    return { messageId: `http-${response.status}` }
  }
  throw new Error(
    'EMAIL_TRANSPORT_URL is configured with an unsupported scheme; install an SMTP transport or set an HTTPS webhook URL.',
  )
}

/**
 * Custom Payload email adapter (spec 19 D1, FR-EM-8).
 * When `EMAIL_FROM` or `EMAIL_TRANSPORT_URL` is unset/empty, logs every message into
 * `email-log` with `status: 'logged'` and calls no outbound transport.
 */
export function samsEmailAdapter(options: SamsEmailAdapterOptions = {}): EmailAdapter {
  const defaultFromAddress = options.from?.trim() || 'events@samsglobal.co.uk'
  const defaultFromName = options.defaultFromName?.trim() || 'SAMS Global'

  return ({ payload }) => ({
    name: 'sams-email-adapter',
    defaultFromAddress,
    defaultFromName,
    sendEmail: async (message: SendEmailOptions) => {
      const fromEnv = options.from ?? process.env.EMAIL_FROM ?? ''
      const transportUrlEnv = options.transportUrl ?? process.env.EMAIL_TRANSPORT_URL ?? ''
      const configured = isEmailSenderConfigured(fromEnv, transportUrlEnv)

      const to = normalizeAddressList(message.to)
      const subject = message.subject?.trim() || '(no subject)'
      const kind = inferKind(message)
      const eventId = readHeaderString(message.headers, HEADER_EVENT_ID)
      const registrationId = readHeaderString(message.headers, HEADER_REGISTRATION_ID)
      const meetLink = readHeaderString(message.headers, HEADER_MEET_LINK)
      const sentAt = new Date().toISOString()

      const baseLog = {
        to: to || '(missing recipient)',
        subject,
        kind,
        ...(eventId ? { event: eventId } : {}),
        ...(registrationId ? { registration: registrationId } : {}),
        ...(meetLink ? { meetLink } : {}),
        sentAt,
      }

      if (!configured) {
        const entry = await payload.create({
          collection: 'email-log',
          overrideAccess: true,
          data: {
            ...baseLog,
            status: 'logged',
          },
        })
        return { logged: true, id: entry.id }
      }

      const outbound: SendEmailOptions & { from: string } = {
        ...message,
        from:
          typeof message.from === 'string' && message.from.trim()
            ? message.from.trim()
            : `${defaultFromName} <${fromEnv.trim()}>`,
        headers: stripInternalHeaders(message.headers),
      }

      try {
        const result = options.transport
          ? await options.transport(outbound)
          : await sendViaWebhook(transportUrlEnv.trim(), outbound)

        const entry = await payload.create({
          collection: 'email-log',
          overrideAccess: true,
          data: {
            ...baseLog,
            status: 'sent',
          },
        })
        return { logged: false, id: entry.id, ...(result ?? {}) }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err)
        await payload.create({
          collection: 'email-log',
          overrideAccess: true,
          data: {
            ...baseLog,
            status: 'failed',
            error: errorMessage.slice(0, 1000),
          },
        })
        throw err
      }
    },
  })
}
