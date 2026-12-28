'use client'

// Client: useActionState for server-validated errors, kept values and focus on the error summary
// (spec 18, Client boundaries; same pattern as ContactForm).

import Link from 'next/link'
import { type ReactNode, useActionState, useEffect, useRef, useState } from 'react'

import { Button } from '@/components/atoms/Button'
import { FieldError } from '@/components/atoms/FieldError'
import { Input } from '@/components/atoms/Input'
import { Select, type SelectOption } from '@/components/atoms/Select'
import { CRM_TRIAL_CONVERSION, trackConversion } from '@/lib/analytics'
import {
  CRM_TRIAL_FIELD_ORDER,
  CRM_TRIAL_HONEYPOT,
  CRM_TRIAL_STAFF_SIZES,
  type CrmTrialActionState,
  type CrmTrialField,
  type CrmTrialValues,
  EMPTY_CRM_TRIAL_VALUES,
  crmTrialFieldId,
} from '@/lib/crm-trial/fields'

import './CrmTrialForm.css'

export interface CrmTrialFormProps {
  action: (prev: CrmTrialActionState, formData: FormData) => Promise<CrmTrialActionState>
  countries: ReadonlyArray<SelectOption>
  /** `?src=` of the page link, stored with the request (CT-8). */
  source: string | null
  termsHref: string
  privacyHref: string
  pricingHref: string
  demoHref: string
}

type TextKey = Exclude<CrmTrialField, 'terms'>

interface FieldSpec {
  key: TextKey
  label: string
  autoComplete: string
  type?: 'text' | 'email' | 'tel' | 'url'
  full?: boolean
  optional?: boolean
  hint?: string
  placeholder?: string
  options?: ReadonlyArray<SelectOption>
}

const INITIAL: CrmTrialActionState = { status: 'idle' }

