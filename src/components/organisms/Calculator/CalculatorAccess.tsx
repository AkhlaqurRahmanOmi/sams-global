'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type FormEvent, useEffect, useState } from 'react'

import { getCurrencyInfo } from '@/lib/calculator/currencies'
import { isBlockedEmailDomain } from '@/lib/calculator/email-domain'
import {
  calculateSavings,
  type CalculatorInputs as CalcInputValues,
  type CalculatorSettingsData,
  resolveCostBounds,
} from '@/lib/calculator/formulas'

import { CalculatorInputs } from './CalculatorInputs'
import { CalculatorResults } from './CalculatorResults'

export type VerifiedVisitorDetails = {
  name: string
  email: string
  institution: string
  jobTitle: string
  emailVerified: boolean
  isDemo?: boolean
}

export type CalculatorAccessProps = {
  settings: CalculatorSettingsData
  emailConfigured: boolean
  isDev: boolean
  initialSession: VerifiedVisitorDetails | null
}

type Step1Field = 'name' | 'email' | 'institution' | 'jobTitle'

const FIELD_ANCHORS: Record<Step1Field, string> = {
  name: '#calc-name',
  email: '#calc-email',
  institution: '#calc-institution',
  jobTitle: '#calc-job-title',
}

export function CalculatorAccess({
  settings,
  emailConfigured,
  isDev,
  initialSession,
}: CalculatorAccessProps) {
  const router = useRouter()

  const [step, setStep] = useState<'details' | 'code' | 'open'>(
    initialSession ? 'open' : 'details',
  )
  const [visitor, setVisitor] = useState<VerifiedVisitorDetails | null>(initialSession)

  const [name, setName] = useState(initialSession?.name ?? '')
  const [email, setEmail] = useState(initialSession?.email ?? '')
  const [institution, setInstitution] = useState(initialSession?.institution ?? '')
  const [jobTitle, setJobTitle] = useState(initialSession?.jobTitle ?? '')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Step1Field, string>>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState<string | null>(null)
  const [attemptsLeft, setAttemptsLeft] = useState(5)
  const [cooldownSeconds, setCooldownSeconds] = useState(0)

  const [country, setCountry] = useState('United Kingdom')
  const [currency, setCurrency] = useState('GBP')
  const [currencyNotice, setCurrencyNotice] = useState<string | null>(null)
  const [enquiryId, setEnquiryId] = useState<string | null>(null)
  const [submittingAction, setSubmittingAction] = useState<'business-case' | 'demo' | null>(null)

  const [inputs, setInputs] = useState<CalcInputValues>(() => ({
    newStudents: settings.defaultNewStudents,
    agentPct: settings.defaultAgentPct,
    additionalClaims: settings.defaultAdditionalClaims,
    minutesPerClaim: settings.defaultMinutesPerClaim,
    hourlyCost: settings.ukStaffCost,
  }))

  useEffect(() => {
    if (cooldownSeconds <= 0) return
    const t = setTimeout(() => setCooldownSeconds((s) => Math.max(0, s - 1)), 1000)
    return () => clearTimeout(t)
  }, [cooldownSeconds])

  const persistEnquiry = async (
    overrides: {
      askedFor?: 'none' | 'business-case' | 'demo'
      nextCountry?: string
      nextCurrency?: string
      nextInputs?: CalcInputValues
    } = {},
  ) => {
    const res = await fetch('/api/calculator/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        enquiryId,
        country: overrides.nextCountry ?? country,
        currency: overrides.nextCurrency ?? currency,
        inputs: overrides.nextInputs ?? inputs,
        askedFor: overrides.askedFor ?? 'none',
      }),
    }).catch(() => null)
    if (res?.ok) {
      const json = (await res.json().catch(() => ({}))) as { enquiryId?: string | null }
      if (json.enquiryId) setEnquiryId(json.enquiryId)
    }
  }

  const validateStep1 = (): Partial<Record<Step1Field, string>> => {
    const errs: Partial<Record<Step1Field, string>> = {}
    if (!name.trim()) errs.name = 'Enter your full name'
    const cleanEmail = email.trim().toLowerCase()
    if (
      !cleanEmail ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
      isBlockedEmailDomain(cleanEmail, settings.blockedDomains)
    ) {
      errs.email = 'Enter your work email address, not a personal one'
    }
    if (!institution.trim()) errs.institution = 'Enter your university or institution'
    if (!jobTitle.trim()) errs.jobTitle = 'Enter your job title'
    return errs
  }

  const requestCode = async () => {
    setServerError(null)
    const errs = validateStep1()
    setFieldErrors(errs)
    if (Object.keys(errs).length > 0) return

    setBusy(true)
    try {
      const res = await fetch('/api/calculator/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          institution: institution.trim(),
          jobTitle: jobTitle.trim(),
        }),
      })
      const json = (await res.json().catch(() => ({}))) as {
        message?: string
        errors?: Partial<Record<Step1Field, string>>
        resendAfterSeconds?: number
        retryAfterSeconds?: number
      }
      if (!res.ok) {
        if (json.errors) setFieldErrors(json.errors)
        if (json.retryAfterSeconds) setCooldownSeconds(json.retryAfterSeconds)
        setServerError(json.message ?? 'Could not send a verification code.')
        return
      }
      setCode('')
      setCodeError(null)
      setAttemptsLeft(5)
      setCooldownSeconds(json.resendAfterSeconds ?? 60)
      setStep('code')
    } finally {
      setBusy(false)
    }
  }

  const handleDetailsSubmit = async (e: FormEvent) => {
    e.preventDefault()
    await requestCode()
  }

  const handleVerifySubmit = async (e: FormEvent) => {
    e.preventDefault()
    setCodeError(null)
    setBusy(true)
    try {
      const res = await fetch('/api/calculator/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code: code.trim(),
        }),
      })
      const json = (await res.json().catch(() => ({}))) as {
        message?: string
        attemptsLeft?: number
        details?: { name: string; email: string; institution: string; jobTitle: string }
      }
      if (!res.ok) {
        if (typeof json.attemptsLeft === 'number') setAttemptsLeft(json.attemptsLeft)
        setCodeError(json.message ?? "That code isn't right. Check the email and try again.")
        return
      }
      const nextVisitor: VerifiedVisitorDetails = {
        name: json.details?.name ?? name.trim(),
        email: json.details?.email ?? email.trim().toLowerCase(),
        institution: json.details?.institution ?? institution.trim(),
        jobTitle: json.details?.jobTitle ?? jobTitle.trim(),
        emailVerified: true,
        isDemo: false,
      }
      setVisitor(nextVisitor)
      setStep('open')
      await persistEnquiry()
    } finally {
      setBusy(false)
    }
  }

  const handleDemoAccess = async () => {
    setServerError(null)
    setBusy(true)
    try {
      const res = await fetch('/api/calculator/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      if (!res.ok) {
        setServerError('Demo access is unavailable.')
        return
      }
      const json = (await res.json().catch(() => ({}))) as {
        details?: { name: string; email: string; institution: string; jobTitle: string }
      }
      if (json.details) {
        setName(json.details.name)
        setEmail(json.details.email)
        setInstitution(json.details.institution)
        setJobTitle(json.details.jobTitle)
        setVisitor({
          ...json.details,
          emailVerified: false,
          isDemo: true,
        })
      }
      setStep('open')
    } finally {
      setBusy(false)
    }
  }

  const handleCurrencyChange = (nextCurrency: string) => {
    if (nextCurrency === currency) return
    const prevInfo = getCurrencyInfo(currency)
    const nextInfo = getCurrencyInfo(nextCurrency)
    setCurrency(nextCurrency)
    setCurrencyNotice(
      `You changed the currency from ${prevInfo.code} to ${nextInfo.code} (${nextInfo.symbol}). Enter your local hourly staff cost in ${nextInfo.code}. Your previous figure has not been converted.`,
    )
    setInputs((prev) => ({ ...prev, hourlyCost: null }))
  }

  const handleCountryChange = (nextCountry: string, suggestedCurrency: string) => {
    setCountry(nextCountry)
    if (suggestedCurrency !== currency) {
      handleCurrencyChange(suggestedCurrency)
    }
  }

  const handleAction = async (kind: 'business-case' | 'demo') => {
    setSubmittingAction(kind)
    try {
      await persistEnquiry({ askedFor: kind })
      if (kind === 'business-case') {
        const query = new URLSearchParams({
          type: 'enquiry',
          product: 'sams-pay',
          message: 'I’d like a personalised SAMS Pay business case for commission verification.',
        })
        if (visitor?.name) query.set('name', visitor.name)
        if (visitor?.email) query.set('email', visitor.email)
        if (visitor?.institution) query.set('organisation', visitor.institution)
        router.push(`/contact/?${query.toString()}`)
      } else {
        router.push('/book-a-demo/?product=sams-pay')
      }
    } finally {
      setSubmittingAction(null)
    }
  }

  const liveResults =
    step === 'open'
      ? calculateSavings(inputs, {
          benchmarkRatePct: settings.benchmarkRatePct,
          workingDayHours: settings.workingDayHours,
        })
      : null

  const errorEntries = (Object.keys(fieldErrors) as Step1Field[]).filter((k) =>
    Boolean(fieldErrors[k]),
  )

  const canUsePublicStep1 = emailConfigured || isDev

  return (
    <div className="c-calc__layout">
      <div className="c-calc__col">
        {step === 'details' ? (
          <section className="c-calc__card" aria-labelledby="calc-step1-heading">
            <p className="c-calc__eyebrow">STEP 1 · YOUR DETAILS</p>
            <h2 id="calc-step1-heading" className="c-calc__card-title">
              Access the calculator
            </h2>

            {!emailConfigured ? (
              <div className="c-calc__warn-box" role="status">
                <strong>
                  This calculator is temporarily unavailable — contact us and our sales team will
                  prepare your estimate with you.
                </strong>{' '}
                {isDev
                  ? 'In development, codes are recorded in the Send log (Administration → Events send log) and Demo access below is unlocked.'
                  : null}
              </div>
            ) : null}

            {canUsePublicStep1 ? (
              <>
                <p className="c-calc__lead">
                  Enter your details to see your personalised estimate. All fields are required.
                  We&apos;ll email you a six-digit code to confirm your address.
                </p>

                {isDev ? (
                  <div className="c-calc__demo-box">
                    <p>
                      Reviewing the prototype? Open the calculator with sample details and skip the
                      email code.
                    </p>
                    <div>
                      <button
                        type="button"
                        className="c-calc__btn-secondary"
                        disabled={busy}
                        onClick={handleDemoAccess}
                      >
                        Use demo access
                      </button>
                    </div>
                  </div>
                ) : null}

                {errorEntries.length > 0 ? (
                  <div className="c-calc__error-summary" role="alert">
                    <h3>
                      There {errorEntries.length === 1 ? 'is 1 problem' : `are ${errorEntries.length} problems`}
                    </h3>
                    <ul>
                      {errorEntries.map((fieldKey) => (
                        <li key={fieldKey}>
                          <a href={FIELD_ANCHORS[fieldKey]}>{fieldErrors[fieldKey]}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {serverError && errorEntries.length === 0 ? (
                  <div className="c-calc__error-summary" role="alert">
                    <p>{serverError}</p>
                  </div>
                ) : null}

                <form noValidate onSubmit={handleDetailsSubmit} className="c-calc__col">
                  <div className="c-calc__field">
                    <label className="c-calc__label" htmlFor="calc-name">
                      Full name
                    </label>
                    <input
                      id="calc-name"
                      type="text"
                      className="c-calc__input"
                      placeholder="Your name"
                      autoComplete="name"
                      aria-invalid={Boolean(fieldErrors.name)}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    {fieldErrors.name ? (
                      <p className="c-calc__field-error">{fieldErrors.name}</p>
                    ) : null}
                  </div>

                  <div className="c-calc__field">
                    <label className="c-calc__label" htmlFor="calc-email">
                      Work email
                    </label>
                    <input
                      id="calc-email"
                      type="email"
                      className="c-calc__input"
                      placeholder="name@university.ac.uk"
                      autoComplete="email"
                      aria-invalid={Boolean(fieldErrors.email)}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    {fieldErrors.email ? (
                      <p className="c-calc__field-error">{fieldErrors.email}</p>
                    ) : null}
                  </div>

                  <div className="c-calc__field">
                    <label className="c-calc__label" htmlFor="calc-institution">
                      University or institution
                    </label>
                    <input
                      id="calc-institution"
                      type="text"
                      className="c-calc__input"
                      placeholder="Institution name"
                      autoComplete="organization"
                      aria-invalid={Boolean(fieldErrors.institution)}
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                    />
                    {fieldErrors.institution ? (
                      <p className="c-calc__field-error">{fieldErrors.institution}</p>
                    ) : null}
                  </div>

                  <div className="c-calc__field">
                    <label className="c-calc__label" htmlFor="calc-job-title">
                      Job title
                    </label>
                    <input
                      id="calc-job-title"
                      type="text"
                      className="c-calc__input"
                      placeholder="Your role"
                      autoComplete="organization-title"
                      aria-invalid={Boolean(fieldErrors.jobTitle)}
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                    />
                    {fieldErrors.jobTitle ? (
                      <p className="c-calc__field-error">{fieldErrors.jobTitle}</p>
                    ) : null}
                  </div>

                  <div>
                    <button type="submit" className="c-calc__btn-primary" disabled={busy}>
                      {busy ? 'Sending code…' : 'Email me a code'}
                    </button>
                  </div>
                </form>

                <p className="c-calc__help">
                  Use your university or institution email address. Personal and temporary email
                  addresses can&apos;t be used. We&apos;ll use these details to give you your
                  estimate and to follow up about SAMS Pay, as explained in our{' '}
                  <Link href="/privacy/">Privacy Policy</Link>. No password or account is needed.
                </p>
              </>
            ) : (
              <div>
                <Link href="/contact/?product=sams-pay" className="c-calc__btn-primary">
                  Contact the SAMS Pay team
                </Link>
              </div>
            )}
          </section>
        ) : null}

        {step === 'code' ? (
          <section className="c-calc__card" aria-labelledby="calc-code-heading">
            <p className="c-calc__eyebrow">STEP 1 · YOUR DETAILS</p>
            <h2 id="calc-code-heading" className="c-calc__card-title">
              Check your email
            </h2>
            <p className="c-calc__lead">
              We&apos;ve sent a six-digit code to <strong>{email}</strong>. It expires in 10
              minutes. If you can&apos;t see it, check your spam or junk folder.
            </p>

            {codeError ? (
              <div className="c-calc__error-summary" role="alert">
                <p>{codeError}</p>
              </div>
            ) : null}

            <form noValidate onSubmit={handleVerifySubmit} className="c-calc__col">
              <div className="c-calc__field">
                <label className="c-calc__label" htmlFor="calc-code-input">
                  Verification code
                </label>
                <input
                  id="calc-code-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  className="c-calc__input"
                  aria-invalid={Boolean(codeError)}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                />
                <p className="c-calc__help">
                  Enter the 6 digits. {attemptsLeft} attempts left for this code.
                </p>
              </div>

              <div className="c-calc__actions">
                <button type="submit" className="c-calc__btn-primary" disabled={busy}>
                  {busy ? 'Checking…' : 'Verify and open the calculator'}
                </button>
                <button
                  type="button"
                  className="c-calc__btn-secondary"
                  disabled={busy || cooldownSeconds > 0}
                  onClick={requestCode}
                >
                  Send a new code
                </button>
              </div>
              {cooldownSeconds > 0 ? (
                <p className="c-calc__help">
                  You can request a new code in {cooldownSeconds} seconds.
                </p>
              ) : null}
            </form>

            <div>
              <button
                type="button"
                className="c-calc__btn-link"
                onClick={() => {
                  setStep('details')
                  setCodeError(null)
                }}
              >
                Use a different email address
              </button>
            </div>

            <p className="c-calc__help">
              Can&apos;t verify your institutional email? Contact our sales team and we&apos;ll
              prepare your estimate with you.{' '}
              <Link href="/contact/?product=sams-pay">
                <strong>Contact the SAMS Pay team</strong>
              </Link>{' '}
              or email <strong>contact@samsglobal.co.uk</strong>.
            </p>
          </section>
        ) : null}

        {step === 'open' && visitor ? (
          <>
            <section className="c-calc__card" aria-labelledby="calc-visitor-heading">
              <div className="c-calc__actions">
                <h2 id="calc-visitor-heading" className="c-calc__card-title">
                  Your details
                </h2>
                <button
                  type="button"
                  className="c-calc__btn-link"
                  onClick={() => {
                    setStep('details')
                    setEnquiryId(null)
                  }}
                >
                  Change your details
                </button>
              </div>
              {visitor.isDemo ? (
                <span className="c-calc__demo-pill">
                  Demo access: sample details, email not verified
                </span>
              ) : null}
              <dl className="c-calc__summary-list">
                <div className="c-calc__summary-item">
                  <dt>Name</dt>
                  <dd>{visitor.name}</dd>
                </div>
                <div className="c-calc__summary-item">
                  <dt>Work email</dt>
                  <dd>{visitor.email}</dd>
                </div>
                <div className="c-calc__summary-item">
                  <dt>Institution</dt>
                  <dd>{visitor.institution}</dd>
                </div>
                <div className="c-calc__summary-item">
                  <dt>Job title</dt>
                  <dd>{visitor.jobTitle}</dd>
                </div>
              </dl>
              <p className="c-calc__help">
                Your estimate is for this visit only. See our{' '}
                <Link href="/privacy/">Privacy Policy</Link>.
              </p>
            </section>

            <CalculatorInputs
              country={country}
              currency={currency}
              currencyChangeNotice={currencyNotice}
              inputs={inputs}
              settings={settings}
              onCountryChange={handleCountryChange}
              onCurrencyChange={handleCurrencyChange}
              onInputChange={(patch) => {
                const next = { ...inputs, ...patch }
                const costBounds = resolveCostBounds(currency, settings.staffCostRanges)
                if (
                  next.hourlyCost !== null &&
                  (next.hourlyCost < 0 || Number.isNaN(next.hourlyCost))
                ) {
                  next.hourlyCost = costBounds.min
                }
                setInputs(next)
              }}
            />
          </>
        ) : null}
      </div>

      <CalculatorResults
        unlocked={step === 'open'}
        currency={currency}
        results={liveResults}
        settings={settings}
        submittingAction={submittingAction}
        onAction={handleAction}
      />
    </div>
  )
}
