import Link from 'next/link'

import './TypeTabs.css'

export interface TypeTabItem {
  key: string
  label: string
  href: string
  active: boolean
}

export interface TypeTabsProps {
  items: ReadonlyArray<TypeTabItem>
  label?: string
}

export function TypeTabs({ items, label = 'What would you like to do?' }: TypeTabsProps) {
  return (
    <nav aria-label={label} className="c-type-tabs">
      <ul className="c-type-tabs__list">
        {items.map((item) => {
          const linkClass = [
            'c-type-tabs__link',
            item.active ? 'c-type-tabs__link--active' : '',
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <li className="c-type-tabs__item" key={item.key}>
              <Link
                aria-current={item.active ? 'page' : undefined}
                className={linkClass}
                href={item.href}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
