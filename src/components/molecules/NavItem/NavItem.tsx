import Link from 'next/link'
import type { FocusEventHandler, KeyboardEventHandler } from 'react'

import { ColourDot } from '@/components/atoms/ColourDot'
import { Icon } from '@/components/atoms/Icon'
import { samePath } from '@/lib/links'
import type { ShellNavItem, ShellProduct } from '@/lib/site-shell'

import './NavItem.css'

export interface NavItemProps {
  item: ShellNavItem
  products: ShellProduct[]
  isActive: boolean
  activePathname: string
  isOpen: boolean
  panelId: string
  onToggle: () => void
  onSelectProduct: () => void
  onKeyDown: KeyboardEventHandler<HTMLDivElement>
  onBlur: FocusEventHandler<HTMLDivElement>
}

export function NavItem({
  item,
  products,
  isActive,
  activePathname,
  isOpen,
  panelId,
  onToggle,
  onSelectProduct,
  onKeyDown,
  onBlur,
}: NavItemProps) {
  const hasProducts = item.productMenu !== 'none' && products.length > 0
  const linkClassName = ['c-nav-item__link', isActive ? 'c-nav-item__link--active' : '']
    .filter(Boolean)
    .join(' ')

  if (!hasProducts) {
    return (
      <Link aria-current={isActive ? 'page' : undefined} className={linkClassName} href={item.href}>
        {item.label}
      </Link>
    )
  }

  const isProductCurrent = products.some((product) => samePath(activePathname, product.href))
  const wrapperClassName = ['c-nav-item', isOpen ? 'c-nav-item--open' : '']
    .filter(Boolean)
    .join(' ')

  return (
    <div className={wrapperClassName} onBlur={onBlur} onKeyDown={onKeyDown}>
      <Link
        aria-current={isActive && !isProductCurrent ? 'page' : undefined}
        className={linkClassName}
        href={item.href}
      >
        {item.label}
      </Link>
      <button
        aria-controls={panelId}
        aria-expanded={isOpen}
        aria-label={`${item.menuHeading} menu`}
        className="c-nav-item__toggle"
        onClick={onToggle}
        type="button"
      >
        <Icon className="c-nav-item__toggle-icon" name="chevron" size="sm" />
      </button>
      <div className="c-nav-item__panel" id={panelId}>
        <div className="c-nav-item__panel-inner">
          <p className="c-nav-item__panel-heading">{item.menuHeading}</p>
          {products.map((product) => {
            const isProductActive = samePath(activePathname, product.href)
            return (
              <Link
                key={product.id}
                aria-current={isProductActive ? 'page' : undefined}
                className="c-nav-item__product"
                href={product.href}
                onClick={onSelectProduct}
              >
                <ColourDot colour={product.accent.main} size="md" />
                <span className="c-nav-item__product-copy">
                  <span className="c-nav-item__product-name">{product.name}</span>
                  <span className="c-nav-item__product-task">{product.task}</span>
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
