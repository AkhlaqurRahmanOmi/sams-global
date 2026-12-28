import Link from 'next/link'
import { Fragment } from 'react'

import { Logo } from '@/components/atoms/Logo'
import { TextLink } from '@/components/atoms/TextLink'
import type {
  ProductAudience,
  ShellFooterColumn,
  ShellLegalLink,
  ShellProduct,
  ShellSiteSettings,
} from '@/lib/site-shell'

import './SiteFooter.css'

export interface SiteFooterProps {
  settings: ShellSiteSettings
  columns: ShellFooterColumn[]
  legal: ShellLegalLink[]
  productsByAudience: Record<ProductAudience, ShellProduct[]>
}

export function SiteFooter({ settings, columns, legal, productsByAudience }: SiteFooterProps) {
  const renderedColumns: Array<{
    id: string
    heading: string
    headingHref: string | null
    links: Array<{ id: string; label: string; href: string }>
  }> = columns.map((column) => {
    const productLinks =
      column.productAudience !== 'none'
        ? [...productsByAudience[column.productAudience]]
            .sort((a, b) => a.footerOrder - b.footerOrder)
            .map((product) => ({
              id: `product-${product.id}`,
              label: product.name,
              href: product.href,
            }))
        : []

    return {
      id: column.id,
      heading: column.heading,
      headingHref: column.headingHref,
      links: [...productLinks, ...column.links],
    }
  })

  if (legal.length > 0) {
    renderedColumns.push({
      id: 'legal',
      heading: 'Legal',
      headingHref: null,
      links: legal,
    })
  }

  return (
    <footer className="c-site-footer">
      <div className="c-site-footer__inner">
        <div className="c-site-footer__brand">
          <Logo size="footer" variant="light" />
          <p className="c-site-footer__meta">
            {settings.companyName}
            {settings.addressLines.map((line, idx) => (
              <Fragment key={`${line}-${idx}`}>
                <br />
                {line}
              </Fragment>
            ))}
            {settings.registration ? (
              <>
                <br />
                {settings.registration}
              </>
            ) : null}
          </p>
          <p className="c-site-footer__contact">
            <TextLink
              className="c-site-footer__link"
              href={`mailto:${settings.email}`}
              variant="inverse"
            >
              {settings.email}
            </TextLink>
            <TextLink className="c-site-footer__link" href={settings.phoneHref} variant="inverse">
              {settings.phone}
            </TextLink>
          </p>
        </div>

        <div className="c-site-footer__columns">
          {renderedColumns.map((column) => (
            <div className="c-site-footer__column" key={column.id}>
              {column.headingHref ? (
                <TextLink
                  className="c-site-footer__heading"
                  href={column.headingHref}
                  variant="inverse"
                >
                  {column.heading}
                </TextLink>
              ) : (
                <span className="c-site-footer__heading">{column.heading}</span>
              )}

              {column.links.map((link) => (
                <TextLink
                  className="c-site-footer__link"
                  href={link.href}
                  key={link.id}
                  variant="inverse-muted"
                >
                  {link.label}
                </TextLink>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="c-site-footer__bottom">
        <p className="c-site-footer__copyright">
          © {settings.companyName} ·{' '}
          <Link className="c-site-footer__admin" href="/admin" prefetch={false}>
            Admin
          </Link>
        </p>
        <div className="c-site-footer__social">
          {settings.social.map((item) => (
            <TextLink
              className="c-site-footer__link"
              external
              href={item.href}
              key={item.id}
              variant="inverse-muted"
            >
              {item.label}
            </TextLink>
          ))}
        </div>
      </div>
    </footer>
  )
}
