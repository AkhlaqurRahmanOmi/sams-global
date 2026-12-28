import './Spinner.css'

export interface SpinnerProps {
  size?: 'sm' | 'md'
  className?: string
}

/**
 * Loading indicator drawn from the SAMS mark: two broken rings turning in opposite directions.
 * Decorative (`aria-hidden`): the state is announced by a `role="status"` text that stays in the DOM
 * next to it. Reduced motion slows the turn instead of stopping it, so work still reads as ongoing.
 */
export function Spinner({ size = 'md', className }: SpinnerProps) {
  return (
    <svg
      className={['c-spinner', `c-spinner--${size}`, className].filter(Boolean).join(' ')}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle className="c-spinner__outer" cx="12" cy="12" r="9.5" pathLength="100" />
      <circle className="c-spinner__inner" cx="12" cy="12" r="5" pathLength="100" />
    </svg>
  )
}
