import type { CSSProperties } from 'react'

import type { AboutMilestone } from '@/lib/about'

import './MilestoneList.css'

export interface MilestoneListProps {
  milestones: AboutMilestone[]
  className?: string
}

export function MilestoneList({ milestones, className }: MilestoneListProps) {
  if (milestones.length === 0) {
    return null
  }

  const classes = ['c-milestone-list', className].filter(Boolean).join(' ')

  return (
    <ol aria-label="Milestones" className={classes}>
      {milestones.map((milestone, index) => {
        const accentStyle = {
          '--milestone-accent': milestone.accentMain ?? 'var(--brand)',
        } as CSSProperties

        return (
          <li className="c-milestone-list__item" key={milestone.id} style={accentStyle}>
            <div className="c-milestone-list__card">
              <span className="c-milestone-list__year">{milestone.year}</span>
              <span className="c-milestone-list__text">{milestone.text}</span>
            </div>
            {index < milestones.length - 1 ? (
              <span aria-hidden="true" className="c-milestone-list__arrow">
                <svg fill="none" height="14" viewBox="0 0 24 24" width="14">
                  <path
                    d="M5 12h13M13 6l6 6-6 6"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.6"
                  />
                </svg>
              </span>
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}
