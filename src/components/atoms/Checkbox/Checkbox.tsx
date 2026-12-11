import type { InputHTMLAttributes } from 'react'

import './Checkbox.css'

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
}

export function Checkbox({ label, className, ...props }: CheckboxProps) {
  const classes = ['c-checkbox', className].filter(Boolean).join(' ')
  return (
    <label className={classes}>
      <input className="c-checkbox__input" type="checkbox" {...props} />
      <span className="c-checkbox__label">{label}</span>
    </label>
  )
}
