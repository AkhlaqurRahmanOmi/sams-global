import { APIError, type Endpoint, type PayloadRequest } from 'payload'

import { fromCreatedPageContent } from '@/lib/pages/serialize'
import { buildStarterPage } from '@/lib/pages/starters'
import type { PageStarterKey } from '@/lib/pages/types'

import { loadAccessUser } from '../access/guards'
import { writeAudit } from '../hooks/audit'

const STARTERS = new Set<PageStarterKey>(['blank', 'event', 'launch', 'programme'])

async function requireAdmin(req: PayloadRequest): Promise<void> {
  const user = await loadAccessUser(req)
  const isAdmin = Boolean(
    user &&
      user.accountStatus === 'active' &&
      user.role &&
      typeof user.role === 'object' &&
      user.role.fullAccess,
  )
  if (!isAdmin) {
    throw new APIError('Only an administrator can perform this page lifecycle action.', 403)
  }
}

async function readJsonBody(req: PayloadRequest): Promise<Record<string, unknown>> {
  try {
    const parsed = await req.json?.()
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

async function assertCreatedPage(req: PayloadRequest, id: string): Promise<Record<string, unknown>> {
  if (!id || id.startsWith('builtin:')) {
    throw new APIError('Built-in pages cannot be removed, archived, or replaced.', 400)
  }
  const doc = (await req.payload
    .findByID({
      collection: 'pages',
      id,
      depth: 0,
      draft: true,
      overrideAccess: true,
      req,
    })
    .catch(() => null)) as Record<string, unknown> | null

  if (!doc) {
    throw new APIError('Built-in or unknown pages cannot be removed, archived, or replaced.', 404)
  }
  return doc
}

export async function removeDraftPageHandler(req: PayloadRequest): Promise<Response> {
  await requireAdmin(req)
  const id = String(req.routeParams?.id ?? '')
  const doc = await assertCreatedPage(req, id)

  if (doc.everPublished || doc._status === 'published') {
    throw new APIError(
      'This page has been published before and cannot be removed. Archive it instead.',
      409,
    )
  }

  await req.payload.delete({
    collection: 'pages',
    id,
    overrideAccess: true,
    req,
  })

  return Response.json({ ok: true, deletedId: id })
}

export async function archivePageHandler(req: PayloadRequest): Promise<Response> {
  await requireAdmin(req)
  const id = String(req.routeParams?.id ?? '')
  const doc = await assertCreatedPage(req, id)

  if (doc.replacementOf) {
    throw new APIError('A replacement draft cannot be archived.', 400)
  }

  req.context = { ...(req.context ?? {}), skipAudit: true }
  const updated = await req.payload.update({
    collection: 'pages',
    id,
    overrideAccess: true,
    req,
    data: {
      archived: true,
      archivedAt: new Date().toISOString(),
    },
  })

  await writeAudit(req, {
    action: 'archive',
    entityType: 'pages',
    entityId: id,
    entityLabel: String(doc.title ?? id),
    detail: `slug ${String(doc.slug ?? '')}`,
  })

  return Response.json({ ok: true, doc: updated })
}

export async function restorePageHandler(req: PayloadRequest): Promise<Response> {
  await requireAdmin(req)
  const id = String(req.routeParams?.id ?? '')
  const doc = await assertCreatedPage(req, id)

  if (doc.replacementOf) {
    throw new APIError('A replacement draft cannot be restored.', 400)
  }

  req.context = { ...(req.context ?? {}), skipAudit: true }
  const updated = await req.payload.update({
    collection: 'pages',
    id,
    overrideAccess: true,
    req,
    data: {
      archived: false,
      archivedAt: null,
    },
  })

  await writeAudit(req, {
    action: 'restore',
    entityType: 'pages',
    entityId: id,
    entityLabel: String(doc.title ?? id),
    detail: `slug ${String(doc.slug ?? '')}`,
  })

  return Response.json({ ok: true, doc: updated })
}

export async function createReplacementHandler(req: PayloadRequest): Promise<Response> {
  await requireAdmin(req)
  const id = String(req.routeParams?.id ?? '')
  const orig = await assertCreatedPage(req, id)

  if (orig.replacementOf) {
    throw new APIError('Cannot create a replacement of a replacement draft.', 400)
  }

  const existingRes = await req.payload.find({
    collection: 'pages',
    depth: 0,
    limit: 1,
    draft: true,
    overrideAccess: true,
    req,
    where: { replacementOf: { equals: id } },
  })
  const existing = existingRes.docs?.[0] as { id?: string } | undefined
  if (existing?.id) {
    return Response.json({ ok: true, id: existing.id, existing: true })
  }

  const body = await readJsonBody(req)
  const starterRaw = typeof body.starter === 'string' ? body.starter : 'blank'
  const starter: PageStarterKey = STARTERS.has(starterRaw as PageStarterKey)
    ? (starterRaw as PageStarterKey)
    : 'blank'

  const title = String(orig.title ?? 'Replacement page')
  const built = buildStarterPage(starter, title, `__replace-${id}-${Date.now()}`)
  const payloadData = fromCreatedPageContent(built)

  const created = await req.payload.create({
    collection: 'pages',
    draft: true,
    overrideAccess: true,
    req,
    data: {
      ...payloadData,
      archived: false,
      everPublished: false,
      replacementOf: id,
      _status: 'draft',
    } as never,
  })

  await writeAudit(req, {
    action: 'page.replace',
    entityType: 'pages',
    entityId: id,
    entityLabel: title,
    detail: `created replacement draft ${String(created.id)}`,
  })

  return Response.json({ ok: true, id: created.id, existing: false }, { status: 201 })
}

function stripNestedIds<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripNestedIds(item)) as T
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (key === 'id') continue
      out[key] = stripNestedIds(val)
    }
    return out as T
  }
  return value
}

