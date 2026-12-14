'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

import { Button } from '@/components/atoms/Button'
import { ColourDot } from '@/components/atoms/ColourDot'
import { Icon } from '@/components/atoms/Icon'
import { NavItem } from '@/components/molecules/NavItem'
import type {
  ProductAudience,
  ShellNavItem,
  ShellProduct,
} from '@/lib/site-shell'

import './MainNav.css'

export interface MainNavProps {
  logo: ReactNode
  items: ShellNavItem[]
  demoHref: string
  productsByAudience: Record<ProductAudience, ShellProduct[]>
}

function getItemPathname(href: string): string {
  const pathPart = href.split(/[?#]/)[0]
  return pathPart || '/'
}

function isRouteActive(
  item: ShellNavItem,
  pathname: string,
  productsByAudience: Record<ProductAudience, ShellProduct[]>,
): boolean {
  const itemPath = getItemPathname(item.href)
  if (itemPath === '/') {
    return pathname === '/'
  }
  if (pathname === itemPath || pathname.startsWith(`${itemPath}/`)) {
    return true
  }
  if (item.productMenu !== 'none') {
    return productsByAudience[item.productMenu].some(
      (product) => pathname === product.href,
    )
  }
  return false
}

export function MainNav({
  logo,
  items,
  demoHref,
  productsByAudience,
}: MainNavProps) {
  const pathname = usePathname() ?? '/'
  const [drawerPathname, setDrawerPathname] = useState<string | null>(null)
  const [openMenu, setOpenMenu] = useState<{
    id: string
    pathname: string
  } | null>(null)
  const [mobileOpenMenus, setMobileOpenMenus] = useState<Record<string, boolean>>({})
  const menuBtnRef = useRef<HTMLButtonElement>(null)

  const drawerOpen = drawerPathname === pathname
  const openMenuId = openMenu?.pathname === pathname ? openMenu.id : ''

  useEffect(() => {
    const root = document.documentElement
    if (drawerOpen) {
      root.classList.add('is-nav-open')
    } else {
      root.classList.remove('is-nav-open')
    }
    return () => {
      root.classList.remove('is-nav-open')
    }
  }, [drawerOpen])

  useEffect(() => {
    if (!drawerOpen) {
      return
    }
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        setDrawerPathname(null)
        menuBtnRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [drawerOpen])

  function handleToggleDrawer() {
    setDrawerPathname(drawerOpen ? null : pathname)
  }

  function handleCloseDrawer() {
    setDrawerPathname(null)
  }

  function handleDesktopToggle(itemId: string) {
    setOpenMenu((prev) =>
      prev?.id === itemId && prev.pathname === pathname
        ? null
        : { id: itemId, pathname },
    )
  }

  function handleDesktopKeyDown(
    event: KeyboardEvent<HTMLDivElement>,
    itemId: string,
  ) {
    if (event.key === 'Escape' && openMenuId === itemId) {
      setOpenMenu(null)
      const toggle = event.currentTarget.querySelector<HTMLButtonElement>(
        '.c-nav-item__toggle',
      )
      toggle?.focus()
    }
  }

  function handleDesktopBlur(
    event: FocusEvent<HTMLDivElement>,
    itemId: string,
  ) {
    if (openMenuId !== itemId) {
      return
    }
    const nextTarget = event.relatedTarget as Node | null
    if (!nextTarget || !event.currentTarget.contains(nextTarget)) {
      setOpenMenu(null)
    }
  }

  function handleMobileSubToggle(itemId: string, currentlyOpen: boolean) {
    setMobileOpenMenus((prev) => ({
      ...prev,
      [itemId]: !currentlyOpen,
    }))
  }

  return (
    <>
      <div className="c-site-header__bar">
        {logo}

        <nav aria-label="Main" className="c-main-nav__desktop">
          {items.map((item) => {
            const products =
              item.productMenu !== 'none'
                ? productsByAudience[item.productMenu]
                : []
            return (
              <NavItem
                key={item.id}
                activePathname={pathname}
                isActive={isRouteActive(item, pathname, productsByAudience)}
                isOpen={openMenuId === item.id}
                item={item}
                onBlur={(event) => handleDesktopBlur(event, item.id)}
                onKeyDown={(event) => handleDesktopKeyDown(event, item.id)}
                onSelectProduct={() => setOpenMenu(null)}
                onToggle={() => handleDesktopToggle(item.id)}
                panelId={`nav-dd-${item.id}`}
                products={products}
              />
            )
          })}
        </nav>

        <div className="c-main-nav__actions">
          <Button href={demoHref} size="md" variant="primary">
            Book a demo
          </Button>
        </div>

        <button
          ref={menuBtnRef}
          aria-controls="mobile-menu"
          aria-expanded={drawerOpen}
          className="c-main-nav__menu-btn"
          onClick={handleToggleDrawer}
          type="button"
        >
          <Icon name={drawerOpen ? 'close' : 'menu'} size="md" />
          <span>{drawerOpen ? 'Close' : 'Menu'}</span>
        </button>
      </div>

      <nav
        aria-label="Main"
        className={[
          'c-main-nav__drawer',
          drawerOpen ? 'c-main-nav__drawer--open' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        id="mobile-menu"
      >
        {items.map((item) => {
          const products =
            item.productMenu !== 'none'
              ? productsByAudience[item.productMenu]
              : []
          const isActive = isRouteActive(item, pathname, productsByAudience)
          const hasProducts = products.length > 0

          if (!hasProducts) {
            return (
              <Link
                key={item.id}
                aria-current={isActive ? 'page' : undefined}
                className={[
                  'c-main-nav__drawer-link',
                  isActive ? 'c-main-nav__drawer-link--active' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                href={item.href}
                onClick={handleCloseDrawer}
              >
                {item.label}
              </Link>
            )
          }

          const isProductCurrent = products.some(
            (product) => pathname === product.href,
          )
          const subOpen =
            item.id in mobileOpenMenus
              ? mobileOpenMenus[item.id]
              : isProductCurrent
          const subPanelId = `nav-mdd-${item.id}`

          return (
            <div key={item.id}>
              <div className="c-main-nav__drawer-row">
                <Link
                  aria-current={isActive && !isProductCurrent ? 'page' : undefined}
                  className={[
                    'c-main-nav__drawer-link',
                    'c-main-nav__drawer-link--split',
                    isActive ? 'c-main-nav__drawer-link--active' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  href={item.href}
                  onClick={handleCloseDrawer}
                >
                  {item.label}
                </Link>
                <button
                  aria-controls={subPanelId}
                  aria-expanded={subOpen}
                  aria-label={`${item.menuHeading} menu`}
                  className="c-main-nav__drawer-sub-btn"
                  onClick={() => handleMobileSubToggle(item.id, subOpen)}
                  type="button"
                >
                  <span>Products</span>
                  <Icon
                    className={[
                      'c-main-nav__drawer-sub-icon',
                      subOpen ? 'c-main-nav__drawer-sub-icon--open' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    name="chevron"
                    size="sm"
                  />
                </button>
              </div>
              {subOpen && (
                <ul
                  aria-label={item.menuHeading}
                  className="c-main-nav__drawer-sub"
                  id={subPanelId}
                >
                  {products.map((product) => {
                    const isProductActive = pathname === product.href
                    return (
                      <li key={product.id}>
                        <Link
                          aria-current={isProductActive ? 'page' : undefined}
                          className={[
                            'c-main-nav__drawer-sub-link',
                            isProductActive
                              ? 'c-main-nav__drawer-sub-link--active'
                              : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          href={product.href}
                          onClick={handleCloseDrawer}
                        >
                          <ColourDot colour={product.accent.main} size="sm" />
                          <span>{product.name}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}

        <Button
          className="c-main-nav__drawer-cta"
          fullWidth
          href={demoHref}
          onClick={handleCloseDrawer}
          size="lg"
          variant="primary"
        >
          Book a demo
        </Button>
      </nav>
    </>
  )
}
