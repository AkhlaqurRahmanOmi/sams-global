'use client'
// Client: lets administrators choose a read-only "View as" role preview via POST /api/admin/view-as.

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import type { ViewAsRole } from '@/lib/admin/viewAs'

export type ViewAsMenuProps = {
  userName: string
  realRoleName: string | null
  isAdmin: boolean
  roles: readonly Pick<ViewAsRole, 'id' | 'name' | 'description' | 'fullAccess'>[]
  activeViewAsRoleId: string | null
}

export function ViewAsMenu({
  userName,
  realRoleName,
  isAdmin,
  roles,
  activeViewAsRoleId,
}: ViewAsMenuProps) {
  const router = useRouter()
  const [busyId, setBusyId] = useState<string | null>(null)

  const pickRole = async (roleId: string | null) => {
    setBusyId(roleId ?? '__stop__')
    try {
      await fetch('/api/admin/view-as', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roleId }),
      })
      router.refresh()
    } finally {
      setBusyId(null)
    }
  }

  const activeRole = activeViewAsRoleId
    ? roles.find((r) => r.id === activeViewAsRoleId) ?? null
    : null

  const roleDescription = activeRole
    ? `Viewing as ${activeRole.name}: read-only preview.`
    : isAdmin
      ? 'Administrator: full access, including Users & access.'
      : 'Content editor: access is set per area in Users & access.'

  return (
    <div className="c-adm-switcher">
      <div className="c-adm-switcher__card">
        <p className="c-adm-switcher__label">Signed in as</p>
        <p className="c-adm-switcher__who">
          <span className="c-adm-switcher__name">{userName}</span>
          {realRoleName ? (
            <span className="c-adm-switcher__role"> · {realRoleName}</span>
          ) : null}
        </p>
      </div>

      {isAdmin && roles.length ? (
        <div className="c-adm-switcher__viewas">
          <p className="c-adm-switcher__label" id="c-adm-viewas-label">
            View as
          </p>
          <div
            className="c-adm-switcher__list"
            role="group"
            aria-labelledby="c-adm-viewas-label"
          >
            {roles.map((r) => {
              const pressed = activeViewAsRoleId === r.id
              return (
                <button
                  key={r.id}
                  type="button"
                  className="c-adm-switcher__btn"
                  aria-pressed={pressed}
                  disabled={busyId !== null}
                  onClick={() => pickRole(pressed ? null : r.id)}
                >
                  <span className="c-adm-switcher__btn-name">{r.name}</span>
                  <span className="c-adm-switcher__btn-meta">
                    {r.fullAccess ? 'Full access' : 'Read-only preview'}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      ) : null}

      <p className="c-adm-switcher__desc">{roleDescription}</p>
    </div>
  )
}
