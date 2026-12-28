import { validateHref } from '@/payload/fields/href'
import type { Media, Organisation } from '@/payload-types'

export type OrganisationKind = 'university' | 'agency' | 'sector-body'

export interface PublicOrganisationLogo {
  src: string
  width: number
  height: number
  alt: string
}

export interface PublicOrganisation {
  id: string
  name: string
  kind: OrganisationKind
  logo: PublicOrganisationLogo | null
  website: string | null
  description: string | null
}

function trimOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function resolveLogo(
  doc: Pick<Organisation, 'name' | 'logo' | 'logoRightsConfirmed'>,
): PublicOrganisationLogo | null {
  if (!doc.logoRightsConfirmed) {
    return null
  }

  const media: string | Media | null | undefined = doc.logo
  if (!media || typeof media === 'string' || !media.url) {
    return null
  }

  return {
    src: media.url.replace(/\/+$/, ''),
    width: typeof media.width === 'number' && media.width > 0 ? media.width : 255,
    height: typeof media.height === 'number' && media.height > 0 ? media.height : 100,
    alt: trimOrNull(media.alt) ?? doc.name,
  }
}

/**
 * Maps a Payload Organisation record to its public representation.
 * Enforces Q-9: a logo renders only when `logoRightsConfirmed` is true and a media file exists.
 */
export function toPublicOrganisation(
  doc: Pick<
    Organisation,
    'id' | 'name' | 'kind' | 'logo' | 'logoRightsConfirmed' | 'website' | 'description'
  >,
): PublicOrganisation {
  const rawWebsite = trimOrNull(doc.website)
  const website = rawWebsite && validateHref(rawWebsite, { required: true }) === true ? rawWebsite : null

  return {
    id: doc.id,
    name: doc.name,
    kind: doc.kind,
    logo: resolveLogo(doc),
    website,
    description: trimOrNull(doc.description),
  }
}
