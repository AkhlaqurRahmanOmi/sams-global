'use client'

import { useState } from 'react'

import './CopyLinkButton.css'

export interface CopyLinkButtonProps {
  url: string
  className?: string
}

export function CopyLinkButton({ url, className }: CopyLinkButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  const label =
    status === 'copied'
      ? 'Link copied'
      : status === 'failed'
        ? 'Copy failed: select the link'
        : 'Copy link'

  const classes = ['c-copy-link-btn', className].filter(Boolean).join(' ')

  return (
    <button className={classes} onClick={handleCopy} type="button">
      {label}
    </button>
  )
}
