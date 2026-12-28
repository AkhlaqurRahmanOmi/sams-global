import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { poppins } from '@/styles/fonts'
import '@/styles/index.css'
import './preview-frames.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Preview — SAMS Global',
  robots: { index: false, follow: false },
}

/** Minimal bare layout for admin preview iframes (no SiteHeader or SiteFooter). */
export default function PreviewLayout({ children }: { children: ReactNode }) {
  return (
    <html className={poppins.variable} lang="en-GB">
      <body>{children}</body>
    </html>
  )
}
