'use client'
// Client: animated open/close of one sidebar group (state + height animation). Server-rendered open,
// so every link works without JavaScript (spec 16, Client boundaries).

import { AnimatePresence, motion } from 'motion/react'
import { type ReactNode, useId, useState } from 'react'

import { useAdminMotion } from '../AdminMotionProvider/AdminMotionProvider'

export function NavGroup({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(true)
  const id = useId()
  const m = useAdminMotion()

  return (
    <div className="c-admin-nav__group">
      <button
        type="button"
        className="c-admin-nav__head"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{label}</span>
        <motion.span
          className="c-admin-nav__chev"
          aria-hidden="true"
          animate={{ rotate: open ? 0 : -90 }}
          transition={{ duration: m.durationFast }}
        >
          ▾
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.ul
            key="list"
            id={id}
            role="list"
            className="c-admin-nav__list"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            {children}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
