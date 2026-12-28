import Link from 'next/link'

import { CopyLinkButton } from '@/components/atoms/CopyLinkButton'
import { EVENT_TABS } from '@/lib/events/lists'
import type { EventsPageContent, EventTab } from '@/lib/events/types'

import './EventTabs.css'

export interface EventTabsProps {
  activeTab: EventTab
  content: EventsPageContent
  shareUrl: string
  className?: string
}

export function EventTabs({ activeTab, content, shareUrl, className }: EventTabsProps) {
  const classes = ['c-event-tabs', className].filter(Boolean).join(' ')
  const activeCopy = content.tabs[activeTab]

  return (
    <div className={classes}>
      <div className="u-container">
        <nav aria-label="Events and Insights sections" className="c-event-tabs__nav">
          <ul className="c-event-tabs__list">
            {EVENT_TABS.map((tabKey) => {
              const tab = content.tabs[tabKey]
              const isActive = tabKey === activeTab
              const href =
                tabKey === 'upcoming'
                  ? '/events-and-insights/'
                  : `/events-and-insights/?tab=${tabKey}`
              const linkClass = ['c-event-tabs__link', isActive ? 'c-event-tabs__link--active' : '']
                .filter(Boolean)
                .join(' ')

              return (
                <li className="c-event-tabs__item" key={tabKey}>
                  <Link
                    aria-current={isActive ? 'page' : undefined}
                    className={linkClass}
                    href={href}
                  >
                    <span className="c-event-tabs__full">{tab.label}</span>
                    <span className="c-event-tabs__short">{tab.shortLabel}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="c-event-tabs__header">
          <div className="c-event-tabs__head-row">
            <h2 className="c-event-tabs__heading" id="ei-panel-title">
              {activeCopy.heading}
            </h2>
            <div className="c-event-tabs__share">
              <span className="c-event-tabs__share-text">
                Link to this view: <span className="c-event-tabs__share-url">{shareUrl}</span>
              </span>
              <CopyLinkButton url={shareUrl} />
            </div>
          </div>
          {activeCopy.intro ? <p className="c-event-tabs__intro">{activeCopy.intro}</p> : null}
        </div>
      </div>
    </div>
  )
}
