import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { JsonLd } from '@/components/atoms/JsonLd'
import { breadcrumbList, organization } from '@/lib/jsonld'

describe('JSON-LD builders', () => {
  it('builds a Schema.org BreadcrumbList with 1-based positions and resolved URLs', () => {
    const data = breadcrumbList([
      { name: 'Home', url: '/' },
      { name: 'For institutions', url: '/institutions/' },
      { name: 'SAMS Pay', url: '/products/sams-pay/' },
    ])

    expect(data['@context']).toBe('https://schema.org')
    expect(data['@type']).toBe('BreadcrumbList')
    expect(data.itemListElement).toEqual([
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'http://localhost:3000/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'For institutions',
        item: 'http://localhost:3000/institutions/',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'SAMS Pay',
        item: 'http://localhost:3000/products/sams-pay/',
      },
    ])
  })

  it('builds a Schema.org Organization with optional contact and social links', () => {
    const data = organization({
      companyName: 'SAMS Global Solutions Ltd',
      email: 'contact@samsglobal.co.uk',
      phone: '+44 (0) 114 272 5444',
      social: [
        { href: 'https://www.linkedin.com/company/sams-global/' },
        { href: 'https://www.youtube.com/@SAMSGlobalSolutions' },
      ],
    })

    expect(data).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'SAMS Global Solutions Ltd',
      url: 'http://localhost:3000/',
      email: 'contact@samsglobal.co.uk',
      telephone: '+44 (0) 114 272 5444',
      sameAs: [
        'https://www.linkedin.com/company/sams-global/',
        'https://www.youtube.com/@SAMSGlobalSolutions',
      ],
    })
  })

  it('escapes < characters in JsonLd script output', () => {
    const html = renderToStaticMarkup(
      JsonLd({ data: { name: '</script><script>alert(1)' } }),
    )

    expect(html).not.toContain('</script><script>')
    expect(html).toContain('\\u003c/script>')
  })
})
