import { safeTimeZone } from './schedule'

export type EventIcsInput = {
  uidKey: string
  title: string
  startDate: string
  endDate?: string | null
  startTime?: string | null
  endTime?: string | null
  timeZone?: string | null
  kind?: string | null
  location?: string | null
  url?: string | null
  description?: string | null
  now?: Date
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function toCompactDate(isoDate: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim())
  if (!m) throw new Error(`Invalid ISO date for ICS: "${isoDate}"`)
  return `${m[1]}${m[2]}${m[3]}`
}

function addDaysCompact(isoDate: string, days: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim())
  if (!m) throw new Error(`Invalid ISO date for ICS: "${isoDate}"`)
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days))
  return `${dt.getUTCFullYear()}${pad2(dt.getUTCMonth() + 1)}${pad2(dt.getUTCDate())}`
}

function parseHHMM(value?: string | null): [number, number] | null {
  const m = /^(\d{2}):(\d{2})$/.exec((value ?? '').trim())
  if (!m) return null
  return [Number(m[1]), Number(m[2])]
}

function toCompactUtcStamp(date: Date): string {
  return `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
}

/**
 * Generates an RFC 5545 calendar invite (.ics) for an event (FR-EM-6).
 * Uses `TZID` local datetimes when times exist, or `VALUE=DATE` all-day dates when omitted.
 */
export function buildEventIcs(input: EventIcsInput): string {
  const tz = safeTimeZone(input.timeZone)
  const startHHMM = parseHHMM(input.startTime)
  const endHHMM = parseHHMM(input.endTime)
  const effectiveEndDate =
    input.endDate && input.endDate >= input.startDate ? input.endDate : input.startDate

  let dtStartLine: string
  let dtEndLine: string

  if (startHHMM) {
    const startCompact = toCompactDate(input.startDate)
    dtStartLine = `DTSTART;TZID=${tz}:${startCompact}T${pad2(startHHMM[0])}${pad2(startHHMM[1])}00`

    if (endHHMM) {
      const endCompact = toCompactDate(effectiveEndDate)
      dtEndLine = `DTEND;TZID=${tz}:${endCompact}T${pad2(endHHMM[0])}${pad2(endHHMM[1])}00`
    } else {
      const endTotalMins = startHHMM[0] * 60 + startHHMM[1] + 60
      const overflowDays = Math.floor(endTotalMins / (24 * 60))
      const endH = Math.floor((endTotalMins % (24 * 60)) / 60)
      const endM = endTotalMins % 60
      const endCompact =
        overflowDays > 0
          ? addDaysCompact(effectiveEndDate, overflowDays)
          : toCompactDate(effectiveEndDate)
      dtEndLine = `DTEND;TZID=${tz}:${endCompact}T${pad2(endH)}${pad2(endM)}00`
    }
  } else {
    dtStartLine = `DTSTART;VALUE=DATE:${toCompactDate(input.startDate)}`
    // RFC 5545 VALUE=DATE DTEND is exclusive of the last day
    dtEndLine = `DTEND;VALUE=DATE:${addDaysCompact(effectiveEndDate, 1)}`
  }

  const location =
    input.kind === 'webinar' ? input.location?.trim() || 'Online webinar' : (input.location ?? '').trim()

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SAMS Global//Events//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${escapeIcsText(input.uidKey)}@samsglobal.co.uk`,
    `DTSTAMP:${toCompactUtcStamp(input.now ?? new Date())}`,
    dtStartLine,
    dtEndLine,
    `SUMMARY:${escapeIcsText(input.title)}`,
  ]

  if (location) lines.push(`LOCATION:${escapeIcsText(location)}`)
  if (input.url) lines.push(`URL:${input.url.trim()}`)
  if (input.description) lines.push(`DESCRIPTION:${escapeIcsText(input.description)}`)

  lines.push('END:VEVENT', 'END:VCALENDAR')

  return `${lines.join('\r\n')}\r\n`
}
