'use client' // Error boundaries must be Client Components (spec 14, Client boundaries).

import { useEffect } from 'react'

import { Button } from '@/components/atoms/Button'
import { ErrorState } from '@/components/organisms/ErrorState'
import { poppins } from '@/styles/fonts'
import '@/styles/index.css'

/** Replaces the root layout when it fails: own document, no site shell. */
export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html className={poppins.variable} lang="en-GB">
      <body>
        <title>Something went wrong — SAMS Global</title>
        <meta content="noindex, nofollow" name="robots" />
        <main id="main">
          <ErrorState
            action={
              <Button onClick={() => retry()} variant="accent">
                Try again
              </Button>
            }
            code="500"
            eyebrow="Error 500"
            heading="Something went wrong"
            links={[{ label: 'Home', href: '/' }]}
            standalone
            text="We couldn't load the site. Please try again in a moment."
          />
        </main>
      </body>
    </html>
  )
}
