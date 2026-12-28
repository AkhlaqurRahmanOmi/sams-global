export type StatusDotTone = 'ok' | 'review' | 'info' | 'neutral' | 'alert'

export type StatusDotProps = {
  tone?: StatusDotTone
  label?: string
  className?: string
}

/** 12px ringed status dot for preview claim rows and inline indicators. */
export function StatusDot({ tone = 'neutral', label, className }: StatusDotProps) {
  return (
    <span
      className={`c-adm-dot c-adm-dot--${tone}${className ? ` ${className}` : ''}`}
      aria-hidden={label ? undefined : 'true'}
      aria-label={label}
      role={label ? 'img' : undefined}
    />
  )
}
