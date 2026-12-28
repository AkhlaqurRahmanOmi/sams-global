import type { ProductAudience, ShellProduct } from '@/lib/site-shell'
import type { SeoOverrides } from '../seo'

export interface PublicBrochureCover {
  src: string
  width: number
  height: number
  alt: string
}

export interface PublicBrochureProduct {
  id: string
  key: string
  slug: string
  name: string
  audience: ProductAudience
  accentMain: string
}

export interface PublicBrochure {
  /** Search and sharing overrides (spec 14). */
  seo?: SeoOverrides
  id: string
  slug: string
  title: string
  featured: boolean
  description: string
  contents: string[]
  product: PublicBrochureProduct | null
  cover: PublicBrochureCover | null
  hasFile: boolean
  fileSizeBytes: number | null
  fileSizeLabel: string
  pageCount: number | null
  edition: string | null
  version: number
  sortOrder: number
}

export interface BrochuresGrouped {
  featured: PublicBrochure | null
  institutions: PublicBrochure[]
  agencies: PublicBrochure[]
  missingInstitutions: string[]
  missingAgencies: string[]
}

export function groupBrochures(
  brochures: readonly PublicBrochure[],
  productsByAudience: Record<ProductAudience, ShellProduct[]>,
): BrochuresGrouped {
  const featured = brochures.find((item) => item.featured) ?? null

  const institutions = brochures.filter((item) => item.product?.audience === 'institutions')
  const agencies = brochures.filter((item) => item.product?.audience === 'agencies')

  const coveredInstitutions = new Set(
    institutions.map((item) => item.product?.key).filter(Boolean),
  )
  const coveredAgencies = new Set(agencies.map((item) => item.product?.key).filter(Boolean))

  const missingInstitutions = productsByAudience.institutions
    .filter((product) => !coveredInstitutions.has(product.key))
    .map((product) => product.name)

  const missingAgencies = productsByAudience.agencies
    .filter((product) => !coveredAgencies.has(product.key))
    .map((product) => product.name)

  return {
    featured,
    institutions,
    agencies,
    missingInstitutions,
    missingAgencies,
  }
}

export function emptyLine(
  names: readonly string[],
  oneTemplate: string,
  manyTemplate: string,
): string | null {
  if (names.length === 0) {
    return null
  }
  if (names.length === 1) {
    return oneTemplate.replaceAll('{name}', names[0])
  }
  const joined = `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
  return manyTemplate.replaceAll('{names}', joined)
}

export function brochureMetaLine(
  brochure: Pick<PublicBrochure, 'hasFile' | 'pageCount' | 'fileSizeLabel' | 'edition'>,
): string {
  if (!brochure.hasFile) {
    return 'PDF to follow'
  }
  const parts: string[] = ['PDF']
  if (typeof brochure.pageCount === 'number' && brochure.pageCount > 0) {
    parts.push(`${brochure.pageCount} ${brochure.pageCount === 1 ? 'page' : 'pages'}`)
  }
  if (brochure.fileSizeLabel) {
    parts.push(brochure.fileSizeLabel)
  }
  if (brochure.edition) {
    parts.push(brochure.edition)
  }
  return parts.join(' · ')
}
