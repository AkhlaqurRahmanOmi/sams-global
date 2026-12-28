export const REMINDER_OFFSETS = ['1w', '3d', '1d', '3h', '1h', '15m'] as const

export type ReminderOffset = (typeof REMINDER_OFFSETS)[number]

export const REMINDER_OFFSET_DEFS: ReadonlyArray<{
  value: ReminderOffset
  label: string
  ms: number
}> = [
  { value: '1w', label: '1 week before', ms: 7 * 24 * 60 * 60 * 1000 },
  { value: '3d', label: '3 days before', ms: 3 * 24 * 60 * 60 * 1000 },
  { value: '1d', label: '1 day before', ms: 24 * 60 * 60 * 1000 },
  { value: '3h', label: '3 hours before', ms: 3 * 60 * 60 * 1000 },
  { value: '1h', label: '1 hour before', ms: 60 * 60 * 1000 },
  { value: '15m', label: '15 minutes before', ms: 15 * 60 * 1000 },
]

const OFFSET_MS_MAP = new Map<ReminderOffset, number>(
  REMINDER_OFFSET_DEFS.map((d) => [d.value, d.ms]),
)

const OFFSET_LABEL_MAP = new Map<ReminderOffset, string>(
  REMINDER_OFFSET_DEFS.map((d) => [d.value, d.label]),
)

export function offsetLabel(offset: ReminderOffset): string {
  return OFFSET_LABEL_MAP.get(offset) ?? offset
}

export function isReminderOffset(value: unknown): value is ReminderOffset {
  return typeof value === 'string' && OFFSET_MS_MAP.has(value as ReminderOffset)
}

export function defaultReminderOffsets(eventKind?: string | null): ReminderOffset[] {
  return eventKind === 'webinar' ? ['1d', '1h'] : ['1d']
}

export function safeTimeZone(tz?: string | null): string {
  const candidate = tz?.trim() || 'Europe/London'
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone: candidate })
    return candidate
  } catch {
    return 'Europe/London'
  }
}

function tzWallClockParts(utcDate: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const parts = formatter.formatToParts(utcDate)
  const read = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? '0')
  return {
    year: read('year'),
    month: read('month'),
    day: read('day'),
    hour: read('hour'),
    minute: read('minute'),
    second: read('second'),
  }
}

function parseIsoDate(isoDate: string): [number, number, number] {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim())
  if (!match) throw new Error(`Invalid ISO startDate: "${isoDate}"`)
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

function parseTimeOrDefault(startTime?: string | null): {
  hour: number
  minute: number
  hasExplicitTime: boolean
} {
  const match = /^(\d{2}):(\d{2})$/.exec((startTime ?? '').trim())
  if (!match) {
    return { hour: 9, minute: 0, hasExplicitTime: false }
  }
  return {
    hour: Number(match[1]),
    minute: Number(match[2]),
    hasExplicitTime: true,
  }
}

/**
 * Converts a local event date + time in the event's IANA time zone to a UTC Date.
 * Defaults to 09:00 local time when `startTime` is empty (FR-EM-5).
 */
export function computeEventStartUtc(input: {
  startDate: string
  startTime?: string | null
  timeZone?: string | null
}): { utc: Date; timeZone: string; hasExplicitTime: boolean } {
  const [year, month, day] = parseIsoDate(input.startDate)
  const { hour, minute, hasExplicitTime } = parseTimeOrDefault(input.startTime)
  const timeZone = safeTimeZone(input.timeZone)

  const targetWallMs = Date.UTC(year, month - 1, day, hour, minute, 0)
  const firstGuess = new Date(targetWallMs)
  const p1 = tzWallClockParts(firstGuess, timeZone)
  const offset1 =
    Date.UTC(p1.year, p1.month - 1, p1.day, p1.hour, p1.minute, p1.second) - targetWallMs

  const candidate = new Date(targetWallMs - offset1)
  const p2 = tzWallClockParts(candidate, timeZone)
  const offset2 =
    Date.UTC(p2.year, p2.month - 1, p2.day, p2.hour, p2.minute, p2.second) - candidate.getTime()

  return {
    utc: new Date(targetWallMs - offset2),
    timeZone,
    hasExplicitTime,
  }
}

/**
 * Computes the UTC send instant for a specific reminder offset (FR-EM-4, FR-EM-5).
 */
export function computeReminderSendAt(
  input: {
    startDate: string
    startTime?: string | null
    timeZone?: string | null
  },
  offset: ReminderOffset,
): Date {
  const ms = OFFSET_MS_MAP.get(offset)
  if (ms === undefined) throw new Error(`Unknown reminder offset: ${offset}`)
  const { utc } = computeEventStartUtc(input)
  return new Date(utc.getTime() - ms)
}

/**
 * Computes due reminder entries for an event and a selected list of offsets.
 * When `now` is supplied, skips reminders whose `sendAt` is already in the past.
 */
export function computeScheduledReminders(
  input: {
    startDate: string
    startTime?: string | null
    timeZone?: string | null
    offsets: readonly ReminderOffset[]
  },
  options: { now?: Date; includePast?: boolean } = {},
): Array<{ offset: ReminderOffset; sendAt: Date }> {
  const nowMs = (options.now ?? new Date()).getTime()
  const uniqueOffsets = Array.from(new Set(input.offsets.filter(isReminderOffset)))

  return uniqueOffsets
    .map((offset) => ({
      offset,
      sendAt: computeReminderSendAt(input, offset),
    }))
    .filter((row) => options.includePast || row.sendAt.getTime() > nowMs)
    .sort((a, b) => a.sendAt.getTime() - b.sendAt.getTime())
}

/** Formats a UTC Date cleanly in the event's time zone for admin preview / schedule display. */
export function formatDateTimeInZone(date: Date, timeZone?: string | null): string {
  const tz = safeTimeZone(timeZone)
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'short',
  }).format(date)
}
