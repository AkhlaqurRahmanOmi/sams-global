import { describe, expect, it } from 'vitest'

import { website } from '@/lib/jsonld'
import { buildRobots } from '@/lib/robots'
import {
  buildMetadata,
  canonicalPath,
  DEFAULT_DESCRIPTION,
  FALLBACK_SHARE_IMAGE,
  fullTitle,
  isIndexable,
  mediaToSeoImage,
  resolveSeo,
  serializeSeo,
  type SeoImage,
} from '@/lib/seo'
import { STATIC_ROUTES, toSitemap } from '@/lib/sitemap-data'
import type { Media } from '@/payload-types'

const own: SeoImage = { url: '/api/media/file/hero.webp', width: 1600, height: 900, alt: 'Hero' }
const seoImage: SeoImage = { url: '/api/media/file/og.webp', width: 1200, height: 630, alt: 'OG' }
const siteImage: SeoImage = { url: '/api/media/file/site.webp', width: 1200, height: 630, alt: 'Site' }

describe('canonicalPath', () => {
  it('always has one leading and one trailing slash and drops query and hash', () => {
    expect(canonicalPath('/')).toBe('/')
    expect(canonicalPath('')).toBe('/')
    expect(canonicalPath('/contact')).toBe('/contact/')
    expect(canonicalPath('/contact/?type=demo&product=sams-pay')).toBe('/contact/')
    expect(canonicalPath('/events-and-insights?tab=past')).toBe('/events-and-insights/')
    expect(canonicalPath('products/sams-pay#how')).toBe('/products/sams-pay/')
    expect(canonicalPath('//about//')).toBe('/about/')
  })
})

describe('fullTitle', () => {
  it('adds the site suffix exactly once', () => {
    expect(fullTitle('About us')).toBe('About us — SAMS Global')
    expect(fullTitle('About us — SAMS Global')).toBe('About us — SAMS Global')
    expect(fullTitle('SAMS Global')).toBe('SAMS Global')
    expect(fullTitle('  ')).toBe('SAMS Global')
  })
})

describe('resolveSeo fallback order', () => {
  const base = { path: '/about/', title: 'About us', description: 'Generated intro', image: own }

  it('uses SEO overrides first', () => {
    const r = resolveSeo({
      ...base,
      seo: { title: 'Custom title', description: 'Custom description', image: seoImage },
      defaults: { description: 'Site default', image: siteImage },
    })
    expect(r).toEqual({
      title: 'Custom title — SAMS Global',
      description: 'Custom description',
      image: seoImage,
    })
  })

  it('falls back to the generated values when overrides are blank', () => {
    const r = resolveSeo({
      ...base,
      seo: { title: null, description: null, image: null },
      defaults: { description: 'Site default', image: siteImage },
    })
    expect(r).toEqual({ title: 'About us — SAMS Global', description: 'Generated intro', image: own })
  })

  it('then to the site defaults', () => {
    const r = resolveSeo({
      path: '/about/',
      title: 'About us',
      description: '  ',
      defaults: { description: 'Site default', image: siteImage },
    })
    expect(r.description).toBe('Site default')
    expect(r.image).toBe(siteImage)
  })

  it('then to the code constants', () => {
    const r = resolveSeo({ path: '/about/', title: 'About us' })
    expect(r.description).toBe(DEFAULT_DESCRIPTION)
    expect(r.image).toBe(FALLBACK_SHARE_IMAGE)
  })
})

describe('serializeSeo and mediaToSeoImage', () => {
  it('treats blank strings as unset', () => {
    expect(serializeSeo({ title: ' ', description: '', image: null }, 'x')).toEqual({
      title: null,
      description: null,
      image: null,
    })
    expect(serializeSeo(undefined, 'x').title).toBeNull()
  })

  it('prefers the og size and falls back to the original', () => {
    const withOg = {
      url: '/api/media/file/a.webp',
      width: 2000,
      height: 1000,
      alt: '',
      sizes: { og: { url: '/api/media/file/a-1200x630.webp', width: 1200, height: 630 } },
    } as unknown as Media
    expect(mediaToSeoImage(withOg, 'Fallback alt')).toEqual({
      url: '/api/media/file/a-1200x630.webp',
      width: 1200,
      height: 630,
      alt: 'Fallback alt',
    })

    const noOg = { url: '/api/media/file/b.webp', width: 800, height: 600, alt: 'B' } as Media
    expect(mediaToSeoImage(noOg, 'x')).toEqual({
      url: '/api/media/file/b.webp',
      width: 800,
      height: 600,
      alt: 'B',
    })
    expect(mediaToSeoImage('an-unpopulated-id', 'x')).toBeNull()
  })
})

