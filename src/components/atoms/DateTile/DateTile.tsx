import './DateTile.css'

export interface DateTileProps {
  day: string
  mon: string
  label: string
  upcoming?: boolean
  className?: string
}

export function DateTile({ day, mon, label, upcoming = false, className }: DateTileProps) {
  const classes = ['c-date-tile', upcoming ? 'c-date-tile--upcoming' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <span aria-label={label} className={classes} role="img">
      <b className="c-date-tile__day">{day}</b>
      <i className="c-date-tile__mon">{mon}</i>
    </span>
  )
}
