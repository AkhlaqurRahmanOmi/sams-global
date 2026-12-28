import './ContentsList.css'

export interface ContentsListProps {
  items: string[]
  heading?: string
  className?: string
}

export function ContentsList({ items, heading = 'What’s inside', className }: ContentsListProps) {
  if (items.length === 0) {
    return null
  }

  const classes = ['c-contents-list', className].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <h2 className="c-contents-list__heading">{heading}</h2>
      <ul className="c-contents-list__items">
        {items.map((item, index) => (
          <li className="c-contents-list__item" key={`${item}-${index}`}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
