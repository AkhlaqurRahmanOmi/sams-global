const MONTH_ONLY_RE =
  /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}$/i

const MONTH_SHORT_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  month: 'short',
  timeZone: 'UTC',
})

const LONG_DATE_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

export interface DateTileValue {
  day: string
  mon: string
  label: string
}

export function todayIn(timeZone = 'Europe/London', now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

export function isMonthOnly(label: string | null | undefined): boolean {
  return Boolean(label && MONTH_ONLY_RE.test(label.trim()))
}

export function isUpcomingEvent(
  event: {
    type: 'event' | 'article'
    archived?: boolean | null
    startDate: string
    endDate?: string | null
  },
  today: string,
): boolean {
  if (event.type === 'article' || event.archived) {
    return false
  }
  const end = event.endDate || event.startDate
  return end >= today
}

function parseIsoDateUtc(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y || 1970, (m || 1) - 1, d || 1))
}

function shortMonthUpper(date: Date): string {
  return MONTH_SHORT_FORMATTER.format(date).replace('.', '').slice(0, 3).toUpperCase()
}

function lastDayOfMonth(year: number, monthIndex: number): number {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate()
}

export function dateTile(
  start: string,
  end?: string | null,
  dateLabel?: string | null,
): DateTileValue {
  const startDate = parseIsoDateUtc(start)
  const endIso = end && end >= start ? end : start
  const endDate = parseIsoDateUtc(endIso)
  const fallbackLabel = dateLabel?.trim() || LONG_DATE_FORMATTER.format(startDate)

  const startY = startDate.getUTCFullYear()
  const startM = startDate.getUTCMonth()
  const startD = startDate.getUTCDate()
  const endY = endDate.getUTCFullYear()
  const endM = endDate.getUTCMonth()
  const endD = endDate.getUTCDate()

  if (startM === 0 && startD === 1 && endM === 11 && endD === 31 && startY === endY) {
    return {
      day: String(startY),
      mon: 'YEAR',
      label: dateLabel?.trim() || String(startY),
    }
  }

  if (
    endIso > start &&
    startD === 1 &&
    startM === endM &&
    startY === endY &&
    endD === lastDayOfMonth(endY, endM)
  ) {
    return {
      day: shortMonthUpper(startDate),
      mon: String(startY),
      label: fallbackLabel,
    }
  }

  if (endIso > start && startM === endM && startY === endY) {
    return {
      day: `${startD}–${endD}`,
      mon: shortMonthUpper(startDate),
      label: fallbackLabel,
    }
  }

  if (endIso > start) {
    return {
      day: `${startD}–${endD}`,
      mon: `${shortMonthUpper(startDate)}–${shortMonthUpper(endDate)}`,
      label: fallbackLabel,
    }
  }

  return {
    day: String(startD),
    mon: shortMonthUpper(startDate),
    label: fallbackLabel,
  }
}
