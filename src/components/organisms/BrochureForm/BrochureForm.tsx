'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'

import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import {
  BROCHURE_REQUEST_LIMITS,
  type BrochureActionState,
  type BrochureFormValues,
} from '@/lib/brochures/validate'
import type { BrochuresPageContent } from '@/lib/brochures-data'

import './BrochureForm.css'

export interface BrochureFormProps {
  slug: string
  productSlug: string | null
  productName: string | null
  copy: Pick<
    BrochuresPageContent,
    'formHeading' | 'formIntro' | 'submitLabel' | 'privacyNote' | 'successHeading' | 'successText'
  >
  action: (prevState: BrochureActionState, formData: FormData) => Promise<BrochureActionState>
}

const INITIAL_STATE: BrochureActionState = { status: 'idle' }

export function BrochureForm({ slug, productSlug, productName, copy, action }: BrochureFormProps) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_STATE)
  const [values, setValues] = useState<BrochureFormValues>(() =>
    state.status === 'invalid' ||
    state.status === 'limited' ||
    state.status === 'unavailable' ||
    state.status === 'error'
      ? state.values
      : { name: '', email: '', organisation: '' },
  )

  const demoHref = productSlug
    ? `/book-a-demo/?product=${encodeURIComponent(productSlug)}`
    : '/book-a-demo/'
  const demoLabel = productName ? `Book a ${productName} demo` : 'Book a SAMS demo'

  if (state.status === 'sent') {
    const greeting = state.firstName ? `Thanks, ${state.firstName}` : 'Thanks'
    const downloadLabel = state.sizeLabel
      ? `Download brochure (PDF, ${state.sizeLabel})`
      : 'Download brochure (PDF)'

    return (
      <div className="c-brochure-success" role="status">
        <p className="c-brochure-success__kicker">{greeting}</p>
        <h3 className="c-brochure-success__title">{copy.successHeading}</h3>
        <p className="c-brochure-success__text">{copy.successText}</p>
        {state.downloadUrl ? (
          <a
            className="c-button c-button--primary c-button--lg c-brochure-success__download"
            download
            href={state.downloadUrl}
          >
            {downloadLabel}
          </a>
        ) : null}
        <Link className="c-brochure-success__demo" href={demoHref}>
          {demoLabel}
        </Link>
      </div>
    )
  }

  const errors = state.status === 'invalid' ? state.errors : {}
  const statusError =
    state.status === 'limited' || state.status === 'unavailable' || state.status === 'error'
      ? state.message
      : null

  function updateField<K extends keyof BrochureFormValues>(key: K, value: BrochureFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <form
      action={formAction}
      aria-labelledby="bp-form-title"
      className="c-brochure-form"
      noValidate
    >
      <input name="slug" type="hidden" value={slug} />

      <div aria-hidden="true" className="sr-only">
        <label htmlFor="bp-website">Website</label>
        <input
          autoComplete="off"
          defaultValue=""
          id="bp-website"
          name="website"
          tabIndex={-1}
          type="text"
        />
      </div>

      <div className="c-brochure-form__head">
        <h2 className="c-brochure-form__title" id="bp-form-title">
          {copy.formHeading}
        </h2>
        <p className="c-brochure-form__intro">{copy.formIntro}</p>
      </div>

      {statusError ? (
        <p className="c-brochure-form__alert" role="alert">
          {statusError}
        </p>
      ) : null}

      <FormField
        error={errors.name}
        errorId="bp-name-error"
        htmlFor="bp-name"
        label="Name"
        required
      >
        <Input
          aria-describedby={errors.name ? 'bp-name-error' : undefined}
          aria-invalid={errors.name ? 'true' : undefined}
          autoComplete="name"
          id="bp-name"
          maxLength={BROCHURE_REQUEST_LIMITS.name}
          name="name"
          onChange={(event) => updateField('name', event.target.value)}
          required
          type="text"
          value={values.name}
        />
      </FormField>

      <FormField
        error={errors.email}
        errorId="bp-email-error"
        htmlFor="bp-email"
        label="Work email"
        required
      >
        <Input
          aria-describedby={errors.email ? 'bp-email-error' : undefined}
          aria-invalid={errors.email ? 'true' : undefined}
          autoComplete="email"
          id="bp-email"
          maxLength={BROCHURE_REQUEST_LIMITS.email}
          name="email"
          onChange={(event) => updateField('email', event.target.value)}
          required
          type="email"
          value={values.email}
        />
      </FormField>

      <FormField
        error={errors.organisation}
        errorId="bp-org-error"
        htmlFor="bp-org"
        label="Organisation"
        required
      >
        <Input
          aria-describedby={errors.organisation ? 'bp-org-error' : undefined}
          aria-invalid={errors.organisation ? 'true' : undefined}
          autoComplete="organization"
          id="bp-org"
          maxLength={BROCHURE_REQUEST_LIMITS.organisation}
          name="organisation"
          onChange={(event) => updateField('organisation', event.target.value)}
          required
          type="text"
          value={values.organisation}
        />
      </FormField>

      <Button
        className="c-brochure-form__submit"
        loading={isPending}
        loadingLabel="Sending…"
        size="lg"
        type="submit"
        variant="primary"
      >
        {copy.submitLabel}
      </Button>
      <span className="sr-only" role="status">
        {isPending ? 'Sending your details…' : ''}
      </span>

      <p className="c-brochure-form__privacy">
        {copy.privacyNote} Read our{' '}
        <Link className="c-brochure-form__policy-link" href="/privacy-policy/">
          privacy policy
        </Link>
        .
      </p>
    </form>
  )
}
