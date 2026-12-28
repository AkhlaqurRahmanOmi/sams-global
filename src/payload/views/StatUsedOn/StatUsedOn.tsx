import type { Payload } from 'payload'

/** "Used on": the placement slots that hold this figure, live or in a draft (server component, admin only). */
export async function StatUsedOn({ payload, data }: { payload: Payload; data?: { id?: string } }) {
  if (!data?.id) return null
  const find = (draft: boolean) =>
    payload.find({
      collection: 'placement-slots',
      where: { statistics: { contains: data.id } },
      depth: 0,
      draft,
      pagination: false,
      overrideAccess: true,
      select: { label: true },
    })
  const [live, latest] = await Promise.all([find(false), find(true)])
  const liveIds = new Set(live.docs.map((d) => d.id))
  const all = new Map([...live.docs, ...latest.docs].map((d) => [d.id, d.label]))
  return (
    <div className="field-type">
      <p className="field-label">Used on</p>
      {all.size === 0 ? (
        <p className="field-description">Not placed anywhere.</p>
      ) : (
        <ul>
          {[...all].map(([id, label]) => (
            <li key={id}>
              {label}
              {liveIds.has(id) ? '' : ' (draft)'}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
