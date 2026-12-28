import type { Metadata } from 'next'

import { SiteFooter } from '@/components/organisms/SiteFooter'
import { SiteHeader } from '@/components/organisms/SiteHeader'
import { getServerSideURL } from '@/lib/getURL'
import { getSiteShell, type SiteShellData } from '@/lib/site-shell'
import { poppins } from '@/styles/fonts'
import '@/styles/index.css'

import NotFound from './(site)/not-found'

/**
 * Spec 14: unmatched URLs skip every layout (two root layouts), so this page
 * renders its own document with the site shell around the designed 404.
 */
export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  title: 'Page not found — SAMS Global',
  robots: { index: false, follow: false },
}

async function loadShell(): Promise<SiteShellData | null> {
  try {
    return await getSiteShell()
  } catch (error) {
    console.error(error)
    return null
  }
}

export default async function GlobalNotFound() {
  const shell = await loadShell()

  return (
    <html className={poppins.variable} lang="en-GB">
      <body>
        <a className="u-skip-link" href="#main">
          Skip to content
        </a>
        {shell ? (
          <SiteHeader
            demoHref={shell.settings.demoHref}
            items={shell.navigation.main}
            productsByAudience={shell.productsByAudience}
          />
        ) : null}
        <main id="main">
          <NotFound />
        </main>
        {shell ? (
          <SiteFooter
            columns={shell.navigation.footerColumns}
            legal={shell.navigation.legal}
            productsByAudience={shell.productsByAudience}
            settings={shell.settings}
          />
        ) : null}
      </body>
    </html>
  )
}
