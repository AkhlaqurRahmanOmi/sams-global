'use client'
// Client: cross-fade between guides keyed by guide id (exit animation needs AnimatePresence). Without
// JavaScript the server-rendered guide shows as is (spec 16, Client boundaries).

import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'

import { useAdminMotion } from '../AdminMotionProvider/AdminMotionProvider'

export function HelpGuideSwitch({ guideKey, children }: { guideKey: string; children: ReactNode }) {
  const m = useAdminMotion()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={guideKey}
        initial={{ opacity: 0, y: m.distance }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: m.durationFast }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
