import Link from 'next/link'

import type { PolicyInfo, PolicyKey } from '@/lib/policies'
import type { PolicyTocItem } from '@/lib/policy'

import './PolicyAside.css'

export interface PolicyAsideProps {
  currentKey: PolicyKey
  policies: readonly PolicyInfo[]
  toc: PolicyTocItem[]
  className?: string
}

export function PolicyAside({ currentKey, policies, toc, className }: PolicyAsideProps) {
  const classes = ['c-policy-aside', className].filter(Boolean).join(' ')
  const hasToc = toc.length > 2

  return (
    <aside aria-label="Legal pages and contents" className={classes}>
      {hasToc ? (
        <details className="c-policy-aside__mtoc">
          <summary className="c-policy-aside__mtoc-summary">On this page</summary>
          <ol className="c-policy-aside__list">
            {toc.map((item) => (
              <li key={item.id}>
                <a className="c-policy-aside__link" href={`#${item.id}`}>
                  {item.text}
                </a>
              </li>
            ))}
          </ol>
        </details>
      ) : null}

      <nav aria-label="Legal pages">
        <h2 className="c-policy-aside__heading">Legal</h2>
        <ul className="c-policy-aside__list">
          {policies.map((policy) => (
            <li key={policy.key}>
              <Link
                aria-current={policy.key === currentKey ? 'page' : undefined}
                className="c-policy-aside__link"
                href={policy.route}
              >
                {policy.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {hasToc ? (
        <nav aria-label="On this page" className="c-policy-aside__desk">
          <h2 className="c-policy-aside__heading">On this page</h2>
          <ol className="c-policy-aside__toc">
            {toc.map((item) => (
              <li key={item.id}>
                <a className="c-policy-aside__link" href={`#${item.id}`}>
                  {item.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
    </aside>
  )
}
