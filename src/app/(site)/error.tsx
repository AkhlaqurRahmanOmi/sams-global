'use client' // Error boundaries must be Client Components (spec 14, Client boundaries).

import { useEffect } from 'react'

import { Button } from '@/components/atoms/Button'
import { ErrorState } from '@/components/organisms/ErrorState'

export default function SiteError({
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
    <>
      <title>Something went wrong — SAMS Global</title>
      <meta content="noindex, nofollow" name="robots" />
      <ErrorState
        action={
          <Button onClick={() => retry()} variant="accent">
            Try again
          </Button>
        }
        code="500"
        eyebrow="Error 500"
        heading="Something went wrong"
        links={[
          { label: 'Home', href: '/' },
          { label: 'Contact us', href: '/contact/' },
        ]}
        text="We couldn't load this page. Please try again in a moment. If it keeps happening, let us know."
      />
    </>
  )
}
