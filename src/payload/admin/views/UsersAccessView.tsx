import { Gutter } from '@payloadcms/ui'
import type { DocumentViewServerProps, ListViewServerProps } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'
import { getViewAsContext } from '@/lib/admin/viewAsServer'

import { EmptyState } from '../molecules/EmptyState'
import { AdminPageHeader } from '../organisms/AdminPageHeader'
import {
  UsersAccessClient,
  type AccessRoleOption,
  type AccessUserItem,
} from './UsersAccessClient'

type CombinedProps = Partial<ListViewServerProps & DocumentViewServerProps>

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

function relObj(v: unknown): Record<string, unknown> | null {
  return v && typeof v === 'object' ? (v as Record<string, unknown>) : null
}

function singleParam(v: unknown): string {
  if (Array.isArray(v)) return typeof v[0] === 'string' ? v[0] : ''
  return typeof v === 'string' ? v : ''
}

/**
 * Custom Users & access screen (server, spec 19 AD-10, Tasks B11 & B12).
 * Wired to `users` `list` and `edit.root`.
 */
export async function UsersAccessView(props: CombinedProps) {
  const req = props.initPageResult?.req
  const payload = props.payload ?? req?.payload
  if (!payload) return null

  const { effectiveUser, realUser } = await getViewAsContext(
    payload,
    (props.user ?? req?.user ?? null) as AccessUser | null,
    req?.headers ?? null,
  )

  const canManageUsers = can(effectiveUser, 'users.manage')

  if (!canManageUsers) {
    return (
      <Gutter>
        <div className="c-adm-users">
          <AdminPageHeader
            breadcrumbs={[{ label: 'Administration', href: '/admin' }, { label: 'Users & access' }]}
            title="Users & access"
            helpGuide="users-roles"
          />
          <EmptyState
            title="Only administrators can manage users"
            text="Ask an administrator if you need access to invite people, change roles, or adjust permissions."
          />
        </div>
      </Gutter>
    )
  }

  const [usersRes, rolesRes] = await Promise.all([
    payload
      .find({
        collection: 'users',
        sort: 'name',
        pagination: false,
        depth: 1,
        overrideAccess: false,
        user: effectiveUser ?? undefined,
      })
      .catch(() => null),
    payload
      .find({
        collection: 'roles',
        sort: 'name',
        pagination: false,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null),
  ])

  const roles: AccessRoleOption[] = (rolesRes?.docs ?? []).map((r) => {
    const row = r as unknown as Record<string, unknown>
    return {
      id: String(row.id),
      name: str(row.name),
      description: str(row.description),
      fullAccess: Boolean(row.fullAccess),
      permissions: Array.isArray(row.permissions)
        ? row.permissions.filter((k): k is string => typeof k === 'string')
        : [],
    }
  })

  const users: AccessUserItem[] = (usersRes?.docs ?? []).map((u) => {
    const row = u as unknown as Record<string, unknown>
    const roleObj = relObj(row.role)
    const roleId = roleObj?.id != null ? String(roleObj.id) : str(row.role)
    const status =
      row.accountStatus === 'suspended'
        ? 'suspended'
        : row.accountStatus === 'invited'
          ? 'invited'
          : 'active'

    return {
      id: String(row.id),
      name: str(row.name),
      email: str(row.email),
      roleId,
      accountStatus: status,
      extraPermissions: Array.isArray(row.extraPermissions)
        ? row.extraPermissions.filter((k): k is string => typeof k === 'string')
        : [],
      createdAt: str(row.createdAt),
    }
  })

  const activeUsers = users.filter((u) => u.accountStatus !== 'invited')
  const docId = props.doc?.id != null ? String(props.doc.id) : singleParam(props.searchParams?.id)
  const initialSelectedId =
    docId && users.some((u) => u.id === docId)
      ? docId
      : (activeUsers[0]?.id ?? users[0]?.id ?? '')

  return (
    <Gutter>
      <UsersAccessClient
        initialUsers={users}
        roles={roles}
        currentUserId={realUser?.id != null ? String(realUser.id) : ''}
        initialSelectedId={initialSelectedId}
      />
    </Gutter>
  )
}
