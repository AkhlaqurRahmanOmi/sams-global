import type { SelectHTMLAttributes } from 'react'

import './Select.css'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options?: ReadonlyArray<SelectOption>
}

export function Select({ className, options, children, ...props }: SelectProps) {
  const classes = ['c-select', className].filter(Boolean).join(' ')
  return (
    <select className={classes} {...props}>
      {options
        ? options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))
        : children}
    </select>
  )
}
