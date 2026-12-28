import './Icon.css'

export type IconName = 'chevron' | 'menu' | 'close' | 'arrow-right' | 'check-circle' | 'check'

export interface IconProps {
  name: IconName
  size?: 'sm' | 'md'
  className?: string
}

export function Icon({ name, size = 'sm', className }: IconProps) {
  const classes = ['c-icon', `c-icon--${size}`, className].filter(Boolean).join(' ')

  if (name === 'chevron') {
    return (
      <svg aria-hidden="true" className={classes} fill="none" viewBox="0 0 24 24">
        <path
          d="M6 9l6 6 6-6"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.6"
        />
      </svg>
    )
  }

  if (name === 'menu') {
    return (
      <svg aria-hidden="true" className={classes} fill="none" viewBox="0 0 24 24">
        <path
          d="M4 7h16M4 12h16M4 17h16"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2.2"
        />
      </svg>
    )
  }

  if (name === 'arrow-right') {
    return (
      <svg aria-hidden="true" className={classes} fill="none" viewBox="0 0 24 24">
        <path
          d="M5 12h14M13 6l6 6-6 6"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.5"
        />
      </svg>
    )
  }

  if (name === 'check') {
    return (
      <svg aria-hidden="true" className={classes} fill="none" viewBox="0 0 24 24">
        <path
          d="M4 12.5l5 5L20 6.5"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
        />
      </svg>
    )
  }

  if (name === 'check-circle') {
    return (
      <svg aria-hidden="true" className={classes} fill="none" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.2" />
        <path
          d="M8 12l3 3 5-6"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.2"
        />
      </svg>
    )
  }

  return (
    <svg aria-hidden="true" className={classes} fill="none" viewBox="0 0 24 24">
      <path
        d="M6 6l12 12M18 6l-12 12"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2.2"
      />
    </svg>
  )
}
