import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter, SetStepNav } from '@payloadcms/ui'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'
import { getViewAsContext } from '@/lib/admin/viewAsServer'
import { getCalculatorSettings } from '@/lib/calculator/settings'

import { AdminPageHeader } from '../organisms/AdminPageHeader'
import {
  CalculatorEnquiriesClient,
  type CalculatorEnquiryRow,
} from './CalculatorEnquiriesClient'

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

function num(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback
}

/**
 * Calculator Enquiries & Settings root view (spec 19 E11, AD-12, CA-A1..A3).
 */
export async function CalculatorEnquiriesView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, locale, permissions, visibleEntities } = initPageResult
  const payload = req.payload

  if (!req.user) {
    redirect('/admin/login')
  }

  const { effectiveUser, viewingAsRole } = await getViewAsContext(
    payload,
    req.user as AccessUser,
    req.headers ?? null,
  )

  const canView = can(effectiveUser, 'calculatorEnquiries.view')
  const canExport = can(effectiveUser, 'calculatorEnquiries.export')
  const canManageSettings = can(effectiveUser, 'settings.manage')

  if (!canView && !canManageSettings) {
    redirect('/admin')
  }

  const [enquiriesRes, settings] = await Promise.all([
    canView
      ? payload
          .find({
            collection: 'calculator-enquiries',
            sort: '-createdAt',
            limit: 500,
            depth: 0,
            overrideAccess: false,
            user: effectiveUser ?? undefined,
          })
          .catch(() => null)
      : Promise.resolve(null),
    getCalculatorSettings(payload),
  ])

  const enquiries: CalculatorEnquiryRow[] = (enquiriesRes?.docs ?? []).map((raw) => {
    const doc = raw as unknown as Record<string, unknown>
    const inputs = (doc.inputs ?? {}) as Record<string, unknown>
    const results = (doc.results ?? {}) as Record<string, unknown>
    const snap = (doc.settingsSnapshot ?? {}) as Record<string, unknown>
    return {
      id: String(doc.id),
      createdAt: str(doc.createdAt),
      name: str(doc.name),
      email: str(doc.email),
      emailVerified: Boolean(doc.emailVerified),
      verifiedAt: str(doc.verifiedAt),
      institution: str(doc.institution),
      jobTitle: str(doc.jobTitle),
      country: str(doc.country),
      currency: str(doc.currency, 'GBP'),
      newStudents: num(inputs.newStudents),
      agentPct: num(inputs.agentPct),
      additionalClaims: num(inputs.additionalClaims),
      minutesPerClaim: num(inputs.minutesPerClaim),
      hourlyCost:
        inputs.hourlyCost != null && Number.isFinite(Number(inputs.hourlyCost))
          ? Number(inputs.hourlyCost)
          : null,
      estimatedAnnualClaims: num(results.estimatedAnnualClaims),
      staffTimeReleasedHours: num(results.staffTimeReleasedHours),
      equivalentStaffCost:
        results.equivalentStaffCost != null &&
        Number.isFinite(Number(results.equivalentStaffCost))
          ? Number(results.equivalentStaffCost)
          : null,
      askedFor: str(doc.askedFor, 'none'),
      benchmarkRatePct: num(snap.benchmarkRatePct, settings.benchmarkRatePct),
    }
  })

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      req={req}
      searchParams={searchParams}
      user={req.user}
      visibleEntities={visibleEntities}
    >
      <SetStepNav
        nav={[{ label: 'Calculator Enquiries', url: '/admin/calculator-enquiries' }]}
      />
      <Gutter className="c-adm-calc">
        <AdminPageHeader
          breadcrumbs={[
            { label: 'SAMS Pay' },
            { label: 'Commission processing savings calculator' },
          ]}
          title="Calculator Enquiries"
          helpGuide="enquiries-export"
          intro="Verified visitors who used the SAMS Pay savings calculator, and the settings the calculator uses. The calculator never shows SAMS Pay pricing."
        />
        <CalculatorEnquiriesClient
          enquiries={enquiries}
          initialSettings={settings}
          canViewEnquiries={canView}
          canExportEnquiries={canExport}
          canManageSettings={canManageSettings}
          readOnlyViewAs={Boolean(viewingAsRole)}
        />
      </Gutter>
    </DefaultTemplate>
  )
}
