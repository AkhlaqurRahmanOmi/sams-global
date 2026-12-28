import { NavHamburger, NavWrapper } from '@payloadcms/next/client'
import { Link, Logout } from '@payloadcms/ui'
import type { Payload, PayloadRequest, SanitizedPermissions, TypedUser, VisibleEntities } from 'payload'

import type { AccessUser } from '@/lib/access/can'
import { buildHeaderState } from '@/lib/admin/header'
import { buildNav, canReadNavKey, entityKey, type NavEntity } from '@/lib/admin/nav'
import { getViewAsContext } from '@/lib/admin/viewAsServer'

import { NavPagesToggle, type NavPageLink } from '../organisms/NavPagesToggle'
import { ViewAsMenu } from '../organisms/ViewAsMenu'

type Props = {
  payload: Payload
  permissions?: SanitizedPermissions
  user?: TypedUser | null
  visibleEntities?: VisibleEntities
  req?: PayloadRequest
  collectionSlug?: string
  globalSlug?: string
  viewType?: string
  params?: { segments?: string[] }
}

function text(v: unknown, fallback: string): string {
  return typeof v === 'string' && v ? v : fallback
}

function roleName(user: AccessUser | null | undefined): string | null {
  const role = user?.role
  return role && typeof role === 'object' && 'name' in role ? text(role.name, '') : null
}

async function loadNavPages(
  payload: Payload,
  effectiveUser: AccessUser,
  adminRoute: string,
  collectionSlug?: string,
  docId?: string | null,
): Promise<NavPageLink[]> {
  const pages: NavPageLink[] = []
  if (canReadNavKey(effectiveUser, 'collection:site-pages')) {
    const res = await payload
      .find({
        collection: 'site-pages',
        sort: 'name',
        pagination: false,
        depth: 0,
        overrideAccess: false,
        user: effectiveUser,
      })
      .catch(() => null)
    for (const d of res?.docs ?? []) {
      const row = d as unknown as Record<string, unknown>
      const id = String(row.id)
      pages.push({
        key: `site-page:${id}`,
        label: text(row.name, text(row.key, id)),
        href: `${adminRoute}/collections/site-pages/${id}`,
        current: collectionSlug === 'site-pages' && docId === id,
        isDraft: row._status === 'draft',
      })
    }
  }
  if (canReadNavKey(effectiveUser, 'collection:products')) {
    const res = await payload
      .find({
        collection: 'products',
        sort: 'navOrder',
        pagination: false,
        depth: 0,
        overrideAccess: false,
        user: effectiveUser,
      })
      .catch(() => null)
    for (const d of res?.docs ?? []) {
      const row = d as unknown as Record<string, unknown>
      const id = String(row.id)
      pages.push({
        key: `product:${id}`,
        label: text(row.name, text(row.slug, id)),
        href: `${adminRoute}/collections/products/${id}`,
        current: collectionSlug === 'products' && docId === id,
        isDraft: row._status === 'draft',
      })
    }
  }
  if (canReadNavKey(effectiveUser, 'collection:pages')) {
    const res = await payload
      .find({
        collection: 'pages',
        sort: 'title',
        pagination: false,
        depth: 0,
        draft: true,
        overrideAccess: false,
        user: effectiveUser,
      })
      .catch(() => null)
    for (const d of res?.docs ?? []) {
      const row = d as unknown as Record<string, unknown>
      if (row.archived || row.replacementOf) continue
      const id = String(row.id)
      pages.push({
        key: `page:${id}`,
        label: text(row.title, text(row.slug, id)),
        href: `${adminRoute}/collections/pages/${id}`,
        current: collectionSlug === 'pages' && docId === id,
        isDraft: row._status === 'draft',
      })
    }
  }
  return pages
}

/**
 * Admin sidebar (server, spec 19 AD-S2, AD-S3, Q-AD-1): matches AdminNav.dc.html and P-7,
 * computed from the active "View as" role when an admin previews another role.
 */
