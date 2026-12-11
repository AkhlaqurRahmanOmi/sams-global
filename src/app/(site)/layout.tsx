import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { SiteFooter } from '@/components/organisms/SiteFooter'
import { SiteHeader } from '@/components/organisms/SiteHeader'
import { getServerSideURL } from '@/lib/getURL'
import { getSiteShell } from '@/lib/site-shell'
import { poppins } from '@/styles/fonts'
import '@/styles/index.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  title: 'SAMS Global',
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const { settings, navigation, productsByAudience } = await getSiteShell()

  return (
    <html className={poppins.variable} lang="en-GB">
      <body>
        <a className="u-skip-link" href="#main">
          Skip to content
        </a>
        <SiteHeader
          demoHref={settings.demoHref}
          items={navigation.main}
          productsByAudience={productsByAudience}
        />
        <main id="main">{children}</main>
        <SiteFooter
          columns={navigation.footerColumns}
          legal={navigation.legal}
          productsByAudience={productsByAudience}
          settings={settings}
        />
      </body>
    </html>
  )
}
