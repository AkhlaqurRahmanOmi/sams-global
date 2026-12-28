import type { ReactNode } from 'react'

export type DataTableColumn = {
  key: string
  label: string
  align?: 'left' | 'right'
  srOnly?: boolean
}

export type DataTableRow = {
  key: string
  selected?: boolean
  cells: Record<string, ReactNode>
}

export type DataTableProps = {
  caption: string
  columns: readonly DataTableColumn[]
  rows: readonly DataTableRow[]
  empty?: ReactNode
  className?: string
}

/**
 * Responsive admin table: stacked labeled rows below 768px (--bp-md), standard table with
 * horizontal scroll container from 768px upward (plan.md Phone layout).
 */
export function DataTable({ caption, columns, rows, empty, className }: DataTableProps) {
  if (!rows.length && empty) return <>{empty}</>

  return (
    <div className={`c-adm-table-wrap${className ? ` ${className}` : ''}`}>
      <table className="c-adm-table">
        <caption className="c-adm-table__caption">{caption}</caption>
        <thead className="c-adm-table__head">
          <tr className="c-adm-table__row">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={`c-adm-table__th${col.align === 'right' ? ' c-adm-table__th--right' : ''}`}
              >
                {col.srOnly ? <span className="sr-only">{col.label}</span> : col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.key}
              className={`c-adm-table__row${row.selected ? ' c-adm-table__row--selected' : ''}`}
              aria-selected={row.selected ? 'true' : undefined}
            >
              {columns.map((col) => {
                const value = row.cells[col.key]
                const noLabel = col.srOnly || value === undefined || value === null || value === ''
                return (
                  <td
                    key={col.key}
                    data-label={noLabel ? undefined : col.label}
                    className={[
                      'c-adm-table__cell',
                      noLabel ? 'c-adm-table__cell--no-label' : '',
                      col.align === 'right' ? 'c-adm-table__cell--right' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {value ?? null}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
