/**
 * Permission registry (spec 12-access). The one list that drives the guards, the admin matrix and the tests.
 * Keys are stored as text rows on roles and users, so adding a key here needs no migration.
 * Pure module: no Payload imports, safe in client admin components.
 */

export const AREAS = [
  {
    key: 'homepage',
    label: 'Homepage',
    help: 'Hero, featured event, product previews, statistics, logos',
  },
  {
    key: 'pages',
    label: 'Pages',
    help: 'Audience and product pages, About, team, Our partners',
  },
  { key: 'brochures', label: 'Brochures', help: 'Brochure entries, PDFs and covers' },
  { key: 'events', label: 'Events & Insights', help: 'Events, write-ups and articles' },
] as const

export type Area = (typeof AREAS)[number]['key']
export type AreaLevel = 'edit' | 'publish'

export type PermissionGroup = 'area' | 'data' | 'admin'

export type PermissionDef = {
  key: string
  label: string
  group: PermissionGroup
  help?: string
}

const DATA_PERMISSIONS: PermissionDef[] = [
  { key: 'submissions.view', label: 'View form submissions', group: 'data' },
  { key: 'submissions.export', label: 'Export form submissions', group: 'data' },
  { key: 'submissions.delete', label: 'Delete form submissions', group: 'data' },
  { key: 'registrations.view', label: 'View event registrations', group: 'data' },
  { key: 'registrations.export', label: 'Export event registrations', group: 'data' },
  { key: 'registrations.delete', label: 'Delete event registrations', group: 'data' },
  {
    key: 'registrations.email',
    label: 'Email event registrants',
    group: 'data',
    help: 'Takes effect when email sending is added.',
  },
  { key: 'brochureRequests.view', label: 'View brochure requests', group: 'data' },
  { key: 'brochureRequests.export', label: 'Export brochure requests', group: 'data' },
  { key: 'brochureRequests.delete', label: 'Delete brochure requests', group: 'data' },
  {
    key: 'crmTrials.view',
    label: 'View SAMS CRM trial requests',
    group: 'data',
    help: 'Also lets them change a request’s status.',
  },
  { key: 'crmTrials.export', label: 'Export SAMS CRM trial requests', group: 'data' },
  { key: 'crmTrials.delete', label: 'Delete SAMS CRM trial requests', group: 'data' },
  { key: 'calculatorEnquiries.view', label: 'View calculator enquiries', group: 'data' },
  { key: 'calculatorEnquiries.export', label: 'Export calculator enquiries', group: 'data' },
]

const ADMIN_PERMISSIONS: PermissionDef[] = [
  { key: 'users.manage', label: 'Manage users and roles', group: 'admin' },
  { key: 'settings.manage', label: 'Change site settings and navigation', group: 'admin' },
  { key: 'audit.view', label: 'View the audit log', group: 'admin' },
  {
    key: 'testimonials.archive',
    label: 'Archive and restore testimonials',
    group: 'admin',
    help: 'Also needs Pages: Publish.',
  },
  { key: 'media.delete', label: 'Delete media files', group: 'admin' },
]

export function areaKey(area: Area, level: AreaLevel): string {
  return `${area}.${level}`
}

const AREA_PERMISSIONS: PermissionDef[] = AREAS.flatMap((area) => [
  {
    key: areaKey(area.key, 'edit'),
    label: `${area.label}: Edit and preview`,
    group: 'area' as const,
    help: area.help,
  },
  {
    key: areaKey(area.key, 'publish'),
    label: `${area.label}: Publish`,
    group: 'area' as const,
    help: 'Publish includes Edit and preview.',
  },
])

export const PERMISSIONS: readonly PermissionDef[] = [
  ...AREA_PERMISSIONS,
  ...DATA_PERMISSIONS,
  ...ADMIN_PERMISSIONS,
]

const KEYS = new Set(PERMISSIONS.map((p) => p.key))

export function isPermissionKey(value: unknown): value is string {
  return typeof value === 'string' && KEYS.has(value)
}

/** Payload field validator for a `text` `hasMany` list of permission keys. */
export function validatePermissionKeys(value: unknown): true | string {
  if (value === null || value === undefined) return true
  if (!Array.isArray(value)) return 'Permissions must be a list.'
  const unknown = value.filter((v) => !isPermissionKey(v))
  return unknown.length ? `Unknown permission: ${unknown.join(', ')}` : true
}
