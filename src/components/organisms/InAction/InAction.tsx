import Link from 'next/link'
import type { CSSProperties } from 'react'

import { ProductIllustration } from '@/components/atoms/ProductIllustration'
import type { ShellProduct } from '@/lib/site-shell'

import './InAction.css'

export interface InActionProps {
  heading: string
  products: ShellProduct[]
  selectedKey: string
  headingId?: string
}

export function InAction({
  heading,
  products,
  selectedKey,
  headingId = 'in-action-title',
}: InActionProps) {
  if (products.length === 0) {
    return null
  }

  const selected = products.find((product) => product.key === selectedKey) ?? products[0]
  const accentVars = {
    '--accent-main': selected.accent.main,
    '--accent-text': selected.accent.text,
    '--accent-tint': selected.accent.tint,
    '--accent-line': selected.accent.line,
    '--accent-on': selected.accent.on,
  } as CSSProperties

  return (
    <section
      aria-labelledby={headingId}
      className="c-in-action"
      id="in-action"
      style={accentVars}
    >
      <div className="u-container c-in-action__grid">
        <div className="c-in-action__intro">
          <h2 className="c-in-action__heading" id={headingId}>
            {heading}
          </h2>
          <nav aria-label="Product previews" className="c-in-action__tabs">
            {products.map((product) => {
              const isSelected = product.key === selected.key
              const tabAccentVars = {
                '--accent-main': product.accent.main,
                '--accent-on': product.accent.on,
              } as CSSProperties

              return (
                <Link
                  aria-current={isSelected ? 'true' : undefined}
                  className="c-in-action__tab"
                  href={`/?preview=${product.key}#in-action`}
                  key={product.id}
                  style={tabAccentVars}
                >
                  {product.name}
                </Link>
              )
            })}
          </nav>
          <div className="c-in-action__copy">
            <span className="c-in-action__product-name">{selected.name}</span>
            {selected.preview.heading ? (
              <h3 className="c-in-action__subheading">{selected.preview.heading}</h3>
            ) : null}
            {selected.preview.text ? (
              <p className="c-in-action__text">{selected.preview.text}</p>
            ) : null}
          </div>
        </div>

        <div className="c-in-action__visual">
          <ProductIllustration className="c-in-action__illus" productKey={selected.key} />
        </div>

        {selected.preview.example ? (
          <div className="c-in-action__example">
            <p className="c-in-action__example-kicker">In practice</p>
            <p className="c-in-action__example-text">{selected.preview.example}</p>
          </div>
        ) : null}
      </div>
    </section>
  )
}