/** SAMS CRM free-trial form (spec 18, CT-5 to CT-10; CrmTrial.dc.html:65–119, 177–189). */
export function CrmTrialForm({
  action,
  countries,
  source,
  termsHref,
  privacyHref,
  pricingHref,
  demoHref,
}: CrmTrialFormProps) {
  const [state, formAction, isPending] = useActionState(action, INITIAL)
  const [values, setValues] = useState<CrmTrialValues>(EMPTY_CRM_TRIAL_VALUES)
  const summaryRef = useRef<HTMLDivElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)

  const errors = state.status === 'invalid' ? state.errors : {}
  const errorList = CRM_TRIAL_FIELD_ORDER.filter((key) => errors[key])

  useEffect(() => {
    if (state.status === 'invalid') summaryRef.current?.focus()
    if (state.status === 'sent') {
      doneRef.current?.focus()
      trackConversion(CRM_TRIAL_CONVERSION)
    }
  }, [state])

  if (state.status === 'sent') {
    return (
      <div className="c-crm-trial-form__done" id="ct-done" ref={doneRef} role="status" tabIndex={-1}>
        <h2 className="c-crm-trial-form__done-title">
          {state.firstName ? `Thanks, ${state.firstName}` : 'Thank you'}
        </h2>
        <p className="c-crm-trial-form__done-text">
          We’ve received your trial request for <strong>{state.agency}</strong>. Our team will set up
          your SAMS CRM account and send your login details to <strong>{state.email}</strong>.
        </p>
        <ol className="c-crm-trial-form__steps">
          <li className="c-crm-trial-form__step">
            <strong>Set your password.</strong> Open the email from SAMS CRM and use the link to set
            your password. If it hasn’t arrived within a few minutes, check your spam or junk folder.
          </li>
          <li className="c-crm-trial-form__step">
            <strong>Complete your business profile.</strong> After you log in, add your head office
            location, opening hours, main business email, an example study destination and a few
            other details about your agency.
          </li>
          <li className="c-crm-trial-form__step">
            <strong>We switch your account on.</strong> Our team checks your details and makes your
            account live. You’re then ready to use SAMS CRM.
          </li>
        </ol>
        <div className="c-crm-trial-form__links">
          <Link className="c-crm-trial-form__link" href={pricingHref}>
            See plans and pricing
          </Link>
          <Link className="c-crm-trial-form__link" href={demoHref}>
            Book a walkthrough with our team
          </Link>
        </div>
      </div>
    )
  }

  const set = (key: TextKey) => (value: string) => setValues((prev) => ({ ...prev, [key]: value }))

  const agencyFields: FieldSpec[] = [
    { key: 'agency', label: 'Agency or business name', autoComplete: 'organization', full: true },
    { key: 'city', label: 'City', autoComplete: 'address-level2' },
    {
      key: 'country',
      label: 'Country',
      autoComplete: 'country',
      options: [{ value: '', label: 'Choose a country' }, ...countries],
    },
    {
      key: 'size',
      label: 'Number of staff',
      autoComplete: 'off',
      options: [{ value: '', label: 'Choose a size' }, ...CRM_TRIAL_STAFF_SIZES],
    },
    {
      key: 'website',
      label: 'Website',
      autoComplete: 'url',
      type: 'url',
      optional: true,
      placeholder: 'https://',
      hint: 'Start with https://',
    },
  ]

  const ownerFields: FieldSpec[] = [
    { key: 'first', label: 'First name', autoComplete: 'given-name' },
    { key: 'last', label: 'Last name', autoComplete: 'family-name' },
    { key: 'title', label: 'Job title', autoComplete: 'organization-title', full: true },
    {
      key: 'email',
      label: 'Work email',
      autoComplete: 'email',
      type: 'email',
      hint: 'Your login details go here.',
    },
    {
      key: 'phone',
      label: 'Phone number',
      autoComplete: 'tel',
      type: 'tel',
      hint: 'Include your country code, for example +44.',
    },
  ]

  function renderField(f: FieldSpec): ReactNode {
    const id = crmTrialFieldId(f.key)
    const error = errors[f.key]
    const hintId = f.hint ? `${id}-hint` : null
    const errorId = `${id}-error`
    const describedBy = [hintId, error ? errorId : null].filter(Boolean).join(' ') || undefined
    const common = {
      'aria-describedby': describedBy,
      'aria-invalid': error ? ('true' as const) : undefined,
      autoComplete: f.autoComplete,
      id,
      name: f.key,
      required: !f.optional,
    }

    return (
      <div
        className={`c-crm-trial-form__field${f.full ? ' c-crm-trial-form__field--full' : ''}`}
        key={f.key}
      >
        <label className="c-crm-trial-form__label" htmlFor={id}>
          {f.label}
          {f.optional ? <span className="c-crm-trial-form__optional"> (optional)</span> : null}
        </label>
        {f.options ? (
          <Select
            {...common}
            onChange={(event) => set(f.key)(event.target.value)}
            options={f.options}
            value={values[f.key]}
          />
        ) : (
          <Input
            {...common}
            maxLength={f.key === 'email' ? 254 : 200}
            onChange={(event) => set(f.key)(event.target.value)}
            placeholder={f.placeholder}
            type={f.type ?? 'text'}
            value={values[f.key]}
          />
        )}
        {f.hint ? (
          <span className="c-crm-trial-form__hint" id={hintId ?? undefined}>
            {f.hint}
          </span>
        ) : null}
        <FieldError id={errorId} message={error} />
      </div>
    )
  }

  const statusMessage = state.status === 'error' || state.status === 'limited' ? state.message : null

  return (
    <form action={formAction} aria-describedby="ct-req" className="c-crm-trial-form" noValidate>
      <p className="c-crm-trial-form__req" id="ct-req">
        All fields are required unless marked optional.
      </p>

      {errorList.length ? (
        <div
          className="c-crm-trial-form__summary"
          id="ct-errs"
          ref={summaryRef}
          role="alert"
          tabIndex={-1}
        >
          <p className="c-crm-trial-form__summary-title">
            {errorList.length === 1 ? 'There is a problem' : `There are ${errorList.length} problems`}
          </p>
          <ul className="c-crm-trial-form__summary-list">
            {errorList.map((key) => (
              <li key={key}>
                <a className="c-crm-trial-form__summary-link" href={`#${crmTrialFieldId(key)}`}>
                  {errors[key]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div aria-hidden="true" className="sr-only">
        <label htmlFor="ct-company-url">Company URL</label>
        <input
          autoComplete="off"
          defaultValue=""
          id="ct-company-url"
          name={CRM_TRIAL_HONEYPOT}
          tabIndex={-1}
          type="text"
        />
      </div>
      {source ? <input name="src" type="hidden" value={source} /> : null}

      <fieldset className="c-crm-trial-form__group">
        <legend className="c-crm-trial-form__legend">Your agency</legend>
        {agencyFields.map(renderField)}
      </fieldset>

      <fieldset className="c-crm-trial-form__group">
        <legend className="c-crm-trial-form__legend">About you</legend>
        {ownerFields.map(renderField)}
      </fieldset>

      <div className="c-crm-trial-form__terms">
        <div className="c-crm-trial-form__check">
          <input
            aria-describedby={errors.terms ? 'ct-terms-error' : undefined}
            aria-invalid={errors.terms ? 'true' : undefined}
            checked={values.terms}
            className="c-crm-trial-form__checkbox"
            id={crmTrialFieldId('terms')}
            name="terms"
            onChange={(event) => setValues((prev) => ({ ...prev, terms: event.target.checked }))}
            required
            type="checkbox"
          />
          <label className="c-crm-trial-form__check-label" htmlFor={crmTrialFieldId('terms')}>
            I agree to the{' '}
            <Link className="c-crm-trial-form__link" href={termsHref}>
              Terms and Conditions
            </Link>{' '}
            and have read the{' '}
            <Link className="c-crm-trial-form__link" href={privacyHref}>
              Privacy Policy
            </Link>
            .
          </label>
        </div>
        <FieldError id="ct-terms-error" message={errors.terms} />
      </div>

      {statusMessage ? (
        <p className="c-crm-trial-form__save-error" role="alert">
          {statusMessage}
        </p>
      ) : null}

      <Button
        className="c-crm-trial-form__submit"
        loading={isPending}
        loadingLabel="Starting your trial…"
        size="lg"
        type="submit"
        variant="accent"
      >
        Start my free trial
      </Button>
      <span className="sr-only" role="status">
        {isPending ? 'Sending your details…' : ''}
      </span>
      <p className="c-crm-trial-form__note">
        We’ll use these details to set up your account and contact you about your trial.
      </p>
    </form>
  )
}
