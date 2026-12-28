import type { Payload } from 'payload'

import { type AccessUser, summarise } from '@/lib/access/can'

type Row = Record<string, unknown> | undefined

async function withRole(payload: Payload, row: Row): Promise<AccessUser | null> {
  if (!row) return null
  const role = row.role
  if (role && typeof role !== 'object') {
    const doc = await payload
      .findByID({ collection: 'roles', id: role as string, depth: 0, overrideAccess: true })
      .catch(() => null)
    return { ...(row as AccessUser), role: doc }
  }
  return row as AccessUser
}

/** Users list cell: the person's effective access in one line (server component, admin only). */
export async function AccessSummaryCell({ payload, rowData }: { payload: Payload; rowData: Row }) {
  return <span>{summarise(await withRole(payload, rowData))}</span>
}

/** Users edit view: the same line above the fields, from the stored record. */
export async function AccessSummaryField({ payload, data }: { payload: Payload; data: Row }) {
  if (!data?.id) return null
  return (
    <div className="field-type">
      <p className="field-description">
        {/* One flex item: Payload's .field-description is flex, which drops a bare space. */}
        <span>
          <strong>Effective access:</strong> {summarise(await withRole(payload, data))}
        </span>
      </p>
    </div>
  )
}
