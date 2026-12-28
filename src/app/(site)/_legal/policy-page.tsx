import type { Metadata } from 'next'

import { Eyebrow } from '@/components/atoms/Eyebrow'
import { JsonLd } from '@/components/atoms/JsonLd'
import { Breadcrumb } from '@/components/molecules/Breadcrumb'
import { PolicyAside } from '@/components/organisms/PolicyAside'
import { PolicyBody } from '@/components/organisms/PolicyBody'
import { breadcrumbList } from '@/lib/jsonld'
import { getPolicyInfo, getPolicySource, POLICIES, type PolicyKey } from '@/lib/policies'
import { parsePolicy } from '@/lib/policy'
import { pageMetadata } from '@/lib/page-metadata'

import './policy-page.css'

export function policyMetadata(key: PolicyKey): Promise<Metadata> {
  const info = getPolicyInfo(key)
  const parsed = parsePolicy(getPolicySource(key))
  const pageTitle = parsed.title || info.name

  return pageMetadata({
    path: info.route,
    title: pageTitle,
    description: `${pageTitle} for SAMS Global Solutions Ltd, covering SAMS CRM, SAMS Pay, SAMS Manage and SAMS Planner.`,
  })
}

export function renderPolicy(key: PolicyKey) {
  const info = getPolicyInfo(key)
  const parsed = parsePolicy(getPolicySource(key))
  const pageTitle = parsed.title || info.name

  const breadcrumbSchema = breadcrumbList([
    { name: 'Home', url: '/' },
    { name: pageTitle, url: info.route },
  ])

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <section aria-labelledby="pol-title" className="c-legal-band">
        <div className="c-legal-band__in">
          <Breadcrumb
            items={[{ label: 'Home', href: '/' }, { label: 'Legal' }]}
          />
          <Eyebrow variant="plain-dark">Legal</Eyebrow>
          <h1 className="c-legal-band__title" id="pol-title">
            {pageTitle}
          </h1>
        </div>
      </section>
      <div className="c-legal-grid">
        <PolicyAside currentKey={key} policies={POLICIES} toc={parsed.toc} />
        <PolicyBody blocks={parsed.blocks} titleId="pol-title" />
      </div>
    </>
  )
}
