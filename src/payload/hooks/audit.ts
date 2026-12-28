/**
 * Audit log writers (spec 12-access, FR-AC-7). Rows are written with `overrideAccess` inside the same
 * request (and transaction), so a failed audit write fails the action. Draft saves are not logged.
 * System writes without a signed-in user (migrations, seeds) are not logged.
 */
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload'

import { liveStatusBefore } from '../access/guards'

export const AUDIT_ACTIONS = [
  'publish',
  'unpublish',
  'delete',
  'archive',
  'restore',
  'export',
  'user.create',
  'user.update',
  'user.delete',
  'role.create',
  'role.update',
  'role.delete',
  'email.send',
  'settings.update',
  'page.replace',
] as const

export type AuditAction = (typeof AUDIT_ACTIONS)[number]

export type AuditEntry = {
  action: AuditAction
  entityType: string
  entityId?: string | number | null
  entityLabel?: string | null
  detail?: string | null
}

export async function writeAudit(req: PayloadRequest, entry: AuditEntry): Promise<void> {
  const user = req.user as { id?: string; email?: string; collection?: string } | null | undefined
  await req.payload.create({
    collection: 'audit-log',
    data: {
      user: user?.collection === 'users' ? (user.id ?? null) : null,
      userEmail: user?.email ?? 'system',
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId != null ? String(entry.entityId) : null,
      entityLabel: entry.entityLabel?.slice(0, 200) ?? null,
      detail: entry.detail?.slice(0, 500) ?? null,
    },
    overrideAccess: true,
    req,
  })
}

const LABEL_FIELDS = ['title', 'name', 'slug', 'key', 'email', 'filename', 'quote'] as const

export function entityLabel(doc: Record<string, unknown> | null | undefined): string | null {
  if (!doc) return null
  for (const f of LABEL_FIELDS) {
    const v = doc[f]
    if (typeof v === 'string' && v.trim()) return v
  }
  return null
}

function slugDetail(doc: Record<string, unknown>): string | null {
  return typeof doc.slug === 'string' && doc.slug ? `slug ${doc.slug}` : null
}

/** publish / unpublish (from `_status`) and archive / restore (from `archived`). */
export const auditContentAfterChange: CollectionAfterChangeHook = async ({
  collection,
  doc,
  previousDoc,
  operation,
  req,
}) => {
  if (!req.user || req.context?.skipAudit) return doc
  // `previousDoc` may be a draft over a live document; prefer the live status captured before the change.
  const prevStatus =
    operation === 'update'
      ? (liveStatusBefore(req, collection.slug, doc.id) ?? previousDoc?._status)
      : undefined
  const base = {
    entityType: collection.slug,
    entityId: doc.id,
    entityLabel: entityLabel(doc),
    detail:
      typeof req.context?.auditDetail === 'string' ? req.context.auditDetail : slugDetail(doc),
  }

  if (isDraftSave(req)) return doc

  if (
    operation === 'update' &&
    'archived' in doc &&
    Boolean(doc.archived) !== Boolean(previousDoc?.archived)
  ) {
    await writeAudit(req, { ...base, action: doc.archived ? 'archive' : 'restore' })
  } else if (doc._status === 'published' && prevStatus !== 'published') {
    await writeAudit(req, { ...base, action: 'publish' })
  } else if (doc._status === 'published' && prevStatus === 'published') {
    // Replacement publish: a live document published again with changes (FR-AC-7).
    await writeAudit(req, { ...base, action: 'publish', detail: base.detail ?? 'republished' })
  } else if (prevStatus === 'published' && doc._status === 'draft') {
    await writeAudit(req, { ...base, action: 'unpublish' })
  }
  return doc
}

export const auditContentAfterDelete: CollectionAfterDeleteHook = async ({
  collection,
  doc,
  req,
}) => {
  if (!req.user || req.context?.skipAudit) return doc
  await writeAudit(req, {
    action: 'delete',
    entityType: collection.slug,
    entityId: doc.id,
    entityLabel: entityLabel(doc),
    detail: slugDetail(doc),
  })
  return doc
}

function isDraftSave(req: PayloadRequest): boolean {
  const draft = (req.query as Record<string, unknown> | undefined)?.draft
  return draft === true || draft === 'true'
}

/** Records global publishes (e.g. `global:homepage-feature`) in the audit log. */
export function auditGlobalAfterChange(label: string): GlobalAfterChangeHook {
  return async ({ doc, global, previousDoc, req }) => {
    if (!req.user || req.context?.skipAudit || isDraftSave(req)) return doc
    const nextStatus = (doc as { _status?: string } | undefined)?._status
    const prevStatus = (previousDoc as { _status?: string } | undefined)?._status
    if (nextStatus === 'published') {
      await writeAudit(req, {
        action: 'publish',
        entityType: `global:${global.slug}`,
        entityId: global.slug,
        entityLabel: label,
        detail: prevStatus === 'published' ? 'republished' : null,
      })
    }
    return doc
  }
}
