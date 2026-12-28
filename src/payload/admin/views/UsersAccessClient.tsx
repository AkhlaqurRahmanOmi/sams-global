'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type FormEvent, useMemo, useState } from 'react'

import type { AccessRole } from '@/lib/access/can'
import {
  type AccessGridState,
  type AreaAccessLevel,
  fromAccessGridState,
  toAccessGridState,
} from '@/lib/access/grid'
import { AREAS, type Area, PERMISSIONS } from '@/lib/access/permissions'

import { Button } from '../atoms/Button'
import { Pill, type PillTone } from '../atoms/Pill'
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog'
import { EmptyState } from '../molecules/EmptyState'
import { FieldCard } from '../molecules/FieldCard'
import { AdminPageHeader } from '../organisms/AdminPageHeader'

export type AccessRoleOption = {
  id: string
  name: string
  description: string
  fullAccess: boolean
  permissions: string[]
}

export type AccessUserItem = {
  id: string
  name: string
  email: string
  roleId: string
  accountStatus: 'active' | 'invited' | 'suspended'
  extraPermissions: string[]
  createdAt: string
}

type Props = {
  initialUsers: AccessUserItem[]
  roles: AccessRoleOption[]
  currentUserId: string
  initialSelectedId: string
}

const DATA_PERMISSIONS = PERMISSIONS.filter((p) => p.group === 'data')
const ADMIN_PERMISSIONS = PERMISSIONS.filter((p) => p.group === 'admin')

function initialsOf(name: string, email: string): string {
  const src = (name || email || '?').trim()
  const parts = src.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase()
  }
  return src.slice(0, 2).toUpperCase()
}

function summarizeAccess(role: AccessRoleOption | undefined, extras: readonly string[], status: string): string {
  if (status === 'suspended') return 'Access suspended'
  if (status === 'invited') return 'Invitation pending'
  if (role?.fullAccess) return 'Full administrator access'
  const grid = toAccessGridState(role, extras)
  const areaCount = AREAS.filter((a) => grid.areas[a.key].level !== 'none').length
  const extraCount = Object.values(grid.flags).filter((f) => f.checked).length
  const parts = [`${areaCount} area${areaCount === 1 ? '' : 's'}`]
  if (extraCount > 0) parts.push(`${extraCount} data & admin`)
  return parts.join(', ')
}

function statusPill(status: AccessUserItem['accountStatus']): { label: string; tone: PillTone } {
  if (status === 'suspended') return { label: 'Suspended', tone: 'alert' }
  if (status === 'invited') return { label: 'Invited', tone: 'draft' }
  return { label: 'Active', tone: 'published' }
}

