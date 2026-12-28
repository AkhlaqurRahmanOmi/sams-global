import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter, SetStepNav } from '@payloadcms/ui'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'
import { getViewAsContext } from '@/lib/admin/viewAsServer'
import { todayIn } from '@/lib/events/dates'

import { AdminPageHeader } from '../organisms/AdminPageHeader'
import {
  HomepageFeatureClient,
  type PickerOption,
  type UpcomingEventOption,
} from './HomepageFeatureClient'

function relId(v: unknown): string {
  if (!v) return ''
  if (typeof v === 'object' && 'id' in v) return String((v as { id: unknown }).id)
  return String(v)
}

/**
 * Custom root view `/admin/homepage-feature` (server, spec 19 AD-13, P-9, Task A10).
 * Checks authentication & `homepage.edit` permission itself because custom root views bypass
 * Payload's collection/global route redirect.
 */
export async function HomepageFeatureView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { permissions, req, visibleEntities, locale } = initPageResult
  if (!req.user) {
    redirect('/admin/login')
  }

  const { effectiveUser, viewingAsRole } = await getViewAsContext(
    req.payload,
    req.user as unknown as AccessUser,
    req.headers,
  )

  const canView = can(effectiveUser, 'homepage.edit')
  const canPublishHomepage = can(effectiveUser, 'homepage.publish')
  const canEditEvents = can(effectiveUser, 'events.edit')
  const canPublishEvents = can(effectiveUser, 'events.publish')

  const [draftDoc, liveDoc, eventsRes, brochuresRes] = canView
    ? await Promise.all([
        req.payload
          .findGlobal({
            slug: 'homepage-feature' as never,
            draft: true,
            depth: 0,
            overrideAccess: true,
            req,
          })
          .catch(() => null),
        req.payload
          .findGlobal({
            slug: 'homepage-feature' as never,
            draft: false,
            depth: 0,
            overrideAccess: true,
            req,
          })
          .catch(() => null),
        req.payload
          .find({
            collection: 'events',
            where: { archived: { not_equals: true } },
            sort: 'startDate',
            pagination: false,
            depth: 0,
            overrideAccess: true,
            req,
          })
          .catch(() => null),
        req.payload
          .find({
            collection: 'brochures',
            where: { _status: { equals: 'published' } },
            sort: 'sortOrder',
            pagination: false,
            depth: 0,
            overrideAccess: true,
            req,
          })
          .catch(() => null),
      ])
    : [null, null, null, null]

  const today = todayIn()
  const upcomingEvents: UpcomingEventOption[] = []
  const eventsAndArticles: PickerOption[] = []

  for (const d of eventsRes?.docs ?? []) {
    const row = d as unknown as Record<string, unknown>
    const id = String(row.id)
    const title = typeof row.title === 'string' ? row.title : id
    const type = row.type === 'article' ? 'article' : 'event'
    const startDate = typeof row.startDate === 'string' ? row.startDate : ''
    const endDate = typeof row.endDate === 'string' && row.endDate ? row.endDate : startDate
    const isPublished = row._status === 'published'
    if (isPublished) {
      eventsAndArticles.push({ id, label: title, type })
    }
    if (type === 'event' && endDate >= today) {
      upcomingEvents.push({
        id,
        title,
        dateLabel: typeof row.dateLabel === 'string' && row.dateLabel ? row.dateLabel : startDate,
        featured: Boolean(row.featured),
        isPublished,
      })
    }
  }

  const brochures: PickerOption[] = (brochuresRes?.docs ?? []).map((b) => {
    const row = b as unknown as Record<string, unknown>
    return {
      id: String(row.id),
      label: typeof row.title === 'string' ? row.title : String(row.slug ?? row.id),
    }
  })

  const draft = (draftDoc ?? {}) as unknown as Record<string, unknown>
  const live = (liveDoc ?? null) as unknown as Record<string, unknown> | null
  const initialKind =
    draft.fallbackKind === 'event' ||
    draft.fallbackKind === 'article' ||
    draft.fallbackKind === 'brochure'
      ? draft.fallbackKind
      : 'brochure'
  const liveKind =
    live?.fallbackKind === 'event' ||
    live?.fallbackKind === 'article' ||
    live?.fallbackKind === 'brochure'
      ? live.fallbackKind
      : 'brochure'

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
      viewType="homepage-feature"
      visibleEntities={visibleEntities}
    >
      <SetStepNav nav={[{ label: 'Homepage', url: '/admin' }, { label: 'Homepage feature' }]} />
      <Gutter className="c-adm-hf">
        <AdminPageHeader
          breadcrumbs={[{ label: 'Homepage', href: '/admin' }, { label: 'Homepage feature' }]}
          title="Homepage feature"
          helpGuide="homepage-feature"
          intro="Controls the “What’s coming up” card on the homepage: the next upcoming featured event shows automatically, or your fallback item when none is scheduled."
        />

        {canView ? (
          <HomepageFeatureClient
            initialStatus={draft._status === 'published' ? 'published' : 'draft'}
            updatedAt={typeof draft.updatedAt === 'string' ? draft.updatedAt : null}
            initialFallbackKind={initialKind}
            initialFallbackEventId={relId(draft.fallbackEvent)}
            initialFallbackBrochureId={relId(draft.fallbackBrochure)}
            publishedSnapshot={
              live
                ? {
                    fallbackKind: liveKind,
                    fallbackEventId: relId(live.fallbackEvent),
                    fallbackBrochureId: relId(live.fallbackBrochure),
                  }
                : null
            }
            upcomingEvents={upcomingEvents}
            eventsAndArticles={eventsAndArticles}
            brochures={brochures}
            canPublishHomepage={canPublishHomepage}
            canEditEvents={canEditEvents}
            canPublishEvents={canPublishEvents}
            readOnlyViewAs={Boolean(viewingAsRole)}
          />
        ) : (
          <p className="c-adm-hf__error" role="alert">
            You do not have permission to edit Homepage feature.
          </p>
        )}
      </Gutter>
    </DefaultTemplate>
  )
}
