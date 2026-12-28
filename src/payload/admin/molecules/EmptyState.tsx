import type { ReactNode } from 'react'

export type EmptyStateProps = {
  title: string
  text?: string
  action?: ReactNode
  className?: string
}

/** Dashed empty-state panel matching the design system. */
export function EmptyState({ title, text, action, className }: EmptyStateProps) {
  return (
    <div className={`c-adm-empty${className ? ` ${className}` : ''}`}>
      <p className="c-adm-empty__title">{title}</p>
      {text ? <p className="c-adm-empty__text">{text}</p> : null}
      {action}
    </div>
  )
}
