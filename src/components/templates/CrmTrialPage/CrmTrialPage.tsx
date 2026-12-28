import { Eyebrow } from '@/components/atoms/Eyebrow'
import { TextLink } from '@/components/atoms/TextLink'
import type { SelectOption } from '@/components/atoms/Select'
import { Breadcrumb } from '@/components/molecules/Breadcrumb'
import { CrmTrialForm, type CrmTrialFormProps } from '@/components/organisms/CrmTrialForm'
import { TrialAside, type TrialAsideProps } from '@/components/organisms/TrialAside'
import { TrialSteps } from '@/components/organisms/TrialSteps'
import { CRM_PRODUCT_PATH } from '@/lib/crm-pricing/routes'

import './CrmTrialPage.css'

export interface CrmTrialPageProps {
  productName: string
  loginUrl: string
  countries: ReadonlyArray<SelectOption>
  source: string | null
  action: CrmTrialFormProps['action']
  links: Pick<CrmTrialFormProps, 'termsHref' | 'privacyHref' | 'pricingHref' | 'demoHref'>
  aside: TrialAsideProps
}

/** SAMS CRM free-trial page (spec 18, CT-1 to CT-5; CrmTrial.dc.html). */
export function CrmTrialPage({
  productName,
  loginUrl,
  countries,
  source,
  action,
  links,
  aside,
}: CrmTrialPageProps) {
  return (
    <div className="t-crm-trial">
      <section aria-labelledby="ct-hero-title" className="t-crm-trial__hero">
        <div className="u-container t-crm-trial__hero-in">
          <Breadcrumb
            items={[
              { label: 'For agencies', href: '/agencies/' },
              { label: productName, href: CRM_PRODUCT_PATH },
              { label: 'Free trial' },
            ]}
            variant="inverse"
          />
          <Eyebrow>{productName} free trial</Eyebrow>
          <h1 className="t-crm-trial__title" id="ct-hero-title">
            Try {productName} free for 14 days
          </h1>
          <p className="t-crm-trial__intro">
            Set up your agency’s account in a couple of minutes. No payment details needed. Already
            have an account?{' '}
            <TextLink external href={loginUrl} underline variant="inverse">
              Log in
            </TextLink>
            .
          </p>
        </div>
      </section>
      <div className="t-crm-trial__body">
        <div className="u-container t-crm-trial__grid">
          <div className="t-crm-trial__card">
            <CrmTrialForm action={action} countries={countries} source={source} {...links} />
          </div>
          <TrialAside {...aside} />
        </div>
      </div>
      <TrialSteps />
    </div>
  )
}
