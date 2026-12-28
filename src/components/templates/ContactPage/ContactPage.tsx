import { TypeTabs, type TypeTabItem } from '@/components/molecules/TypeTabs'
import { ContactAside } from '@/components/organisms/ContactAside'
import { ContactForm } from '@/components/organisms/ContactForm'
import { Hero } from '@/components/organisms/Hero'
import type { ContactPageContent } from '@/lib/contact-page'
import type {
  ContactActionState,
  ContactFormValues,
  ContactProductOption,
  ContactRoute,
  ContactType,
} from '@/lib/contact/types'
import type { HeroData } from '@/lib/hero'
import type { ShellSiteSettings } from '@/lib/site-shell'

import './ContactPage.css'

export interface ContactPageTemplateProps {
  hero: HeroData
  type: ContactType
  page: ContactRoute
  content: ContactPageContent
  tabs: ReadonlyArray<TypeTabItem>
  productOptions: ReadonlyArray<ContactProductOption>
  initialProduct: string | null
  initialValues?: Partial<ContactFormValues>
  resetHref: string
  settings: ShellSiteSettings
  action: (prevState: ContactActionState, formData: FormData) => Promise<ContactActionState>
}

export function ContactPageTemplate({
  hero,
  type,
  page,
  content,
  tabs,
  productOptions,
  initialProduct,
  initialValues,
  resetHref,
  settings,
  action,
}: ContactPageTemplateProps) {
  const typeCopy = content.types[type]

  return (
    <div className="t-contact-page">
      <Hero hero={hero} titleId="contact-hero-title" />
      <section className="t-contact-body">
        <div className="u-container t-contact-body__grid">
          <div className="t-contact-body__main">
            <TypeTabs items={tabs} />
            <ContactForm
              action={action}
              copy={typeCopy}
              initialProduct={initialProduct}
              initialValues={initialValues}
              key={`${type}:${initialProduct ?? ''}`}
              page={page}
              privacyNote={content.privacyNote}
              productOptions={productOptions}
              resetHref={resetHref}
              type={type}
            />
          </div>
          <div className="t-contact-body__aside">
            <ContactAside
              directHeading={content.directHeading}
              nextHeading={content.nextHeading}
              nextSteps={typeCopy.next}
              settings={settings}
            />
          </div>
        </div>
      </section>
    </div>
  )
}
