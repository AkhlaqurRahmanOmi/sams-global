import { TextLink } from '@/components/atoms/TextLink'

import './Breadcrumb.css'

export interface BreadcrumbItem {
  label: string
  href?: string
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[]
  variant?: 'default' | 'inverse'
  className?: string
}

export function Breadcrumb({ items, variant = 'default', className }: BreadcrumbProps) {
  if (items.length === 0) {
    return null
  }

  const classes = [
    'c-breadcrumb',
    variant === 'inverse' ? 'c-breadcrumb--inverse' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <nav aria-label="Breadcrumb" className={classes}>
      <ol className="c-breadcrumb__list">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1

          return (
            <li className="c-breadcrumb__item" key={`${item.label}-${idx}`}>
              {!isLast && item.href ? (
                <TextLink
                  className="c-breadcrumb__link"
                  href={item.href}
                  variant={variant === 'inverse' ? 'inverse' : 'default'}
                >
                  {item.label}
                </TextLink>
              ) : (
                <span aria-current={isLast ? 'page' : undefined}>{item.label}</span>
              )}
              {!isLast ? (
                <span aria-hidden="true" className="c-breadcrumb__sep">
                  /
                </span>
              ) : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
