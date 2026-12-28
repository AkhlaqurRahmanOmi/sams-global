/**
 * Staff CSV exports (spec 12-access; FR-EV-9, FR-FM-4, FR-AC-3). Each export is behind its own permission,
 * checked server-side on every request, and writes one audit row. `ipHash` is never exported.
 */
import {
  APIError,
  type CollectionSlug,
  type Endpoint,
  type PayloadRequest,
  type Where,
} from 'payload'

import { requirePermission } from '@/lib/access/require'
import { type CsvColumn, csvFilename, toCsv } from '@/lib/csv'

import { writeAudit } from '../hooks/audit'

type Row = Record<string, unknown>

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function rel(value: unknown, field: string): unknown {
  return value && typeof value === 'object' ? (value as Row)[field] : undefined
}

function dateRange(req: PayloadRequest): { where: Where[]; detail: string[] } {
  const where: Where[] = []
  const detail: string[] = []
  const from = req.searchParams.get('from')
  const to = req.searchParams.get('to')
  if (from && ISO_DATE.test(from)) {
    where.push({ createdAt: { greater_than_equal: `${from}T00:00:00.000Z` } })
    detail.push(`from ${from}`)
  }
  if (to && ISO_DATE.test(to)) {
    where.push({ createdAt: { less_than_equal: `${to}T23:59:59.999Z` } })
    detail.push(`to ${to}`)
  }
  return { where, detail }
}

type ExportOptions = {
  collection: CollectionSlug
  permission: string
  columns: CsvColumn<Row>[]
  /** Extra filters read from the query string; returns where clauses and audit detail. */
  filters?: (req: PayloadRequest) => Promise<{ where: Where[]; detail: string[] }>
}

export function csvExportEndpoint({
  collection,
  permission,
  columns,
  filters,
}: ExportOptions): Endpoint {
  return {
    path: '/export',
    method: 'get',
    handler: async (req) => {
      await requirePermission(permission, req)
      const range = dateRange(req)
      const extra = filters ? await filters(req) : { where: [], detail: [] }
      const and = [...extra.where, ...range.where]

      const { docs } = await req.payload.find({
        collection,
        where: and.length ? { and } : undefined,
        sort: '-createdAt',
        pagination: false,
        depth: 1,
        overrideAccess: true,
        req,
      })

      await writeAudit(req, {
        action: 'export',
        entityType: collection,
        detail: [collection, ...extra.detail, ...range.detail, `${docs.length} rows`].join(', '),
      })

      return new Response(toCsv(docs as unknown as Row[], columns), {
        status: 200,
        headers: {
          'Cache-Control': 'no-store',
          'Content-Disposition': `attachment; filename="${csvFilename(collection)}"`,
          'Content-Type': 'text/csv; charset=utf-8',
        },
      })
    },
  }
}

export const submissionsExport = csvExportEndpoint({
  collection: 'submissions',
  permission: 'submissions.export',
  columns: [
    { header: 'Received', value: (r) => r.createdAt },
    { header: 'Type', value: (r) => r.type },
    { header: 'Name', value: (r) => r.name },
    { header: 'Email', value: (r) => r.email },
    { header: 'Organisation', value: (r) => r.organisation },
    { header: 'Organisation type', value: (r) => r.orgType },
    { header: 'Role', value: (r) => r.role },
    {
      header: 'Products',
      value: (r) => (Array.isArray(r.products) ? r.products.map((p) => rel(p, 'name') ?? p) : ''),
    },
    { header: 'Message', value: (r) => r.message },
    { header: 'Page', value: (r) => r.page },
  ],
})

export const registrationsExport = csvExportEndpoint({
  collection: 'registrations',
  permission: 'registrations.export',
  columns: [
    { header: 'Registered', value: (r) => r.createdAt },
    { header: 'Event', value: (r) => rel(r.event, 'title') },
    { header: 'Event date', value: (r) => rel(r.event, 'startDate') },
    { header: 'Name', value: (r) => r.name },
    { header: 'Email', value: (r) => r.email },
    { header: 'Organisation', value: (r) => r.organisation },
    { header: 'Source', value: (r) => r.source },
  ],
  filters: async (req) => {
    const event = req.searchParams.get('event')
    if (!event) return { where: [], detail: [] }
    if (!UUID.test(event)) throw new APIError('Unknown event.', 400)
    const doc = await req.payload
      .findByID({
        collection: 'events',
        id: event,
        depth: 0,
        draft: true,
        overrideAccess: true,
        req,
      })
      .catch(() => null)
    return {
      where: [{ event: { equals: event } }],
      detail: [`event ${doc?.title ?? event}`],
    }
  },
})

export const brochureRequestsExport = csvExportEndpoint({
  collection: 'brochure-requests',
  permission: 'brochureRequests.export',
  columns: [
    { header: 'Requested', value: (r) => r.createdAt },
    { header: 'Brochure', value: (r) => rel(r.brochure, 'title') },
    { header: 'Slug', value: (r) => r.slug },
    { header: 'Version', value: (r) => r.version },
    { header: 'Name', value: (r) => r.name },
    { header: 'Email', value: (r) => r.email },
    { header: 'Organisation', value: (r) => r.organisation },
  ],
  filters: async (req) => {
    const brochure = req.searchParams.get('brochure')
    if (!brochure) return { where: [], detail: [] }
    if (!UUID.test(brochure)) throw new APIError('Unknown brochure.', 400)
    const doc = await req.payload
      .findByID({
        collection: 'brochures',
        id: brochure,
        depth: 0,
        draft: true,
        overrideAccess: true,
        req,
      })
      .catch(() => null)
    return {
      where: [{ brochure: { equals: brochure } }],
      detail: [`brochure ${doc?.title ?? brochure}`],
    }
  },
})

export const crmTrialsExport = csvExportEndpoint({
  collection: 'crm-trials',
  permission: 'crmTrials.export',
  columns: [
    { header: 'Received', value: (r) => r.createdAt },
    { header: 'Status', value: (r) => r.status },
    { header: 'Agency', value: (r) => r.agency },
    { header: 'City', value: (r) => r.city },
    { header: 'Country', value: (r) => r.countryName },
    { header: 'Staff', value: (r) => r.staffSize },
    { header: 'Website', value: (r) => r.website },
    { header: 'First name', value: (r) => r.firstName },
    { header: 'Last name', value: (r) => r.lastName },
    { header: 'Job title', value: (r) => r.jobTitle },
    { header: 'Email', value: (r) => r.email },
    { header: 'Phone', value: (r) => r.phone },
    { header: 'Terms accepted', value: (r) => r.termsAcceptedAt },
    { header: 'Source', value: (r) => r.source },
  ],
})
