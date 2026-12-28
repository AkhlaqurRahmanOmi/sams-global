import { Button } from '@/components/atoms/Button'
import { ArticleCard } from '@/components/molecules/ArticleCard'
import { EventCard } from '@/components/molecules/EventCard'
import type { SplitEventsResult } from '@/lib/events/lists'
import type { EventsPageContent, EventTab } from '@/lib/events/types'

import './EventList.css'

export interface EventListProps {
  activeTab: EventTab
  split: SplitEventsResult
  content: EventsPageContent
  className?: string
}

export function EventList({ activeTab, split, content, className }: EventListProps) {
  const classes = ['c-event-list', className].filter(Boolean).join(' ')
  const activeCopy = content.tabs[activeTab]

  return (
    <section aria-labelledby="ei-panel-title" className={classes}>
      <div className="u-container">
        {activeTab === 'upcoming' ? (
          split.upcoming.length > 0 ? (
            <ul className="c-event-list__grid">
              {split.upcoming.map((event) => (
                <EventCard event={event} key={event.id} upcoming />
              ))}
            </ul>
          ) : (
            <div className="c-event-list__empty-card">
              <p className="c-event-list__empty-text">{activeCopy.empty}</p>
              <Button href="/contact/?type=enquiry" variant="primary">
                {content.emptyCta}
              </Button>
            </div>
          )
        ) : null}

        {activeTab === 'past' ? (
          split.pastByYear.length > 0 ? (
            <div className="c-event-list__years">
              {split.pastByYear.map((group) => (
                <div className="c-event-list__year-group" key={group.year}>
                  <h3 className="c-event-list__year">{group.year}</h3>
                  <ul className="c-event-list__grid">
                    {group.items.map((event) => (
                      <EventCard event={event} key={event.id} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className="c-event-list__empty-box">{activeCopy.empty}</p>
          )
        ) : null}

        {activeTab === 'webinars' ? (
          split.webinars.length > 0 ? (
            <ul className="c-event-list__grid">
              {split.webinars.map((event) => (
                <EventCard event={event} key={event.id} showRecording />
              ))}
            </ul>
          ) : (
            <p className="c-event-list__empty-box">{activeCopy.empty}</p>
          )
        ) : null}

        {activeTab === 'articles' ? (
          split.articles.length > 0 ? (
            <ul className="c-event-list__articles">
              {split.articles.map((article) => (
                <ArticleCard article={article} key={article.id} />
              ))}
            </ul>
          ) : (
            <p className="c-event-list__empty-box">{activeCopy.empty}</p>
          )
        ) : null}
      </div>
    </section>
  )
}
