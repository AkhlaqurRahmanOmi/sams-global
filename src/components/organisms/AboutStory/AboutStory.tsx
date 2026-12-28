import { MilestoneList } from '@/components/molecules/MilestoneList'
import type { AboutContent } from '@/lib/about'

import './AboutStory.css'

export interface AboutStoryProps {
  story: AboutContent['story']
  className?: string
}

export function AboutStory({ story, className }: AboutStoryProps) {
  const classes = ['c-about-story', className].filter(Boolean).join(' ')

  return (
    <section aria-labelledby="story-title" className={classes}>
      <div className="u-container">
        <div className="c-about-story__inner">
          <div className="c-about-story__intro">
            <h2 className="c-about-story__heading" id="story-title">
              {story.heading}
            </h2>
            {story.lead ? <p className="c-about-story__lead">{story.lead}</p> : null}
          </div>
          <div className="c-about-story__body">
            {story.paragraphs.map((paragraph, index) => (
              <p className="c-about-story__paragraph" key={`story-p-${index}`}>
                {paragraph}
              </p>
            ))}
            <MilestoneList milestones={story.milestones} />
          </div>
        </div>
      </div>
    </section>
  )
}
