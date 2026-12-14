import { Checkbox } from '@/components/atoms/Checkbox'
import { FieldError } from '@/components/atoms/FieldError'

import './CheckboxGroup.css'

export interface CheckboxGroupOption {
  value: string
  label: string
}

export interface CheckboxGroupProps {
  name: string
  legend: string
  help?: string
  options: ReadonlyArray<CheckboxGroupOption>
  selectedValues: readonly string[]
  error?: string
  errorId: string
  onToggle?: (value: string, checked: boolean) => void
}

export function CheckboxGroup({
  name,
  legend,
  help,
  options,
  selectedValues,
  error,
  errorId,
  onToggle,
}: CheckboxGroupProps) {
  return (
    <fieldset
      aria-describedby={error ? errorId : undefined}
      className="c-checkbox-group"
    >
      <legend className="c-checkbox-group__legend">{legend}</legend>
      {help ? <p className="c-checkbox-group__help">{help}</p> : null}
      <div className="c-checkbox-group__grid">
        {options.map((option) => {
          const checked = selectedValues.includes(option.value)
          return (
            <Checkbox
              checked={checked}
              key={option.value}
              label={option.label}
              name={name}
              onChange={(event) => onToggle?.(option.value, event.target.checked)}
              value={option.value}
            />
          )
        })}
      </div>
      <FieldError id={errorId} message={error} />
    </fieldset>
  )
}
