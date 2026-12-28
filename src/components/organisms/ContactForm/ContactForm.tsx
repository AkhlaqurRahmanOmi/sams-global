'use client'

import { useActionState, type MouseEvent, useState } from 'react'

import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { Select } from '@/components/atoms/Select'
import { Textarea } from '@/components/atoms/Textarea'
import { CheckboxGroup } from '@/components/molecules/CheckboxGroup'
import { FormField } from '@/components/molecules/FormField'
import type { ContactTypeCopy } from '@/lib/contact-page'
import {
  FIELD_LIMITS,
  ORG_TYPE_OPTIONS,
  type ContactActionState,
  type ContactFormValues,
  type ContactProductOption,
  type ContactRoute,
  type ContactType,
} from '@/lib/contact/types'

import './ContactForm.css'

export interface ContactFormProps {
  type: ContactType
  page: ContactRoute
  copy: ContactTypeCopy
  privacyNote: string
  productOptions: ReadonlyArray<ContactProductOption>
  initialProduct: string | null
  initialValues?: Partial<ContactFormValues>
  resetHref: string
  action: (prevState: ContactActionState, formData: FormData) => Promise<ContactActionState>
}

const INITIAL_ACTION_STATE: ContactActionState = { status: 'idle' }

function buildInitialValues(
  initialProduct: string | null,
  state: ContactActionState,
  initialValues?: Partial<ContactFormValues>,
): ContactFormValues {
  if (state.status === 'invalid' || state.status === 'limited' || state.status === 'error') {
    return state.values
  }

  return {
    name: initialValues?.name ?? '',
    email: initialValues?.email ?? '',
    organisation: initialValues?.organisation ?? '',
    orgType: initialProduct === 'crm' ? 'agency' : '',
    role: '',
    products: initialProduct ? [initialProduct] : [],
    product: initialProduct ?? '',
    message: initialValues?.message ?? '',
  }
}