/** Users & access manager matching `Admin-Users.dc.html` (spec 19 AD-10, Tasks B11 & B12). */
export function UsersAccessClient({
  initialUsers,
  roles,
  currentUserId,
  initialSelectedId,
}: Props) {
  const router = useRouter()

  const [users, setUsers] = useState<AccessUserItem[]>(initialUsers)
  const [selectedId, setSelectedId] = useState<string>(initialSelectedId)

  const selectedOriginal = useMemo(
    () => users.find((u) => u.id === selectedId) ?? null,
    [users, selectedId],
  )

  const [editRoleId, setEditRoleId] = useState<string>(selectedOriginal?.roleId ?? roles[0]?.id ?? '')
  const [editExtras, setEditExtras] = useState<string[]>(selectedOriginal?.extraPermissions ?? [])

  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteName, setInviteName] = useState('')
  const [inviteRoleId, setInviteRoleId] = useState<string>(() => {
    return roles.find((r) => r.name === 'Content editor')?.id ?? roles[0]?.id ?? ''
  })

  const [busy, setBusy] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmRevoke, setConfirmRevoke] = useState(false)
  const [confirmCancelInvite, setConfirmCancelInvite] = useState<AccessUserItem | null>(null)

  const roleById = useMemo(() => new Map(roles.map((r) => [r.id, r])), [roles])

  const selectPerson = (u: AccessUserItem) => {
    setSelectedId(u.id)
    setEditRoleId(u.roleId)
    setEditExtras(u.extraPermissions)
    setError(null)
    setFlash(null)
  }

  const editRole: AccessRole | undefined = roleById.get(editRoleId)
  const grid: AccessGridState = useMemo(
    () => toAccessGridState(editRole, editExtras),
    [editRole, editExtras],
  )

  const isSelf = Boolean(selectedOriginal && selectedOriginal.id === currentUserId)
  const hasUnsaved = Boolean(
    selectedOriginal &&
      (editRoleId !== selectedOriginal.roleId ||
        JSON.stringify([...editExtras].sort()) !==
          JSON.stringify([...selectedOriginal.extraPermissions].sort())),
  )

  const updateAreaLevel = (area: Area, level: AreaAccessLevel) => {
    if (isSelf || grid.isFullAccess || grid.isCustomRole) return
    const nextGrid: AccessGridState = {
      ...grid,
      areas: {
        ...grid.areas,
        [area]: { ...grid.areas[area], level },
      },
    }
    setEditExtras(fromAccessGridState(nextGrid, editRole))
  }

  const toggleFlag = (key: string, checked: boolean) => {
    if (isSelf || grid.isFullAccess || grid.isCustomRole) return
    const nextGrid: AccessGridState = {
      ...grid,
      flags: {
        ...grid.flags,
        [key]: { ...grid.flags[key]!, checked },
      },
    }
    setEditExtras(fromAccessGridState(nextGrid, editRole))
  }

  const savePerson = async () => {
    if (!selectedOriginal || isSelf) return
    setError(null)
    setFlash(null)
    setBusy(true)
    try {
      const normalizedExtras = fromAccessGridState(grid, editRole)
      const res = await fetch(`/api/users/${selectedOriginal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: editRoleId,
          extraPermissions: normalizedExtras,
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not save user permissions.')
        return
      }
      setUsers((prev) =>
        prev.map((u) =>
          u.id === selectedOriginal.id
            ? { ...u, roleId: editRoleId, extraPermissions: normalizedExtras }
            : u,
        ),
      )
      setEditExtras(normalizedExtras)
      setFlash(`Updated access for ${selectedOriginal.name || selectedOriginal.email}.`)
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  const revokeAccess = async () => {
    if (!selectedOriginal || isSelf) return
    setError(null)
    setFlash(null)
    setBusy(true)
    try {
      const res = await fetch('/api/users/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedOriginal.id }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not remove access.')
        return
      }
      setUsers((prev) =>
        prev.map((u) =>
          u.id === selectedOriginal.id ? { ...u, accountStatus: 'suspended' } : u,
        ),
      )
      setFlash(`Access removed for ${selectedOriginal.name || selectedOriginal.email}.`)
      router.refresh()
    } finally {
      setBusy(false)
      setConfirmRevoke(false)
    }
  }

  const restoreAccess = async () => {
    if (!selectedOriginal || isSelf) return
    setError(null)
    setFlash(null)
    setBusy(true)
    try {
      const res = await fetch(`/api/users/${selectedOriginal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountStatus: 'active' }),
      })
      if (!res.ok) {
        const b = (await res.json().catch(() => ({}))) as { message?: string }
        setError(b.message ?? 'Could not restore access.')
        return
      }
      setUsers((prev) =>
        prev.map((u) =>
          u.id === selectedOriginal.id ? { ...u, accountStatus: 'active' } : u,
        ),
      )
      setFlash(`Restored access for ${selectedOriginal.name || selectedOriginal.email}.`)
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  const sendInvite = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setFlash(null)
    setBusy(true)
    try {
      const res = await fetch('/api/users/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteEmail,
          name: inviteName,
          roleId: inviteRoleId,
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        doc?: { id?: string; email?: string; name?: string; createdAt?: string }
        errors?: { message?: string }[]
        message?: string
      }
      if (!res.ok || !body.doc?.id) {
        setError(body.errors?.[0]?.message ?? body.message ?? 'Could not send invitation.')
        return
      }
      const added: AccessUserItem = {
        id: String(body.doc.id),
        name: body.doc.name ?? inviteName.trim(),
        email: body.doc.email ?? inviteEmail.trim().toLowerCase(),
        roleId: inviteRoleId,
        accountStatus: 'invited',
        extraPermissions: [],
        createdAt: body.doc.createdAt ?? new Date().toISOString(),
      }
      setUsers((prev) => [...prev, added])
      setInviteEmail('')
      setInviteName('')
      setInviteOpen(false)
      setFlash(body.message ?? `Invited ${added.email}.`)
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  const resendInvite = async (invitedUser: AccessUserItem) => {
    setError(null)
    setFlash(null)
    setBusy(true)
    try {
      const res = await fetch('/api/users/invite/resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: invitedUser.id }),
      })
      const body = (await res.json().catch(() => ({}))) as { message?: string }
      if (!res.ok) {
        setError(body.message ?? 'Could not resend invitation.')
        return
      }
      setFlash(`Resent invitation to ${invitedUser.email}.`)
    } finally {
      setBusy(false)
    }
  }

  const cancelInvite = async () => {
    if (!confirmCancelInvite) return
    setError(null)
    setFlash(null)
    setBusy(true)
    try {
      const res = await fetch('/api/users/invite/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: confirmCancelInvite.id }),
      })
      const body = (await res.json().catch(() => ({}))) as { message?: string }
      if (!res.ok) {
        setError(body.message ?? 'Could not cancel invitation.')
        return
      }
      setUsers((prev) => prev.filter((u) => u.id !== confirmCancelInvite.id))
      if (selectedId === confirmCancelInvite.id) setSelectedId('')
      setFlash(`Cancelled invitation for ${confirmCancelInvite.email}.`)
      router.refresh()
    } finally {
      setBusy(false)
      setConfirmCancelInvite(null)
    }
  }

  const peopleList = users.filter((u) => u.accountStatus !== 'invited')
  const invitedList = users.filter((u) => u.accountStatus === 'invited')

  return (
    <div className="c-adm-users">
      <AdminPageHeader
        breadcrumbs={[{ label: 'Administration', href: '/admin' }, { label: 'Users & access' }]}
        title="Users & access"
        intro="Control who can edit, publish, export contact enquiries, and manage settings."
        helpGuide="users-roles"
        actions={
          <div className="c-adm-users__head-actions">
            <Link
              href="/admin/collections/roles"
              className="c-adm-btn c-adm-btn--secondary c-adm-btn--sm"
            >
              Manage roles
            </Link>
            <Button variant="primary" onClick={() => setInviteOpen((v) => !v)}>
              + Invite someone
            </Button>
          </div>
        }
      />

      {flash ? (
        <p className="c-adm-users__flash" role="status">
          {flash}
        </p>
      ) : null}
      {error ? (
        <p className="c-adm-users__error" role="alert">
          {error}
        </p>
      ) : null}

      {inviteOpen ? (
        <FieldCard title="Invite someone" headingId="invite-form-heading" accent>
          <form className="c-adm-users__invite-form" onSubmit={(e) => void sendInvite(e)}>
            <label className="c-adm-users__field">
              <span className="c-adm-users__label">Work email</span>
              <input
                type="email"
                required
                className="c-adm-users__input"
                placeholder="colleague@samsglobal.co.uk"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </label>
            <label className="c-adm-users__field">
              <span className="c-adm-users__label">Name</span>
              <input
                type="text"
                className="c-adm-users__input"
                placeholder="Full name"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
              />
            </label>
            <label className="c-adm-users__field">
              <span className="c-adm-users__label">Starting role</span>
              <select
                className="c-adm-users__select"
                value={inviteRoleId}
                onChange={(e) => setInviteRoleId(e.target.value)}
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="c-adm-users__invite-actions">
              <Button type="button" variant="quiet" size="sm" onClick={() => setInviteOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={busy}>
                Send invitation
              </Button>
            </div>
          </form>
        </FieldCard>
      ) : null}

      <div className="c-adm-users__split">
        <div className="c-adm-users__left">
          <FieldCard
            title="People with access"
            headingId="people-list-heading"
            headerRight={<Pill tone="info">{peopleList.length}</Pill>}
          >
            <ul className="c-adm-users__people">
              {peopleList.map((person) => {
                const role = roleById.get(person.roleId)
                const isSel = selectedId === person.id
                const st = statusPill(person.accountStatus)
                return (
                  <li key={person.id}>
                    <button
                      type="button"
                      className={`c-adm-users__person-btn${isSel ? ' c-adm-users__person-btn--selected' : ''}`}
                      onClick={() => selectPerson(person)}
                    >
                      <span className="c-adm-users__avatar" aria-hidden="true">
                        {initialsOf(person.name, person.email)}
                      </span>
                      <span className="c-adm-users__person-meta">
                        <strong>{person.name || person.email}</strong>
                        <span className="c-adm-users__muted">
                          {summarizeAccess(role, person.extraPermissions, person.accountStatus)}
                        </span>
                      </span>
                      <span className="c-adm-users__person-pills">
                        <Pill tone={role?.fullAccess ? 'published' : 'info'}>
                          {role?.name || 'No role'}
                        </Pill>
                        {person.accountStatus !== 'active' ? (
                          <Pill tone={st.tone}>{st.label}</Pill>
                        ) : null}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </FieldCard>

          <FieldCard
            title="Pending invitations"
            headingId="pending-invites-heading"
            headerRight={<Pill tone="draft">{invitedList.length}</Pill>}
          >
            {invitedList.length === 0 ? (
              <EmptyState
                title="No pending invitations"
                text="Invited colleagues appear here until they set their password and sign in for the first time."
              />
            ) : (
              <ul className="c-adm-users__invites">
                {invitedList.map((inv) => {
                  const role = roleById.get(inv.roleId)
                  return (
                    <li key={inv.id} className="c-adm-users__invite-row">
                      <div className="c-adm-users__person-meta">
                        <strong>{inv.email}</strong>
                        <span className="c-adm-users__muted">
                          {inv.name || 'Invited'} · {role?.name || 'Role'}
                        </span>
                      </div>
                      <div className="c-adm-users__invite-btns">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={busy}
                          onClick={() => void resendInvite(inv)}
                        >
                          Resend
                        </Button>
                        <Button
                          variant="quiet"
                          size="sm"
                          disabled={busy}
                          onClick={() => setConfirmCancelInvite(inv)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </FieldCard>
        </div>

        <div className="c-adm-users__right">
          {!selectedOriginal ? (
            <FieldCard title="Select a person" headingId="user-panel-empty">
              <EmptyState
                title="Choose someone from the list"
                text="Review their role, content area rights, and contact data permissions."
              />
            </FieldCard>
          ) : (
            <FieldCard
              title={selectedOriginal.name || selectedOriginal.email}
              headingId="user-panel-heading"
              headerRight={
                <Pill tone={statusPill(selectedOriginal.accountStatus).tone}>
                  {statusPill(selectedOriginal.accountStatus).label}
                </Pill>
              }
            >
              <p className="c-adm-users__muted">{selectedOriginal.email}</p>

              {isSelf ? (
                <p className="c-adm-users__self-note" role="status">
                  This is your own account. To protect access, another administrator must change your role or suspend this account.
                </p>
              ) : null}

              <label className="c-adm-users__field">
                <span className="c-adm-users__label">Role</span>
                <select
                  className="c-adm-users__select"
                  value={editRoleId}
                  disabled={isSelf || busy}
                  onChange={(e) => {
                    const nextRoleId = e.target.value
                    const nextRole = roleById.get(nextRoleId)
                    setEditRoleId(nextRoleId)
                    setEditExtras(fromAccessGridState(toAccessGridState(nextRole, editExtras), nextRole))
                  }}
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
                {roleById.get(editRoleId)?.description ? (
                  <span className="c-adm-users__muted">
                    {roleById.get(editRoleId)!.description}
                  </span>
                ) : null}
              </label>

              {grid.isCustomRole ? (
                <p className="c-adm-users__lock-note">
                  Custom roles show locked permission boxes here. Edit the base role in Roles if you want to change its capabilities.
                </p>
              ) : null}

              <div className="c-adm-users__section">
                <h3 className="c-adm-users__subhead">Content areas</h3>
                <div className="c-adm-users__grid-list">
                  {AREAS.map((area) => {
                    const cell = grid.areas[area.key]
                    return (
                      <fieldset key={area.key} className="c-adm-users__area-row">
                        <legend className="c-adm-users__area-name">{area.label}</legend>
                        <div className="c-adm-users__area-opts">
                          {(['none', 'edit', 'publish'] as const).map((lvl) => {
                            const disabled =
                              isSelf ||
                              cell.locked ||
                              (lvl === 'none' && cell.roleLevel !== 'none') ||
                              (lvl === 'edit' && cell.roleLevel === 'publish')
                            return (
                              <label key={lvl} className="c-adm-users__radio">
                                <input
                                  type="radio"
                                  name={`area-${area.key}`}
                                  value={lvl}
                                  checked={cell.level === lvl}
                                  disabled={disabled}
                                  onChange={() => updateAreaLevel(area.key, lvl)}
                                />
                                <span>
                                  {lvl === 'none'
                                    ? 'No access'
                                    : lvl === 'edit'
                                      ? 'Edit & preview'
                                      : 'Publish'}
                                </span>
                              </label>
                            )
                          })}
                        </div>
                      </fieldset>
                    )
                  })}
                </div>
              </div>

              <div className="c-adm-users__section">
                <h3 className="c-adm-users__subhead">Contact data</h3>
                <div className="c-adm-users__checks">
                  {DATA_PERMISSIONS.map((perm) => {
                    const flag = grid.flags[perm.key]
                    if (!flag) return null
                    return (
                      <label key={perm.key} className="c-adm-users__check">
                        <input
                          type="checkbox"
                          checked={flag.checked}
                          disabled={isSelf || flag.locked}
                          onChange={(e) => toggleFlag(perm.key, e.target.checked)}
                        />
                        <span>
                          {perm.label}
                          {flag.roleGranted ? ' (from role)' : ''}
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className="c-adm-users__section">
                <h3 className="c-adm-users__subhead">Administration</h3>
                <div className="c-adm-users__checks">
                  {ADMIN_PERMISSIONS.map((perm) => {
                    const flag = grid.flags[perm.key]
                    if (!flag) return null
                    return (
                      <label key={perm.key} className="c-adm-users__check">
                        <input
                          type="checkbox"
                          checked={flag.checked}
                          disabled={isSelf || flag.locked}
                          onChange={(e) => toggleFlag(perm.key, e.target.checked)}
                        />
                        <span>
                          {perm.label}
                          {flag.roleGranted ? ' (from role)' : ''}
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className="c-adm-users__panel-footer">
                <div className="c-adm-users__panel-actions">
                  {hasUnsaved ? (
                    <Button
                      variant="quiet"
                      size="sm"
                      disabled={busy}
                      onClick={() => selectPerson(selectedOriginal)}
                    >
                      Discard changes
                    </Button>
                  ) : null}
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={isSelf || !hasUnsaved || busy}
                    onClick={() => void savePerson()}
                  >
                    Save changes
                  </Button>
                </div>

                {!isSelf && selectedOriginal.accountStatus === 'active' ? (
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={busy}
                    onClick={() => setConfirmRevoke(true)}
                  >
                    Remove access
                  </Button>
                ) : null}

                {!isSelf && selectedOriginal.accountStatus === 'suspended' ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={busy}
                    onClick={() => void restoreAccess()}
                  >
                    Restore access
                  </Button>
                ) : null}
              </div>
            </FieldCard>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmRevoke}
        title={`Remove access for ${selectedOriginal?.name || selectedOriginal?.email}?`}
        text="This suspends the account, signs out any active sessions immediately, and records an audit entry."
        confirmLabel="Yes, remove access"
        tone="danger"
        onConfirm={() => void revokeAccess()}
        onCancel={() => setConfirmRevoke(false)}
      />

      <ConfirmDialog
        open={Boolean(confirmCancelInvite)}
        title={`Cancel invitation for ${confirmCancelInvite?.email}?`}
        text="The pending invitation link will stop working and the invited account record will be removed."
        confirmLabel="Cancel invitation"
        tone="danger"
        onConfirm={() => void cancelInvite()}
        onCancel={() => setConfirmCancelInvite(null)}
      />
    </div>
  )
}
