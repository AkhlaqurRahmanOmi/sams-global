import type { ReactNode } from 'react'

import { FieldError } from '@/components/atoms/FieldError'

import './FormField.css'

export interface FormFieldProps {
  htmlFor: string
  errorId: string
  label: string
  required?: boolean
  error?: string
  fullWidth?: boolean
  children: ReactNode
}

export function FormField({
  htmlFor,
  errorId,
  label,
  required = false,
  error,
  fullWidth = false,
  children,
}: FormFieldProps) {
  const classes = ['c-form-field', fullWidth ? 'c-form-field--full' : ''].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <label className="c-form-field__label" htmlFor={htmlFor}>
        {label}
        {required ? ' *' : ''}
      </label>
      {children}
      <FieldError id={errorId} message={error} />
    </div>
  )
}
