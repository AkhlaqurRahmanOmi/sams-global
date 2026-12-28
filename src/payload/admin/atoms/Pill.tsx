import type { ReactNode } from 'react'

export type PillTone =
  | 'published'
  | 'draft'
  | 'review'
  | 'scheduled'
  | 'archived'
  | 'alert'
  | 'pending'
  | 'info'

export type PillProps = {
  tone?: PillTone
  children: ReactNode
  className?: string
}

/** Status badge pill using `--admin-*` semantic pairs. */
export function Pill({ tone = 'pending', children, className }: PillProps) {
  return (
    <span className={`c-adm-pill c-adm-pill--${tone}${className ? ` ${className}` : ''}`}>
      {children}
    </span>
  )
}
