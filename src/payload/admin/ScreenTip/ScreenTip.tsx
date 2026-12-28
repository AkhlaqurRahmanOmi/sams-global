import { Link } from '@payloadcms/ui'

import { guideById } from '@/lib/admin/help/guides'
import { TIPS } from '@/lib/admin/tips'

import './ScreenTip.css'

/** One-line tip with a link to its help guide (server, spec 16 R6), plus the screen's own description. */
export function ScreenTip({ tipKey, description }: { tipKey?: string; description?: unknown }) {
  const tip = tipKey ? TIPS[tipKey] : undefined
  const guide = guideById(tip?.guide)
  const own = typeof description === 'string' ? description : null
  if (!tip && !own) return null
  return (
    <div className="c-admin-tip">
      {own ? <p className="c-admin-tip__own">{own}</p> : null}
      {tip ? (
        <p className="c-admin-tip__text">
          <span className="c-admin-tip__badge" aria-hidden="true">
            i
          </span>
          <span>
            {tip.text}{' '}
            {guide ? (
              <Link className="c-admin-tip__link" href={`/admin/help?guide=${guide.id}#guide`}>
                How this works: {guide.title}
              </Link>
            ) : null}
          </span>
        </p>
      ) : null}
    </div>
  )
}
