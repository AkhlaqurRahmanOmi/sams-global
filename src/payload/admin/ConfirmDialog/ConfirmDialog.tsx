'use client'
// Client: open/close state, focus trap, Esc handling and the AnimatePresence exit animation need the
// browser (spec 16, Client boundaries).

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'

import { useAdminMotion } from '../AdminMotionProvider/AdminMotionProvider'

import './ConfirmDialog.css'

export type ConfirmDialogProps = {
  open: boolean
  title: string
  text: string
  confirmLabel: string
  /** Shown on the confirm button while `onConfirm` runs. */
  busyLabel?: string
  cancelLabel?: string
  tone?: 'primary' | 'danger'
  onConfirm: () => void | Promise<void>
  onCancel: () => void
}

const FOCUSABLE = 'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

const subscribe = () => () => {}

export function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel,
  busyLabel,
  cancelLabel = 'Cancel',
  tone = 'primary',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
  const m = useAdminMotion()
  const id = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const [busy, setBusy] = useState(false)

  // Focus Cancel on open, trap Tab, Esc cancels, background inert, focus returns on close.
  useEffect(() => {
    if (!open) return
    const opener = document.activeElement as HTMLElement | null
    const panel = panelRef.current
    const root = panel?.closest('[data-admin-dialog]')
    const others = [...document.body.children].filter(
      (el) => el !== root && !el.hasAttribute('inert'),
    ) as HTMLElement[]
    others.forEach((el) => el.setAttribute('inert', ''))
    cancelRef.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCancel()
        return
      }
      if (e.key !== 'Tab' || !panel) return
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)]
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      others.forEach((el) => el.removeAttribute('inert'))
      opener?.focus?.()
    }
  }, [open, onCancel])

  const confirm = async () => {
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      setBusy(false)
    }
  }

  if (!mounted) return null

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="c-admin-dialog" data-admin-dialog="" key="dialog">
          <motion.div
            className="c-admin-dialog__backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: m.durationFast }}
            onClick={busy ? undefined : onCancel}
            aria-hidden="true"
          />
          <motion.div
            ref={panelRef}
            className={`c-admin-dialog__panel c-admin-dialog__panel--${tone}`}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={`${id}-title`}
            aria-describedby={`${id}-text`}
            initial={{ opacity: 0, y: m.distance, scale: m.scale }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: m.distance, scale: m.scale }}
          >
            <h2 className="c-admin-dialog__title" id={`${id}-title`}>
              {title}
            </h2>
            <p className="c-admin-dialog__text" id={`${id}-text`}>
              {text}
            </p>
            <div className="c-admin-dialog__actions">
              <button
                ref={cancelRef}
                type="button"
                className="c-admin-dialog__button c-admin-dialog__button--cancel"
                onClick={onCancel}
                disabled={busy}
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                className={`c-admin-dialog__button c-admin-dialog__button--${tone}`}
                onClick={confirm}
                disabled={busy}
                aria-busy={busy || undefined}
              >
                {busy && busyLabel ? busyLabel : confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
