import './StageCard.css'

export interface StageCardProps {
  step: number
  name: string
  text: string
  last?: boolean
  className?: string
}

export function StageCard({ step, name, text, last = false, className }: StageCardProps) {
  const classes = ['c-stage-card', last ? 'c-stage-card--last' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      <span className="c-stage-card__step">Step {step}</span>
      <h3 className="c-stage-card__name">{name}</h3>
      <p className="c-stage-card__text">{text}</p>
    </div>
  )
}