function formatProductList(names: readonly string[]): string {
  if (names.length === 0) {
    return 'SAMS'
  }
  if (names.length === 1) {
    return names[0]
  }
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

function formatSuccessText(template: string, products: readonly string[], email: string): string {
  return template
    .replaceAll('{products}', formatProductList(products))
    .replaceAll('{email}', email || 'you')
}

export function ContactForm({
  type,
  page,
  copy,
  privacyNote,
  productOptions,
  initialProduct,
  initialValues,
  resetHref,
  action,
}: ContactFormProps) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_ACTION_STATE)
  const [values, setValues] = useState<ContactFormValues>(() =>
    buildInitialValues(initialProduct, state, initialValues),
  )
  const [dismissedSent, setDismissedSent] = useState<ContactActionState | null>(null)

  const showSuccess = state.status === 'sent' && state !== dismissedSent
  const errors = state.status === 'invalid' ? state.errors : {}

  function updateField<K extends keyof ContactFormValues>(key: K, value: ContactFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function handleProductToggle(productKey: string, checked: boolean) {
    setValues((prev) => {
      const next = checked
        ? Array.from(new Set([...prev.products, productKey]))
        : prev.products.filter((item) => item !== productKey)
      return { ...prev, products: next }
    })
  }

  function handleReset(event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) {
    event.preventDefault()
    setDismissedSent(state)
    setValues((prev) => ({
      name: '',
      email: '',
      organisation: '',
      orgType: prev.orgType,
      role: '',
      products: prev.products,
      product: prev.product,
      message: '',
    }))
  }

  if (showSuccess && state.status === 'sent') {
    const title = state.firstName ? `Thank you, ${state.firstName}` : 'Thank you'
    const text = formatSuccessText(copy.successText, state.products, state.email)

    return (
      <div className="c-contact-success" role="status">
        <h2 className="c-contact-success__title">{title}</h2>
        <p className="c-contact-success__text">{text}</p>
        <Button href={resetHref} onClick={handleReset} variant="outline">
          Send another request
        </Button>
      </div>
    )
  }

  const checkboxOptions = productOptions.map((product) => ({
    value: product.key,
    label: product.name,
  }))

  const brochureProductOptions = [
    { value: '', label: 'Not sure yet' },
    ...productOptions.map((product) => ({ value: product.key, label: product.name })),
  ]

  const statusMessage =
    state.status === 'limited' || state.status === 'error' ? state.message : null

  return (
    <form action={formAction} className="c-contact-form" noValidate>
      <input name="type" type="hidden" value={type} />
      <input name="page" type="hidden" value={page} />

      <div aria-hidden="true" className="sr-only">
        <label htmlFor="contact-website">Website</label>
        <input
          autoComplete="off"
          defaultValue=""
          id="contact-website"
          name="website"
          tabIndex={-1}
          type="text"
        />
      </div>

      <p className="c-contact-form__intro">{copy.formIntro} Fields marked * are required.</p>

      <FormField
        error={errors.name}
        errorId="contact-name-error"
        htmlFor="contact-name"
        label="Full name"
        required
      >
        <Input
          aria-describedby={errors.name ? 'contact-name-error' : undefined}
          aria-invalid={errors.name ? 'true' : undefined}
          autoComplete="name"
          id="contact-name"
          maxLength={FIELD_LIMITS.name}
          name="name"
          onChange={(event) => updateField('name', event.target.value)}
          required
          type="text"
          value={values.name}
        />
      </FormField>

      <FormField
        error={errors.email}
        errorId="contact-email-error"
        htmlFor="contact-email"
        label="Work email"
        required
      >
        <Input
          aria-describedby={errors.email ? 'contact-email-error' : undefined}
          aria-invalid={errors.email ? 'true' : undefined}
          autoComplete="email"
          id="contact-email"
          maxLength={FIELD_LIMITS.email}
          name="email"
          onChange={(event) => updateField('email', event.target.value)}
          required
          type="email"
          value={values.email}
        />
      </FormField>

      <FormField
        error={errors.organisation}
        errorId="contact-organisation-error"
        htmlFor="contact-organisation"
        label="Organisation"
        required
      >
        <Input
          aria-describedby={errors.organisation ? 'contact-organisation-error' : undefined}
          aria-invalid={errors.organisation ? 'true' : undefined}
          autoComplete="organization"
          id="contact-organisation"
          maxLength={FIELD_LIMITS.organisation}
          name="organisation"
          onChange={(event) => updateField('organisation', event.target.value)}
          required
          type="text"
          value={values.organisation}
        />
      </FormField>

      <FormField
        error={errors.orgType}
        errorId="contact-orgType-error"
        htmlFor="contact-orgType"
        label="Organisation type"
      >
        <Select
          aria-describedby={errors.orgType ? 'contact-orgType-error' : undefined}
          aria-invalid={errors.orgType ? 'true' : undefined}
          id="contact-orgType"
          name="orgType"
          onChange={(event) => updateField('orgType', event.target.value)}
          options={ORG_TYPE_OPTIONS}
          value={values.orgType}
        />
      </FormField>

      {type === 'demo' ? (
        <>
          <CheckboxGroup
            error={errors.products}
            errorId="contact-products-error"
            help="Choose as many as you like, or leave them all clear if you’re not sure yet."
            legend="Products you’d like to see"
            name="products"
            onToggle={handleProductToggle}
            options={checkboxOptions}
            selectedValues={values.products}
          />

          <FormField
            error={errors.role}
            errorId="contact-role-error"
            htmlFor="contact-role"
            label="Job title"
          >
            <Input
              aria-describedby={errors.role ? 'contact-role-error' : undefined}
              aria-invalid={errors.role ? 'true' : undefined}
              autoComplete="organization-title"
              id="contact-role"
              maxLength={FIELD_LIMITS.role}
              name="role"
              onChange={(event) => updateField('role', event.target.value)}
              type="text"
              value={values.role}
            />
          </FormField>

          <FormField
            error={errors.message}
            errorId="contact-message-error"
            fullWidth
            htmlFor="contact-message"
            label="Anything you’d like the demo to cover?"
          >
            <Textarea
              aria-describedby={errors.message ? 'contact-message-error' : undefined}
              aria-invalid={errors.message ? 'true' : undefined}
              id="contact-message"
              maxLength={FIELD_LIMITS.message}
              name="message"
              onChange={(event) => updateField('message', event.target.value)}
              value={values.message}
            />
          </FormField>
        </>
      ) : null}

      {type === 'brochure' ? (
        <FormField
          error={errors.product}
          errorId="contact-product-error"
          htmlFor="contact-product"
          label="Product of most interest"
        >
          <Select
            aria-describedby={errors.product ? 'contact-product-error' : undefined}
            aria-invalid={errors.product ? 'true' : undefined}
            id="contact-product"
            name="product"
            onChange={(event) => updateField('product', event.target.value)}
            options={brochureProductOptions}
            value={values.product}
          />
        </FormField>
      ) : null}

      {type === 'enquiry' || type === 'programme' ? (
        <FormField
          error={errors.message}
          errorId="contact-message-error"
          fullWidth
          htmlFor="contact-message"
          label={type === 'enquiry' ? 'Your question' : 'Anything we should know?'}
          required={type === 'enquiry'}
        >
          <Textarea
            aria-describedby={errors.message ? 'contact-message-error' : undefined}
            aria-invalid={errors.message ? 'true' : undefined}
            id="contact-message"
            maxLength={FIELD_LIMITS.message}
            name="message"
            onChange={(event) => updateField('message', event.target.value)}
            required={type === 'enquiry'}
            value={values.message}
          />
        </FormField>
      ) : null}

      {statusMessage ? (
        <p className="c-contact-form__status-error" role="alert">
          {statusMessage}
        </p>
      ) : null}

      <div className="c-contact-form__actions">
        <Button
          className="c-contact-form__submit"
          loading={isPending}
          loadingLabel="Sending…"
          size="lg"
          type="submit"
          variant="accent"
        >
          {copy.submitLabel}
        </Button>
        <span className="sr-only" role="status">
          {isPending ? 'Sending your details…' : ''}
        </span>
        <span className="c-contact-form__privacy">{privacyNote}</span>
      </div>
    </form>
  )
}
