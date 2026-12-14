import { Logo } from '@/components/atoms/Logo'
import { MainNav } from '@/components/organisms/MainNav'
import type {
  ProductAudience,
  ShellNavItem,
  ShellProduct,
} from '@/lib/site-shell'

import './SiteHeader.css'

export interface SiteHeaderProps {
  items: ShellNavItem[]
  demoHref: string
  productsByAudience: Record<ProductAudience, ShellProduct[]>
}

export function SiteHeader({
  items,
  demoHref,
  productsByAudience,
}: SiteHeaderProps) {
  return (
    <header className="c-site-header">
      <MainNav
        demoHref={demoHref}
        items={items}
        logo={<Logo variant="dark" />}
        productsByAudience={productsByAudience}
      />
    </header>
  )
}
