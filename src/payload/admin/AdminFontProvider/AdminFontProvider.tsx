import type { ReactNode } from 'react'

import { poppins } from '@/styles/fonts'

import '@/styles/theme.css'
import '@/styles/admin.css'

/**
 * Admin provider (server, spec 16 step 3). Loads the site tokens + the admin adapter stylesheet and
 * exposes Poppins on :root, so Payload's portals (modals, toasts, popups) get the font too.
 * next/font hashes the family name, so it is written at runtime rather than in CSS.
 */
export function AdminFontProvider({ children }: { children?: ReactNode }) {
  return (
    <>
      <style>{`:root{--font-poppins:${poppins.style.fontFamily};}`}</style>
      {children}
    </>
  )
}
