import { formatStat } from '@/lib/statistics/format'

type Data = { value?: number | null; format?: string | null; label?: string | null } | undefined

/** "Shows as" preview of the saved figure (server component, admin only). */
export function StatDisplay({ data }: { data: Data }) {
  const ready = typeof data?.value === 'number' && data.format
  return (
    <div className="field-type">
      <p className="field-label">Shows as</p>
      <p className="field-description">
        {ready
          ? `${formatStat({ value: data!.value as number, format: data!.format as string })} ${data?.label ?? ''}`
          : 'Save to see how this figure shows on the site.'}
      </p>
    </div>
  )
}
