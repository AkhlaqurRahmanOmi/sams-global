import type { PublicEvent } from '@/lib/events/types'

import './ArticleCard.css'

export interface ArticleCardProps {
  article: PublicEvent
  className?: string
}

export function ArticleCard({ article, className }: ArticleCardProps) {
  const href = article.externalUrl || '#'
  const classes = ['c-article-card', className].filter(Boolean).join(' ')
  const meta = [article.dateLabel, article.location].filter(Boolean).join(' · ')

  return (
    <li className="c-article-card-item">
      <a className={classes} href={href} rel="noopener" target="_blank">
        <span className="c-article-card__body">
          <span className="c-article-card__title">{article.title}</span>
          <span className="c-article-card__summary">{article.summary}</span>
        </span>
        <span className="c-article-card__meta">
          {meta} <span aria-hidden="true">↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </span>
      </a>
    </li>
  )
}
