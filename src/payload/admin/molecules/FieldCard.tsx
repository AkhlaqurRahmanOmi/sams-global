import type { ReactNode } from 'react'

export type FieldCardProps = {
  title?: string
  description?: string
  headingId?: string
  headerRight?: ReactNode
  accent?: boolean
  flush?: boolean
  as?: 'section' | 'fieldset' | 'div'
  className?: string
  children: ReactNode
}

/** Rounded surface card for admin panels, tables, and form fieldsets. */
export function FieldCard({
  title,
  description,
  headingId,
  headerRight,
  accent = false,
  flush = false,
  as = 'section',
  className,
  children,
}: FieldCardProps) {
  const Tag = as
  const cls = [
    'c-adm-card',
    accent ? 'c-adm-card--accent' : '',
    flush ? 'c-adm-card--flush' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  const Heading = as === 'fieldset' ? 'legend' : 'h2'

  return (
    <Tag className={cls} aria-labelledby={as === 'section' && headingId ? headingId : undefined}>
      {title || headerRight ? (
        <div className="c-adm-card__head">
          {title ? (
            <Heading className="c-adm-card__title" id={as === 'section' ? headingId : undefined}>
              {title}
            </Heading>
          ) : null}
          {headerRight}
        </div>
      ) : null}
      {description ? <p className="c-adm-card__desc">{description}</p> : null}
      {children}
    </Tag>
  )
}