export async function Nav({
  payload,
  permissions,
  user,
  visibleEntities,
  req,
  collectionSlug,
  globalSlug,
  viewType,
  params,
}: Props) {
  const adminRoute = payload.config.routes.admin
  const accessUser = (user ?? null) as AccessUser | null
  const { realUser, effectiveUser, viewingAsRole, roles, isAdmin } = await getViewAsContext(
    payload,
    accessUser,
    req?.headers ?? null,
  )

  const entities: NavEntity[] = [
    ...payload.config.collections.map((c) => ({
      kind: 'collection' as const,
      slug: c.slug,
      label: text(c.labels?.plural, c.slug),
    })),
    ...payload.config.globals.map((g) => ({
      kind: 'global' as const,
      slug: g.slug,
      label: text(g.label, g.slug),
    })),
  ]

  const readable = new Set<string>()
  for (const e of entities) {
    const key = entityKey(e)
    if (viewingAsRole) {
      if (canReadNavKey(effectiveUser, key)) readable.add(key)
      continue
    }
    const visible =
      e.kind === 'collection'
        ? (visibleEntities?.collections as readonly string[] | undefined)?.includes(e.slug)
        : (visibleEntities?.globals as readonly string[] | undefined)?.includes(e.slug)
    const perm =
      e.kind === 'collection' ? permissions?.collections?.[e.slug] : permissions?.globals?.[e.slug]
    if (visible && perm?.read) readable.add(key)
  }
  if (effectiveUser?.accountStatus === 'active') readable.add('custom:help')

  const segment = params?.segments?.[0]
  const docId =
    collectionSlug && Array.isArray(params?.segments) && params.segments[2]
      ? String(params.segments[2])
      : null
  const currentKey = collectionSlug
    ? `collection:${collectionSlug}`
    : globalSlug
      ? `global:${globalSlug}`
      : segment === 'help'
        ? 'custom:help'
        : segment === 'homepage-feature'
          ? 'global:homepage-feature'
          : null

  const groups = buildNav({ entities, readable, currentKey, adminRoute })
  const onOverview = viewType === 'dashboard'
  const headerState = buildHeaderState({
    collectionSlug,
    globalSlug,
    segments: Array.isArray(params?.segments) ? params.segments : null,
  })
  const pageLinks = effectiveUser
    ? await loadNavPages(payload, effectiveUser, adminRoute, collectionSlug, docId)
    : []

  const realName = text(
    (realUser as { name?: unknown } | null | undefined)?.name,
    user?.email ?? '',
  )
  const realRole = roleName(realUser)

  return (
    <NavWrapper baseClass="nav">
      <div className="nav__header">
        <div className="nav__header-content">
          <NavHamburger baseClass="nav" />
        </div>
      </div>
      <nav className="nav__wrap c-adm-nav" aria-label="Admin">
        <ul className="c-adm-nav__list" role="list">
          <li>
            <Link
              className="c-adm-nav__link c-adm-nav__link--parent"
              href={adminRoute}
              aria-current={onOverview ? 'page' : undefined}
            >
              Overview
            </Link>
          </li>
        </ul>

        {groups.map((g) => (
          <div className="c-adm-nav__group" key={g.label}>
            <p className="c-adm-nav__head" role="presentation">
              {g.label}
            </p>
            <ul className="c-adm-nav__list" role="list">
              {g.items.map((item) => (
                <li key={item.key}>
                  {item.isPages ? (
                    <NavPagesToggle
                      href={item.href}
                      current={item.current}
                      defaultOpen={item.current}
                      pages={pageLinks}
                    />
                  ) : (
                    <Link
                      className={`c-adm-nav__link${item.sub ? ' c-adm-nav__link--sub' : ' c-adm-nav__link--parent'}`}
                      href={item.href}
                      aria-current={item.current ? 'page' : undefined}
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="c-adm-nav__foot">
          {realName ? (
            <ViewAsMenu
              userName={realName}
              realRoleName={realRole}
              isAdmin={isAdmin}
              roles={roles.map((r) => ({
                id: r.id,
                name: r.name,
                description: r.description ?? null,
                fullAccess: r.fullAccess,
              }))}
              activeViewAsRoleId={viewingAsRole?.id ?? null}
            />
          ) : null}

          <a
            className="c-adm-nav__mobile-view"
            href={headerState.viewLink.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {headerState.viewLink.label} <span aria-hidden="true">↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>

          <div className="c-adm-nav__account-row">
            <Link className="c-adm-nav__account-link" href={`${adminRoute}/account`}>
              Account &amp; theme
            </Link>
            <div className="nav__controls">
              <Logout />
            </div>
          </div>
        </div>
      </nav>
    </NavWrapper>
  )
}
