import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { SiteFooter } from '@/components/organisms/SiteFooter'
import { SiteHeader } from '@/components/organisms/SiteHeader'
import { getServerSideURL } from '@/lib/getURL'
import { DEFAULT_DESCRIPTION, isIndexable, SITE_NAME } from '@/lib/seo'
import { getSiteShell } from '@/lib/site-shell'
import { poppins } from '@/styles/fonts'
import '@/styles/index.css'

export const dynamic = 'force-dynamic'

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(getServerSideURL()),
    title: { default: SITE_NAME, template: `%s — ${SITE_NAME}` },
    description: DEFAULT_DESCRIPTION,
    openGraph: { siteName: SITE_NAME, locale: 'en_GB', type: 'website' },
    twitter: { card: 'summary_large_image' },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '48x48' },
        { url: '/icon.png', type: 'image/png', sizes: '512x512' },
      ],
      apple: '/apple-touch-icon.png',
    },
    // Spec 14: nothing is indexed unless the production deploy sets SITE_INDEXABLE=true.
    ...(isIndexable() ? {} : { robots: { index: false, follow: false } }),
  }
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
