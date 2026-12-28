/**
 * CSV builder for staff exports (spec 12-access). UTF-8 with BOM, CRLF rows, RFC 4180 quoting,
 * and formula-injection escaping: a cell starting with = + - @ (or tab / CR) is prefixed with '.
 */

export type CsvColumn<Row> = {
  header: string
  value: (row: Row) => unknown
}

export const CSV_BOM = '﻿'

const FORMULA_START = /^[=+\-@\t\r]/

function cellText(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (value instanceof Date) return value.toISOString()
  if (Array.isArray(value)) return value.map(cellText).filter(Boolean).join('; ')
  return String(value)
}

export function escapeCsvCell(value: unknown): string {
  let text = cellText(value)
  if (FORMULA_START.test(text)) text = `'${text}`
  if (/[",\r\n]/.test(text)) text = `"${text.replace(/"/g, '""')}"`
  return text
}

export function toCsv<Row>(rows: readonly Row[], columns: readonly CsvColumn<Row>[]): string {
  const lines = [columns.map((c) => escapeCsvCell(c.header)).join(',')]
  for (const row of rows) {
    lines.push(columns.map((c) => escapeCsvCell(c.value(row))).join(','))
  }
  return CSV_BOM + lines.join('\r\n') + '\r\n'
}

/** `<collection>-YYYY-MM-DD.csv` */
export function csvFilename(collection: string, now = new Date()): string {
  return `${collection}-${now.toISOString().slice(0, 10)}.csv`
}
