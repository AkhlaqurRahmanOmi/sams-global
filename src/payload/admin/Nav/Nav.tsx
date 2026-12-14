import { NavHamburger, NavWrapper } from '@payloadcms/next/client'
import { Link, Logout } from '@payloadcms/ui'
import type { Payload, SanitizedPermissions, TypedUser, VisibleEntities } from 'payload'

import { buildNav, entityKey, type NavEntity } from '@/lib/admin/nav'

import { NavGroup } from '../NavGroup/NavGroup'

import './Nav.css'

type Props = {
  payload: Payload
  permissions?: SanitizedPermissions
  user?: TypedUser | null
  visibleEntities?: VisibleEntities
  collectionSlug?: string
  globalSlug?: string
  viewType?: string
  params?: { segments?: string[] }
}

function text(v: unknown, fallback: string): string {
  return typeof v === 'string' && v ? v : fallback
}

function roleName(user: Props['user']): string | null {
  const role = (user as { role?: unknown } | null | undefined)?.role
  return role && typeof role === 'object' && 'name' in role ? text((role as { name?: unknown }).name, '') : null
}

/**
 * Admin sidebar (server, spec 16 R3). Groups from src/lib/admin/nav.ts, filtered to what the user can
 * read; Payload's own NavWrapper/NavHamburger keep the mobile menu working with no client code of ours.
 */
export function Nav({
  payload,
  permissions,
  user,
  visibleEntities,
  collectionSlug,
  globalSlug,
  viewType,
  params,
}: Props) {
  const adminRoute = payload.config.routes.admin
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
    const visible =
      e.kind === 'collection'
        ? (visibleEntities?.collections as readonly string[] | undefined)?.includes(e.slug)
        : (visibleEntities?.globals as readonly string[] | undefined)?.includes(e.slug)
    const perm =
      e.kind === 'collection' ? permissions?.collections?.[e.slug] : permissions?.globals?.[e.slug]
    if (visible && perm?.read) readable.add(entityKey(e))
  }
  const currentKey = collectionSlug
    ? `collection:${collectionSlug}`
    : globalSlug
      ? `global:${globalSlug}`
      : null
  const groups = buildNav({ entities, readable, currentKey, adminRoute })
  const segment = params?.segments?.[0]
  const onOverview = viewType === 'dashboard'
  const onHelp = segment === 'help'
  const name = text((user as { name?: unknown } | null | undefined)?.name, user?.email ?? '')
  const role = roleName(user)

  return (
    <NavWrapper baseClass="nav">
      <nav className="nav__wrap c-admin-nav" aria-label="Admin">
        <ul className="c-admin-nav__top" role="list">
          <li>
            <Link
              className="c-admin-nav__link"
              href={adminRoute}
              aria-current={onOverview ? 'page' : undefined}
            >
              Overview
            </Link>
          </li>
          <li>
            <Link
              className="c-admin-nav__link"
              href={`${adminRoute}/help`}
              aria-current={onHelp ? 'page' : undefined}
            >
              Help
            </Link>
          </li>
        </ul>
        {groups.map((g) => (
          <NavGroup key={g.label} label={g.label}>
            {g.items.map((item) => (
              <li key={entityKey(item)}>
                <Link
                  className="c-admin-nav__link"
                  href={item.href}
                  aria-current={item.current ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </NavGroup>
        ))}
        <div className="c-admin-nav__foot">
          {name ? (
            <p className="c-admin-nav__who">
              <span className="c-admin-nav__who-label">Signed in as</span>
              <span className="c-admin-nav__who-name">{name}</span>
              {role ? <span className="c-admin-nav__who-role">{role}</span> : null}
            </p>
          ) : null}
          <a className="c-admin-nav__site" href="/" target="_blank" rel="noopener">
            View website <span aria-hidden="true">↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <div className="nav__controls c-admin-nav__logout">
            <Logout />
          </div>
        </div>
      </nav>
      <div className="nav__header">
        <div className="nav__header-content">
          <NavHamburger baseClass="nav" />
        </div>
      </div>
    </NavWrapper>
  )
}
