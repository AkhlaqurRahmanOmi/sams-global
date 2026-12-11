import type { InputHTMLAttributes } from 'react'

import './Input.css'

export type InputProps = InputHTMLAttributes<HTMLInputElement>

export function Input({ className, ...props }: InputProps) {
  const classes = ['c-input', className].filter(Boolean).join(' ')
  return <input className={classes} {...props} />
}
