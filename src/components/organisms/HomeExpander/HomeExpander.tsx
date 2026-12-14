import { Icon } from '@/components/atoms/Icon'
import { CtaBand } from '@/components/organisms/CtaBand'
import { Pillars } from '@/components/organisms/Pillars'
import { Values } from '@/components/organisms/Values'
import type { HomeContent } from '@/lib/home'

import './HomeExpander.css'

export interface HomeExpanderProps {
  expander: HomeContent['expander']
  compliance: HomeContent['compliance']
  strategy: HomeContent['strategy']
  demo: HomeContent['demo']
}

export function HomeExpander({
  expander,
  compliance,
  strategy,
  demo,
}: HomeExpanderProps) {
  return (
    <section
      aria-label={expander.intro ?? expander.openLabel}
      className="c-home-expander"
    >
      {expander.intro ? (
        <div className="u-container c-home-expander__head">
          <p className="c-home-expander__intro">{expander.intro}</p>
        </div>
      ) : null}
      <details className="c-home-expander__details">
        <summary className="c-button c-button--primary c-button--lg c-home-expander__trigger">
          <span className="c-home-expander__label-open">{expander.openLabel}</span>
          <span className="c-home-expander__label-close">{expander.closeLabel}</span>
          <Icon className="c-home-expander__chevron" name="chevron" size="sm" />
        </summary>
        <div className="c-home-expander__content">
          <Pillars
            heading={compliance.heading}
            intro={compliance.intro}
            pillars={compliance.pillars}
          />
          <Values
            heading={strategy.heading}
            intro={strategy.intro}
            values={strategy.values}
          />
          {demo ? (
            <CtaBand
              button={{ href: demo.href, label: demo.label }}
              className="c-home-expander__cta"
              heading={demo.heading}
              headingId="home-demo-title"
              text={demo.text}
            />
          ) : null}
        </div>
      </details>
    </section>
  )
}