describe('buildMetadata', () => {
  it('sets title, description, canonical, Open Graph and Twitter', () => {
    const m = buildMetadata({
      path: '/contact/?type=demo',
      title: 'Book a demo',
      description: 'Intro',
      image: own,
    })

    expect(m.title).toEqual({ absolute: 'Book a demo — SAMS Global' })
    expect(m.description).toBe('Intro')
    expect(m.alternates?.canonical).toBe('/contact/')
    expect(m.openGraph).toMatchObject({
      title: 'Book a demo — SAMS Global',
      description: 'Intro',
      url: '/contact/',
      siteName: 'SAMS Global',
      locale: 'en_GB',
      type: 'website',
      images: [{ url: own.url, width: 1600, height: 900, alt: 'Hero' }],
    })
    expect(m.twitter).toMatchObject({ card: 'summary_large_image', images: [own.url] })
    expect(m.robots).toBeUndefined()
  })

  it('adds robots noindex only when asked', () => {
    expect(buildMetadata({ path: '/x/', title: 'X', noindex: true }).robots).toEqual({
      index: false,
      follow: false,
    })
  })
})

describe('indexing flag and robots.txt', () => {
  it('is off unless SITE_INDEXABLE is exactly "true"', () => {
    expect(isIndexable({})).toBe(false)
    expect(isIndexable({ SITE_INDEXABLE: 'false' })).toBe(false)
    expect(isIndexable({ SITE_INDEXABLE: '1' })).toBe(false)
    expect(isIndexable({ SITE_INDEXABLE: 'true' })).toBe(true)
  })

  it('disallows everything without the flag', () => {
    expect(buildRobots('https://example.test', false)).toEqual({
      rules: { userAgent: '*', disallow: '/' },
    })
  })

  it('allows the site and names the sitemap with the flag', () => {
    expect(buildRobots('https://example.test/', true)).toEqual({
      rules: { userAgent: '*', allow: '/', disallow: ['/admin/', '/api/', '/_preview/'] },
      sitemap: 'https://example.test/sitemap.xml',
    })
  })
})

describe('sitemap', () => {
  it('lists built-in, legal and CMS routes with trailing slashes, once each', () => {
    const map = toSitemap('https://example.test/', [
      { path: '/products/sams-pay', updatedAt: '2026-12-01T10:00:00.000Z' },
      { path: '/products/sams-pay/', updatedAt: '2026-12-01T10:00:00.000Z' },
      { path: '/events-and-insights/beyond-compliance/', updatedAt: null },
    ])
    const urls = map.map((entry) => entry.url)

    expect(urls).toContain('https://example.test/')
    expect(urls).toContain('https://example.test/privacy-policy/')
    expect(urls.filter((u) => u.endsWith('/products/sams-pay/'))).toHaveLength(1)
    expect(urls.every((u) => u.endsWith('/'))).toBe(true)
    expect(urls.some((u) => u.includes('_preview'))).toBe(false)
    expect(map.length).toBe(STATIC_ROUTES.length + 4 + 2)
    expect(map.find((e) => e.url.endsWith('/sams-pay/'))?.lastModified).toEqual(
      new Date('2026-12-01T10:00:00.000Z'),
    )
  })
})

describe('WebSite JSON-LD', () => {
  it('names the site and its home URL', () => {
    expect(website('SAMS Global')).toEqual({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'SAMS Global',
      url: 'http://localhost:3000/',
      inLanguage: 'en-GB',
    })
  })
})
