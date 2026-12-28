import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/atoms/JsonLd'
import { CalculatorAccess } from '@/components/organisms/Calculator'
import { SAMS_CALCULATOR_PATH } from '@/lib/calculator/formulas'
import {
  CALCULATOR_SESSION_COOKIE,
  verifyCalculatorSession,
} from '@/lib/calculator/session'
import { getCalculatorSettings } from '@/lib/calculator/settings'
import { isEmailSenderConfigured } from '@/lib/email/adapter'
import { breadcrumbList } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/page-metadata'
import { getPayloadClient } from '@/lib/payload'
import { getSiteShell } from '@/lib/site-shell'

export const dynamic = 'force-dynamic'

const CALC_TITLE = 'SAMS Pay savings calculator'
const CALC_DESCRIPTION =
  'Estimate your annual commission verification workload, the time SAMS Pay could save, and the value of the staff capacity released.'

interface SavingsCalculatorProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: SavingsCalculatorProps): Promise<Metadata> {
  const { slug } = await params
  if (slug !== 'sams-pay') return {}

  const meta = await pageMetadata({
    path: SAMS_CALCULATOR_PATH,
    title: CALC_TITLE,
    description: CALC_DESCRIPTION,
  })

  // P-6: keep the calculator out of search indexes while no outbound email sender is set.
  if (!isEmailSenderConfigured()) {
    return {
      ...meta,
      robots: { index: false, follow: false },
    }
  }
  return meta
}

export default async function SavingsCalculatorPage({ params }: SavingsCalculatorProps) {
  const { slug } = await params
  if (slug !== 'sams-pay') {
    notFound()
  }

  const [payload, shell, cookieStore] = await Promise.all([
    getPayloadClient(),
    getSiteShell(),
    cookies(),
  ])
  const settings = await getCalculatorSettings(payload)
  const rawToken = cookieStore.get(CALCULATOR_SESSION_COOKIE)?.value
  const session = verifyCalculatorSession(rawToken)
  const samsPay = shell.productsByAudience.institutions.find((p) => p.slug === 'sams-pay')

  const breadcrumbSchema = breadcrumbList([
    { name: 'Home', url: '/' },
    { name: 'For institutions', url: '/institutions/' },
    { name: 'SAMS Pay', url: '/products/sams-pay/' },
    { name: 'Savings calculator', url: SAMS_CALCULATOR_PATH },
  ])

  return (
    <div className="c-calc">
      <JsonLd data={breadcrumbSchema} />

      <div className="c-calc__strip">
        <div className="u-container c-calc__strip-inner">
          <div className="c-calc__strip-brand">
            {samsPay?.logo?.src ? (
              <Image
                className="c-calc__strip-logo"
                src={samsPay.logo.src}
                width={samsPay.logo.width}
                height={samsPay.logo.height}
                alt={samsPay.logo.alt || 'SAMS Pay'}
              />
            ) : (
              <span>SAMS Pay</span>
            )}
          </div>
          <p className="c-calc__strip-title">Commission processing savings calculator</p>
        </div>
      </div>

      <header className="u-container c-calc__hero">
        <nav aria-label="Breadcrumb">
          <ol className="c-calc__crumb">
            <li>
              <Link href="/">Home</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/institutions/">For institutions</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/products/sams-pay/">SAMS Pay</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">Savings calculator</li>
          </ol>
        </nav>

        <h1 className="c-calc__title">
          What does manual commission verification cost your university?
        </h1>
        <p className="c-calc__intro">
          Estimate your annual verification workload, the time SAMS Pay could save, and the value of
          the staff capacity released.
        </p>
      </header>

      <main className="u-container">
        <CalculatorAccess
          settings={settings}
          emailConfigured={isEmailSenderConfigured()}
          isDev={process.env.NODE_ENV !== 'production'}
          initialSession={
            session
              ? {
                  name: session.name,
                  email: session.email,
                  institution: session.institution,
                  jobTitle: session.jobTitle,
                  emailVerified: session.emailVerified,
                  isDemo: session.isDemo,
                }
              : null
          }
        />
      </main>
    </div>
  )
}
