import type { TextareaHTMLAttributes } from 'react'

import './Textarea.css'

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>

export function Textarea({ className, ...props }: TextareaProps) {
  const classes = ['c-textarea', className].filter(Boolean).join(' ')
  return <textarea className={classes} {...props} />
}
