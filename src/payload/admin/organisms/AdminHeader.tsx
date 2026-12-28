import { Hamburger, Link, NavToggler } from '@payloadcms/ui'
import type { Payload, PayloadRequest, TypedUser } from 'payload'

import type { AccessUser } from '@/lib/access/can'
import { buildHeaderState, DEMO_BANNER_TEXT } from '@/lib/admin/header'
import { getViewAsContext } from '@/lib/admin/viewAsServer'

import { Pill } from '../atoms/Pill'
import { ViewAsBanner } from './ViewAsBanner'

type Props = {
  payload: Payload
  user?: TypedUser | null
  req?: PayloadRequest
  collectionSlug?: string
  globalSlug?: string
  params?: { segments?: string[] }
}

/**
 * Full-width admin header (server, spec 19 AD-S1, AD-S6, Q-AD-1): teal bar with orange rule,
 * logo, "Website admin", dev-only "Demo" pill & banner, and per-screen "View … ↗" link.
 */
export async function AdminHeader({
  payload,
  user,
  req,
  collectionSlug,
  globalSlug,
  params,
}: Props) {
  const adminRoute = payload.config.routes.admin
  const segments = Array.isArray(params?.segments) ? params.segments : null
  const headerState = buildHeaderState({ collectionSlug, globalSlug, segments })
  const { viewingAsRole } = await getViewAsContext(
    payload,
    (user ?? null) as AccessUser | null,
    req?.headers ?? null,
  )

  return (
    <div className="c-adm-chrome">
      <header className="c-adm-header">
        <div className="c-adm-header__left">
          <NavToggler className="c-adm-header__menu">
            <Hamburger />
          </NavToggler>
          <Link className="c-adm-header__brand" href={adminRoute}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static brand asset in admin shell */}
            <img
              className="c-adm-header__logo"
              src="/brand/logo-light.png"
              alt="SAMS Global"
              width={856}
              height={122}
            />
          </Link>
          <span className="c-adm-header__title">Website admin</span>
          {headerState.showDemo ? <Pill tone="review">Demo</Pill> : null}
        </div>

        <a
          className="c-adm-header__view"
          href={headerState.viewLink.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {headerState.viewLink.label} <span aria-hidden="true">↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </header>

      {headerState.showDemo ? (
        <p className="c-adm-banner c-adm-banner--demo" role="note">
          {DEMO_BANNER_TEXT}
        </p>
      ) : null}

      {viewingAsRole ? <ViewAsBanner roleName={viewingAsRole.name} /> : null}
    </div>
  )
}
