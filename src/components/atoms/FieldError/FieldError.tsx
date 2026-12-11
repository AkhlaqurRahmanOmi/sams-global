import './FieldError.css'

export interface FieldErrorProps {
  id: string
  message?: string
}

export function FieldError({ id, message }: FieldErrorProps) {
  if (!message) {
    return null
  }

  return (
    <span className="c-field-error" id={id}>
      {message}
    </span>
  )
}
