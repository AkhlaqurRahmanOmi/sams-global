export type PageLayoutKey = 'full' | 'halves' | 'main-side' | 'side-main'

export type PageBackgroundKey = 'white' | 'pale' | 'teal'

export type PageStarterKey = 'blank' | 'event' | 'launch' | 'programme'

export type PageBlockType =
  | 'text'
  | 'image'
  | 'button'
  | 'download'
  | 'agenda'
  | 'speakers'
  | 'statistic'

export type PageImageData = {
  mediaId?: string | null
  src?: string
  alt?: string
  decorative?: boolean
  x?: number
  y?: number
  zoom?: number
  ratio?: '16:9' | '3:2' | '4:3' | '1:1' | 'auto'
}

export type AgendaSessionItem = {
  id: string
  time: string
  title: string
  detail?: string
}

export type AgendaDayItem = {
  id: string
  label: string
  items: AgendaSessionItem[]
}

export type SpeakerPersonItem = {
  id: string
  name: string
  role?: string
  organisation?: string
  bio?: string
  photo?: {
    mediaId?: string | null
    src?: string
    x?: number
    y?: number
  }
}

export type PageBlock =
  | {
      id: string
      type: 'text'
      ph?: boolean
      md: string
    }
  | {
      id: string
      type: 'image'
      ph?: boolean
      image: PageImageData
      caption?: string
    }
  | {
      id: string
      type: 'button'
      ph?: boolean
      label: string
      href: string
      style: 'primary' | 'secondary'
    }
  | {
      id: string
      type: 'download'
      ph?: boolean
      source: 'brochure' | 'file'
      brochureSlug?: string | null
      title?: string
      description?: string
      url?: string
      fileName?: string
      fileSize?: string
    }
  | {
      id: string
      type: 'agenda'
      ph?: boolean
      title?: string
      days: AgendaDayItem[]
    }
  | {
      id: string
      type: 'speakers'
      ph?: boolean
      title?: string
      people: SpeakerPersonItem[]
    }
  | {
      id: string
      type: 'statistic'
      ph?: boolean
      statisticId?: string | null
      value?: string
      label?: string
      note?: string
    }

export type PageSection = {
  id: string
  layout: PageLayoutKey
  bg: PageBackgroundKey
  heading?: string
  hidden?: boolean
  splitAt?: number
  columns: [PageBlock[], PageBlock[]]
}

export type PageHeroDraft = {
  headline: string
  subtitle?: string
  details?: string
  primaryLabel?: string
  primaryHref?: string
  secondaryLabel?: string
  secondaryHref?: string
  useOwnPhoto?: boolean
  image?: {
    mediaId?: string | null
    src?: string
    alt?: string
    x?: number
    y?: number
    zoom?: number
  }
}

export type ResolvedBrochureInfo = {
  slug: string
  title: string
  description?: string
  coverSrc?: string
  sizeLabel?: string
}

export type ResolvedStatInfo = {
  id: string
  value: string
  label: string
  note?: string
}

export type CreatedPageContent = {
  title: string
  slug: string
  starter: PageStarterKey
  hero: PageHeroDraft
  sections: PageSection[]
}
