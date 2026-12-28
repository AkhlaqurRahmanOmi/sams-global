'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'

import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import {
  REGISTRATION_LIMITS,
  type RegistrationActionState,
  type RegistrationFormValues,
} from '@/lib/events/validate'

import './RegisterForm.css'

export interface RegisterFormProps {
  slug: string
  source: string
  submitLabel: string
  action: (
    prevState: RegistrationActionState,
    formData: FormData,
  ) => Promise<RegistrationActionState>
}

const INITIAL_STATE: RegistrationActionState = { status: 'idle' }

export function RegisterForm({ slug, source, submitLabel, action }: RegisterFormProps) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_STATE)
  const [values, setValues] = useState<RegistrationFormValues>(() =>
    state.status === 'invalid' ||
    state.status === 'limited' ||
    state.status === 'closed' ||
    state.status === 'error'
      ? state.values
      : { name: '', email: '', organisation: '' },
  )

  if (state.status === 'sent') {
    return (
      <div className="c-register-success" role="status">
        <h3 className="c-register-success__title">You’re registered for {state.title}</h3>
        {state.facts.length > 0 ? (
          <dl className="c-register-success__facts">
            {state.facts.map((fact) => (
              <div className="c-register-success__fact" key={fact.label}>
                <dt className="c-register-success__dt">{fact.label}</dt>
                <dd className="c-register-success__dd">{fact.text}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <p className="c-register-success__text">
          We’ve saved your place. We’ll be in touch with joining details before the day.
        </p>
      </div>
    )
  }

  const errors = state.status === 'invalid' ? state.errors : {}
  const statusError =
    state.status === 'limited' || state.status === 'closed' || state.status === 'error'
      ? state.message
      : null

  function updateField<K extends keyof RegistrationFormValues>(
    key: K,
    value: RegistrationFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <form action={formAction} aria-labelledby="reg-title" className="c-register-form" noValidate>
      <input name="slug" type="hidden" value={slug} />
      <input name="source" type="hidden" value={source} />

      <div aria-hidden="true" className="sr-only">
        <label htmlFor="reg-website">Website</label>
        <input
          autoComplete="off"
          defaultValue=""
          id="reg-website"
          name="website"
          tabIndex={-1}
          type="text"
        />
      </div>

      <h3 className="c-register-form__title" id="reg-title">
        Register
      </h3>

      {statusError ? (
        <p className="c-register-form__alert" role="alert">
          {statusError}
        </p>
      ) : null}

      <FormField
        error={errors.name}
        errorId="reg-name-error"
        htmlFor="reg-name"
        label="Name"
        required
      >
        <Input
          aria-describedby={errors.name ? 'reg-name-error' : undefined}
          aria-invalid={errors.name ? 'true' : undefined}
          autoComplete="name"
          id="reg-name"
          maxLength={REGISTRATION_LIMITS.name}
          name="name"
          onChange={(event) => updateField('name', event.target.value)}
          required
          type="text"
          value={values.name}
        />
      </FormField>

      <FormField
        error={errors.email}
        errorId="reg-email-error"
        htmlFor="reg-email"
        label="Work email"
        required
      >
        <Input
          aria-describedby={errors.email ? 'reg-email-error' : undefined}
          aria-invalid={errors.email ? 'true' : undefined}
          autoComplete="email"
          id="reg-email"
          maxLength={REGISTRATION_LIMITS.email}
          name="email"
          onChange={(event) => updateField('email', event.target.value)}
          required
          type="email"
          value={values.email}
        />
      </FormField>

      <FormField
        error={errors.organisation}
        errorId="reg-org-error"
        htmlFor="reg-org"
        label="Organisation"
        required
      >
        <Input
          aria-describedby={errors.organisation ? 'reg-org-error' : undefined}
          aria-invalid={errors.organisation ? 'true' : undefined}
          autoComplete="organization"
          id="reg-org"
          maxLength={REGISTRATION_LIMITS.organisation}
          name="organisation"
          onChange={(event) => updateField('organisation', event.target.value)}
          required
          type="text"
          value={values.organisation}
        />
      </FormField>

      <Button
        className="c-register-form__submit"
        loading={isPending}
        loadingLabel="Sending…"
        size="lg"
        type="submit"
        variant="accent"
      >
        {submitLabel}
      </Button>
      <span className="sr-only" role="status">
        {isPending ? 'Sending your details…' : ''}
      </span>

      <p className="c-register-form__footnote">
        We’ll use these details to manage your place. Read our{' '}
        <Link className="c-register-form__policy-link" href="/privacy-policy/">
          privacy policy
        </Link>
        .
      </p>
    </form>
  )
}
