'use client'
// Client: wraps Payload's own PublishButton (form hooks, locales, scheduling stay Payload's) and
// intercepts its click to ask first in the animated ConfirmDialog (spec 16, Client boundaries).

import { PublishButton, useDocumentTitle } from '@payloadcms/ui'
import { type MouseEvent, useCallback, useRef, useState } from 'react'

import { PAYLOAD_PUBLISH_BUTTON_ID, publishConfirmText } from '@/lib/admin/publish'

import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog'

import './ConfirmPublishButton.css'

export function ConfirmPublishButton({ label }: { label?: string }) {
  const { title } = useDocumentTitle()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLSpanElement>(null)
  const passRef = useRef(false)

  const onClickCapture = (e: MouseEvent<HTMLSpanElement>) => {
    if (passRef.current) {
      passRef.current = false
      return
    }
    const target = e.target as HTMLElement
    if (!target.closest(`#${PAYLOAD_PUBLISH_BUTTON_ID}`)) return
    e.preventDefault()
    e.stopPropagation()
    setOpen(true)
  }

  const cancel = useCallback(() => setOpen(false), [])

  const confirm = () => {
    setOpen(false)
    passRef.current = true
    wrapRef.current
      ?.querySelector<HTMLButtonElement>(`#${PAYLOAD_PUBLISH_BUTTON_ID}`)
      ?.click()
  }

  const copy = publishConfirmText(title)

  return (
    <span className="c-admin-publish" ref={wrapRef} onClickCapture={onClickCapture}>
      <PublishButton label={label} />
      <ConfirmDialog
        open={open}
        title={copy.title}
        text={copy.text}
        confirmLabel="Publish"
        onConfirm={confirm}
        onCancel={cancel}
      />
    </span>
  )
}