export async function publishReplacementHandler(req: PayloadRequest): Promise<Response> {
  await requireAdmin(req)
  const replacementId = String(req.routeParams?.id ?? '')
  const replacement = await assertCreatedPage(req, replacementId)

  const targetRel = replacement.replacementOf
  const origId =
    targetRel && typeof targetRel === 'object' && 'id' in targetRel
      ? String((targetRel as { id: string | number }).id)
      : targetRel != null
        ? String(targetRel)
        : ''

  if (!origId) {
    throw new APIError('This document is not a replacement draft.', 400)
  }

  const orig = await assertCreatedPage(req, origId)

  req.context = {
    ...(req.context ?? {}),
    allowPublishReplacement: true,
    skipAudit: true,
  }

  const cleanHero = stripNestedIds(replacement.hero)
  const cleanSections = stripNestedIds(replacement.sections)

  const updated = await req.payload.update({
    collection: 'pages',
    id: origId,
    overrideAccess: true,
    req,
    data: {
      title: replacement.title,
      starter: replacement.starter,
      inNav: Boolean(replacement.inNav),
      navLabel: replacement.navLabel ?? null,
      hero: cleanHero,
      sections: cleanSections,
      ...(replacement.meta ? { meta: stripNestedIds(replacement.meta) } : {}),
      archived: false,
      archivedAt: null,
      everPublished: true,
      _status: 'published',
    } as never,
  })

  await req.payload.delete({
    collection: 'pages',
    id: replacementId,
    overrideAccess: true,
    req,
  })

  await writeAudit(req, {
    action: 'publish',
    entityType: 'pages',
    entityId: origId,
    entityLabel: String(replacement.title ?? orig.title ?? origId),
    detail: `published replacement onto /${String(orig.slug ?? '')}/`,
  })

  return Response.json({
    ok: true,
    id: updated.id,
    slug: orig.slug,
  })
}

export const pagesLifecycleEndpoints: Endpoint[] = [
  { path: '/:id/remove-draft', method: 'post', handler: removeDraftPageHandler },
  { path: '/:id/archive', method: 'post', handler: archivePageHandler },
  { path: '/:id/restore', method: 'post', handler: restorePageHandler },
  { path: '/:id/replace', method: 'post', handler: createReplacementHandler },
  { path: '/:id/publish-replacement', method: 'post', handler: publishReplacementHandler },
]
