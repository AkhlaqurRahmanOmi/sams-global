import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter, SetStepNav } from '@payloadcms/ui'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'
import { getViewAsContext } from '@/lib/admin/viewAsServer'
import { formatStat, type StatFormat } from '@/lib/statistics/format'

import { EmptyState } from '../molecules/EmptyState'
import { AdminPageHeader } from '../organisms/AdminPageHeader'
import {
  AboutPartnersClient,
  type AboutPartnerDraftState,
  type OrganisationItem,
  type StatisticOption,
} from './AboutPartnersClient'

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

function num(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback
}

function relObj(v: unknown): Record<string, unknown> | null {
  return v && typeof v === 'object' ? (v as Record<string, unknown>) : null
}

function relId(v: unknown): string {
  if (typeof v === 'string' && v.trim()) return v
  const obj = relObj(v)
  return obj && obj.id != null ? String(obj.id) : ''
}

function extractPartnerState(doc: Record<string, unknown> | null): AboutPartnerDraftState {
  const about = relObj(doc?.about) ?? {}
  const partners = relObj(about.partners) ?? {}
  const quotes = relObj(about.quotes) ?? {}
  const devPartners = relObj(about.devPartners) ?? {}
  const collaborations = relObj(about.collaborations) ?? {}

  const devIds = Array.isArray(devPartners.organisations)
    ? devPartners.organisations.map(relId).filter(Boolean)
    : []
  const collabIds = Array.isArray(collaborations.organisations)
    ? collaborations.organisations.map(relId).filter(Boolean)
    : []

  return {
    partnersEyebrow: str(partners.eyebrow),
    partnersHeading: str(partners.heading),
    partnersLead: str(partners.lead),
    quotesHeading: str(quotes.heading),
    quotesIntro: str(quotes.intro),
    devHeading: str(devPartners.heading),
    collabHeading: str(collaborations.heading),
    collabIntro: str(collaborations.intro),
    devIds,
    collabIds,
    aboutStatId: '',
  }
}

/**
 * Custom root view `/admin/about-partners` (server, spec 19 AD-6, Task B9).
 */
export async function AboutPartnersView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { permissions, req, visibleEntities, locale } = initPageResult
  if (!req.user) {
    redirect('/admin/login')
  }

  const { effectiveUser } = await getViewAsContext(
    req.payload,
    req.user as unknown as AccessUser,
    req.headers,
  )

  const canView = can(effectiveUser, 'pages.edit')
  const canPublish = can(effectiveUser, 'pages.publish')

  const [aboutDraftRes, aboutLiveRes, orgsRes, testimonialsRes, aboutSlotRes, statsRes] = canView
    ? await Promise.all([
        req.payload
          .find({
            collection: 'site-pages',
            where: { key: { equals: 'about' } },
            draft: true,
            limit: 1,
            depth: 0,
            overrideAccess: true,
            req,
          })
          .catch(() => null),
        req.payload
          .find({
            collection: 'site-pages',
            where: { key: { equals: 'about' } },
            draft: false,
            limit: 1,
            depth: 0,
            overrideAccess: true,
            req,
          })
          .catch(() => null),
        req.payload
          .find({
            collection: 'organisations',
            draft: true,
            sort: 'partnerOrder',
            pagination: false,
            depth: 1,
            overrideAccess: true,
            req,
          })
          .catch(() => null),
        req.payload
          .find({
            collection: 'testimonials',
            draft: true,
            pagination: false,
            depth: 1,
            overrideAccess: true,
            req,
          })
          .catch(() => null),
        req.payload
          .find({
            collection: 'placement-slots',
            where: { key: { equals: 'about' } },
            draft: true,
            limit: 1,
            depth: 0,
            overrideAccess: true,
            req,
          })
          .catch(() => null),
        req.payload
          .find({
            collection: 'statistics',
            where: {
              and: [{ _status: { equals: 'published' } }, { archived: { not_equals: true } }],
            },
            sort: 'label',
            pagination: false,
            depth: 0,
            overrideAccess: true,
            req,
          })
          .catch(() => null),
      ])
    : [null, null, null, null, null, null]

  const draftPage = (aboutDraftRes?.docs[0] ?? null) as unknown as Record<string, unknown> | null
  const livePage = (aboutLiveRes?.docs[0] ?? null) as unknown as Record<string, unknown> | null
  const aboutSlot = (aboutSlotRes?.docs[0] ?? null) as unknown as Record<string, unknown> | null

  const draftSlotStats = Array.isArray(aboutSlot?.statistics)
    ? aboutSlot.statistics.map(relId).filter(Boolean)
    : []

  const initialDraft = extractPartnerState(draftPage)
  initialDraft.aboutStatId = draftSlotStats[0] ?? ''

  const initialLive = extractPartnerState(livePage)
  initialLive.aboutStatId = draftSlotStats[0] ?? ''

  const organisations: OrganisationItem[] = (orgsRes?.docs ?? []).map((o) => {
    const row = o as unknown as Record<string, unknown>
    const logo = relObj(row.logo)
    return {
      id: String(row.id),
      name: str(row.name),
      kind: row.kind === 'agency' ? 'agency' : row.kind === 'sector-body' ? 'sector-body' : 'university',
      logoId: logo?.id != null ? String(logo.id) : relId(row.logo) || null,
      logoUrl: str(logo?.url),
      logoRightsConfirmed: Boolean(row.logoRightsConfirmed),
      website: str(row.website),
      description: str(row.description),
      partnerOrder: num(row.partnerOrder, 0),
    }
  })

  const testimonials = (testimonialsRes?.docs ?? []) as unknown as Array<Record<string, unknown>>
  const checkTestimonials = testimonials
    .filter((t) => !t.archived && t.reviewState === 'check')
    .map((t) => str(relObj(t.organisation)?.name) || 'Testimonial')
  const approvedCount = testimonials.filter(
    (t) => !t.archived && t.reviewState === 'approved' && t._status === 'published',
  ).length

  const statOptions: StatisticOption[] = (statsRes?.docs ?? []).map((s) => {
    const row = s as unknown as Record<string, unknown>
    const formattedValue =
      typeof row.value === 'number'
        ? formatStat({
            value: row.value,
            format: (typeof row.format === 'string' ? row.format : 'integer') as StatFormat,
          })
        : str(row.display || row.title)
    return {
      id: String(row.id),
      value: formattedValue,
      label: str(row.label),
      note: str(row.note),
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
        nav={[{ label: 'About › Our partners', url: '/admin/about-partners' }]}
      />
      <Gutter>
        {!canView ? (
          <div className="c-adm-partners">
            <AdminPageHeader
              breadcrumbs={[{ label: 'Content', href: '/admin' }, { label: 'About › Our partners' }]}
              title="About › Our partners"
              helpGuide="partners"
            />
            <EmptyState
              title="Pages access required"
              text="Editing About › Our partners requires Pages edit access in Users & access."
            />
          </div>
        ) : (
          <AboutPartnersClient
            aboutPageId={draftPage?.id != null ? String(draftPage.id) : ''}
            aboutSlotId={aboutSlot?.id != null ? String(aboutSlot.id) : ''}
            hasLivePage={Boolean(livePage && livePage._status === 'published')}
            initialDraft={initialDraft}
            initialLive={initialLive}
            initialOrganisations={organisations}
            statOptions={statOptions}
            approvedTestimonialsCount={approvedCount}
            checkTestimonials={checkTestimonials}
            canEdit={canView}
            canPublish={canPublish}
          />
        )}
      </Gutter>
    </DefaultTemplate>
  )
}
