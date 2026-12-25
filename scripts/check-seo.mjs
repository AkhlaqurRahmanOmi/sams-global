#!/usr/bin/env node
// Spec 14 Verify: checks every public route's head tags and JSON-LD against a running server.
// Usage: node scripts/check-seo.mjs [baseUrl]   (default http://localhost:3000)

const base = (process.argv[2] || 'http://localhost:3000').replace(/\/+$/, '')
const SUFFIX = ' — SAMS Global'
const EXTRA = ['/contact/?type=demo', '/events-and-insights/?tab=past']
const NOT_FOUND = ['/no-such-page/', '/products/no-such-product/']

const LOCAL_URL = /https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?/g
const isLocal = (url) => ['localhost', '127.0.0.1'].includes(new URL(url).hostname)

let failures = 0
const fail = (url, msg) => {
  failures += 1
  console.log(`  FAIL ${url}: ${msg}`)
}

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')

function meta(html, attr, key) {
  const re = new RegExp(`<meta[^>]*${attr}="${key}"[^>]*>`, 'i')
  const tag = html.match(re)?.[0]
  return tag ? decode(tag.match(/content="([^"]*)"/i)?.[1] ?? '') : null
}

function head(html) {
  return {
    title: decode(html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? ''),
    description: meta(html, 'name', 'description'),
    canonical: html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/i)?.[1] ?? null,
    robots: meta(html, 'name', 'robots'),
    ogTitle: meta(html, 'property', 'og:title'),
    ogDescription: meta(html, 'property', 'og:description'),
    ogUrl: meta(html, 'property', 'og:url'),
    ogImage: meta(html, 'property', 'og:image'),
    twitterCard: meta(html, 'name', 'twitter:card'),
    jsonld: [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map(
      (m) => m[1],
    ),
  }
}

// Absolute URL whose path is the page's own path with a trailing slash (origin comes from metadataBase).
function isCanonicalFor(value, url) {
  if (!value || !/^https?:\/\//.test(value)) return false
  const u = new URL(url)
  const want = u.pathname.endsWith('/') ? u.pathname : `${u.pathname}/`
  const got = new URL(value)
  return got.pathname === want && !got.search
}

function nestedType(pathname) {
  if (/^\/products\/[^/]+\/$/.test(pathname)) return 'product'
  if (/^\/events-and-insights\/[^/]+\/$/.test(pathname)) return 'event'
  if (/^\/brochures\/[^/]+\/$/.test(pathname)) return 'brochure'
  return null
}

async function checkPage(url) {
  const res = await fetch(url, { redirect: 'manual' })
  if (res.status !== 200) return fail(url, `status ${res.status}`)
  const html = await res.text()
  const h = head(html)
  const path = new URL(url).pathname

  // Spec 20 CF-02b: a public site must never send visitors to a local address.
  const local = isLocal(base) ? [] : [...new Set(html.match(LOCAL_URL) ?? [])]
  if (local.length) fail(url, `local address in HTML: ${local.join(', ')}`)

  if (!h.title) fail(url, 'no <title>')
  const suffixCount = h.title.split(SUFFIX).length - 1
  if (h.title !== 'SAMS Global' && suffixCount !== 1) fail(url, `title suffix ×${suffixCount}: "${h.title}"`)
  if (!h.description) fail(url, 'no meta description')
  if (!isCanonicalFor(h.canonical, url)) fail(url, `canonical ${h.canonical}`)
  if (!h.ogTitle || !h.ogDescription) fail(url, 'og:title/description missing')
  if (!isCanonicalFor(h.ogUrl, url)) fail(url, `og:url ${h.ogUrl}`)
  if (!h.ogImage || !/^https?:\/\//.test(h.ogImage)) fail(url, `og:image not absolute: ${h.ogImage}`)
  if (h.twitterCard !== 'summary_large_image') fail(url, `twitter:card ${h.twitterCard}`)

  const types = []
  for (const raw of h.jsonld) {
    try {
      types.push(JSON.parse(raw)['@type'])
    } catch {
      fail(url, 'JSON-LD does not parse')
    }
  }
  if (path === '/') {
    for (const t of ['Organization', 'WebSite']) if (!types.includes(t)) fail(url, `no ${t} JSON-LD`)
  }
  const nested = nestedType(path)
  if (nested && types.filter((t) => t === 'BreadcrumbList').length !== 1) {
    fail(url, `expected one BreadcrumbList, got ${types.filter((t) => t === 'BreadcrumbList').length}`)
  }
  if (nested === 'event' && !types.includes('Event')) fail(url, 'no Event JSON-LD')

  console.log(`  ok   ${path}${new URL(url).search}  "${h.title}"  robots=${h.robots ?? 'index'}`)
}

async function checkNotFound(path) {
  const url = `${base}${path}`
  const res = await fetch(url)
  const h = head(await res.text())
  if (res.status !== 404) fail(url, `status ${res.status}, expected 404`)
  if (!h.robots?.includes('noindex')) fail(url, 'no noindex on 404')
  console.log(`  ok   ${path}  status=${res.status}  robots=${h.robots}`)
}

const sitemapRes = await fetch(`${base}/sitemap.xml`)
const sitemap = await sitemapRes.text()
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
console.log(`sitemap.xml: ${urls.length} URLs`)
if (urls.some((u) => u.includes('/_preview/'))) fail('sitemap', 'lists /_preview/')
if (urls.some((u) => !u.endsWith('/'))) fail('sitemap', 'URL without trailing slash')

const robots = await (await fetch(`${base}/robots.txt`)).text()
console.log(`robots.txt:\n${robots.trim().replace(/^/gm, '  ')}`)

console.log('pages:')
for (const u of urls) {
  // Sitemap URLs use the configured origin; fetch them from the server under test.
  await checkPage(`${base}${new URL(u).pathname}`)
}
for (const p of EXTRA) await checkPage(`${base}${p}`)

console.log('not found:')
for (const p of NOT_FOUND) await checkNotFound(p)

console.log(failures ? `\n${failures} failure(s)` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
