import Image from 'next/image'

import { Button } from '@/components/atoms/Button'
import { ColourDot } from '@/components/atoms/ColourDot'
import { Icon } from '@/components/atoms/Icon'
import { TextLink } from '@/components/atoms/TextLink'
import { StageCard } from '@/components/molecules/StageCard'
import type { AgencyWorkflowStage, AudienceAction } from '@/lib/audience'
import type { ShellProduct } from '@/lib/site-shell'

import './CrmWorkflow.css'

export interface CrmWorkflowProps {
  product: ShellProduct | null
  heading: string
  intro?: string | null
  badge?: string | null
  stages: AgencyWorkflowStage[]
  primary?: AudienceAction | null
  secondary?: AudienceAction | null
  headingId?: string
  className?: string
}

export function CrmWorkflow({
  product,
  heading,
  intro,
  badge,
  stages,
  primary,
  secondary,
  headingId = 'crm-workflow-title',
  className,
}: CrmWorkflowProps) {
  if (stages.length === 0) {
    return null
  }

  const classes = ['c-crm-workflow', className].filter(Boolean).join(' ')

  return (
    <section aria-labelledby={headingId} className={classes} id="sams-crm">
      <div className="u-container c-crm-workflow__inner">
        <div className="c-crm-workflow__header">
          <div className="c-crm-workflow__head-copy">
            {product?.logo ? (
              <Image
                alt={product.logo.alt}
                className="c-crm-workflow__logo"
                height={product.logo.height}
                src={product.logo.src}
                width={product.logo.width}
              />
            ) : product ? (
              <div className="c-crm-workflow__wordmark">
                <ColourDot colour={product.accent.main} />
                <span className="c-crm-workflow__name">{product.name}</span>
              </div>
            ) : null}
            <h2 className="c-crm-workflow__heading" id={headingId}>
              {heading}
            </h2>
            {intro ? <p className="c-crm-workflow__intro">{intro}</p> : null}
          </div>
          {badge ? <span className="c-crm-workflow__badge">{badge}</span> : null}
        </div>

        <ol aria-label={heading} className="c-crm-workflow__flow">
          {stages.map((stage, idx) => (
            <li className="c-crm-workflow__step" key={stage.id}>
              <StageCard
                last={idx === stages.length - 1}
                name={stage.name}
                step={idx + 1}
                text={stage.text}
              />
              {idx < stages.length - 1 ? (
                <span aria-hidden="true" className="c-crm-workflow__arrow">
                  <Icon name="arrow-right" size="md" />
                </span>
              ) : null}
            </li>
          ))}
        </ol>

        {primary || secondary ? (
          <div className="c-crm-workflow__actions">
            {primary ? (
              <Button
                className="c-crm-workflow__primary"
                href={primary.href}
                size="lg"
                variant="primary"
              >
                {primary.label}
              </Button>
            ) : null}
            {secondary ? (
              <TextLink className="c-crm-workflow__secondary" href={secondary.href}>
                {secondary.label}
              </TextLink>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}
