import type {
  CreatedPageContent,
  PageBackgroundKey,
  PageBlock,
  PageLayoutKey,
  PageSection,
  PageStarterKey,
} from './types'

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

function num(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback
}

function relObj(v: unknown): Record<string, unknown> | null {
  return v && typeof v === 'object' ? (v as Record<string, unknown>) : null
}

function relId(v: unknown): string | null {
  if (typeof v === 'string' && v.trim()) return v
  const obj = relObj(v)
  return obj && obj.id != null ? String(obj.id) : null
}

function mediaUrl(v: unknown): string {
  const obj = relObj(v)
  if (!obj || typeof obj.url !== 'string') return ''
  return obj.url.replace(/\/+$/, '')
}

function deserializeBlock(raw: unknown): PageBlock | null {
  const b = relObj(raw)
  if (!b) return null
  const id = str(b.id) || `blk-${Math.random().toString(36).slice(2, 9)}`
  const blockType = str(b.blockType)
  const ph = Boolean(b.ph)

  switch (blockType) {
    case 'text':
      return { id, type: 'text', ph, md: str(b.md) }
    case 'image': {
      const mObj = relObj(b.media)
      const url = mediaUrl(b.media) || str(b.src)
      return {
        id,
        type: 'image',
        ph,
        image: {
          mediaId: relId(b.media),
          src: url,
          alt: str(b.alt) || str(mObj?.alt),
          decorative: Boolean(b.decorative),
          x: num(b.x, 50),
          y: num(b.y, 50),
          zoom: num(b.zoom, 1),
          ratio: (str(b.ratio, '3:2') as '16:9' | '3:2' | '4:3' | '1:1' | 'auto') || '3:2',
        },
        caption: str(b.caption),
      }
    }
    case 'button':
      return {
        id,
        type: 'button',
        ph,
        label: str(b.label),
        href: str(b.href),
        style: b.style === 'secondary' ? 'secondary' : 'primary',
      }
    case 'download': {
      const brObj = relObj(b.brochure)
      return {
        id,
        type: 'download',
        ph,
        source: b.source === 'file' ? 'file' : 'brochure',
        brochureSlug: str(b.brochureSlug) || str(brObj?.slug) || '',
        title: str(b.title) || str(brObj?.title),
        description: str(b.description),
        url: str(b.url),
        fileName: str(b.fileName),
        fileSize: str(b.fileSize),
      }
    }
    case 'agenda': {
      const daysRaw = Array.isArray(b.days) ? b.days : []
      return {
        id,
        type: 'agenda',
        ph,
        title: str(b.title),
        days: daysRaw.map((d, di) => {
          const day = relObj(d) ?? {}
          const itemsRaw = Array.isArray(day.items) ? day.items : []
          return {
            id: str(day.id) || `d-${di}`,
            label: str(day.label),
            items: itemsRaw.map((it, ii) => {
              const item = relObj(it) ?? {}
              return {
                id: str(item.id) || `i-${di}-${ii}`,
                time: str(item.time),
                title: str(item.title),
                detail: str(item.detail),
              }
            }),
          }
        }),
      }
    }
    case 'speakers': {
      const peopleRaw = Array.isArray(b.people) ? b.people : []
      return {
        id,
        type: 'speakers',
        ph,
        title: str(b.title),
        people: peopleRaw.map((p, pi) => {
          const person = relObj(p) ?? {}
          return {
            id: str(person.id) || `p-${pi}`,
            name: str(person.name),
            role: str(person.role),
            organisation: str(person.organisation),
            bio: str(person.bio),
            photo: {
              mediaId: relId(person.photo),
              src: mediaUrl(person.photo) || str(person.photoSrc),
              x: num(person.photoX, 50),
              y: num(person.photoY, 30),
            },
          }
        }),
      }
    }
    case 'statistic': {
      const stObj = relObj(b.statistic)
      return {
        id,
        type: 'statistic',
        ph,
        statisticId: relId(b.statistic),
        value: str(b.value) || str(stObj?.display),
        label: str(b.label) || str(stObj?.label),
        note: str(b.note) || str(stObj?.note),
      }
    }
    default:
      return null
  }
}

export function serializeBlockToPayload(block: PageBlock): Record<string, unknown> {
  switch (block.type) {
    case 'text':
      return { id: block.id, blockType: 'text', md: block.md, ph: Boolean(block.ph) }
    case 'image':
      return {
        id: block.id,
        blockType: 'image',
        media: block.image.mediaId || null,
        src: block.image.src || '',
        alt: block.image.alt || '',
        decorative: Boolean(block.image.decorative),
        x: block.image.x ?? 50,
        y: block.image.y ?? 50,
        zoom: block.image.zoom ?? 1,
        ratio: block.image.ratio ?? '3:2',
        caption: block.caption || '',
        ph: Boolean(block.ph),
      }
    case 'button':
      return {
        id: block.id,
        blockType: 'button',
        label: block.label,
        href: block.href,
        style: block.style,
        ph: Boolean(block.ph),
      }
    case 'download':
      return {
        id: block.id,
        blockType: 'download',
        source: block.source,
        brochureSlug: block.brochureSlug || '',
        title: block.title || '',
        description: block.description || '',
        url: block.url || '',
        fileName: block.fileName || '',
        fileSize: block.fileSize || '',
        ph: Boolean(block.ph),
      }
    case 'agenda':
      return {
        id: block.id,
        blockType: 'agenda',
        title: block.title || '',
        days: block.days.map((d) => ({
          id: d.id,
          label: d.label,
          items: d.items.map((it) => ({
            id: it.id,
            time: it.time,
            title: it.title,
            detail: it.detail || '',
          })),
        })),
        ph: Boolean(block.ph),
      }
    case 'speakers':
      return {
        id: block.id,
        blockType: 'speakers',
        title: block.title || '',
        people: block.people.map((p) => ({
          id: p.id,
          name: p.name,
          role: p.role || '',
          organisation: p.organisation || '',
          bio: p.bio || '',
          photo: p.photo?.mediaId || null,
          photoSrc: p.photo?.src || '',
          photoX: p.photo?.x ?? 50,
          photoY: p.photo?.y ?? 30,
        })),
        ph: Boolean(block.ph),
      }
    case 'statistic':
      return {
        id: block.id,
        blockType: 'statistic',
        statistic: block.statisticId || null,
        value: block.value || '',
        label: block.label || '',
        note: block.note || '',
        ph: Boolean(block.ph),
      }
  }
}

export function toCreatedPageContent(rawDoc: Record<string, unknown>): CreatedPageContent {
  const heroRaw = relObj(rawDoc.hero) ?? {}
  const mediaObj = relObj(heroRaw.media)
  const sectionsRaw = Array.isArray(rawDoc.sections) ? rawDoc.sections : []

  const sections: PageSection[] = sectionsRaw.map((s, idx) => {
    const sec = relObj(s) ?? {}
    const leftRaw = Array.isArray(sec.leftBlocks) ? sec.leftBlocks : []
    const rightRaw = Array.isArray(sec.rightBlocks) ? sec.rightBlocks : []
    return {
      id: str(sec.id) || `sec-${idx}`,
      layout: (str(sec.layout, 'full') as PageLayoutKey) || 'full',
      bg: (str(sec.bg, 'white') as PageBackgroundKey) || 'white',
      heading: str(sec.heading),
      hidden: Boolean(sec.hidden),
      ...(sec.splitAt != null && Number.isFinite(Number(sec.splitAt))
        ? { splitAt: Number(sec.splitAt) }
        : {}),
      columns: [
        leftRaw.map(deserializeBlock).filter((x): x is PageBlock => x !== null),
        rightRaw.map(deserializeBlock).filter((x): x is PageBlock => x !== null),
      ],
    }
  })

  return {
    title: str(rawDoc.title),
    slug: str(rawDoc.slug),
    starter: (str(rawDoc.starter, 'blank') as PageStarterKey) || 'blank',
    hero: {
      headline: str(heroRaw.headline) || str(rawDoc.title),
      subtitle: str(heroRaw.subtitle),
      details: str(heroRaw.details),
      primaryLabel: str(heroRaw.primaryLabel),
      primaryHref: str(heroRaw.primaryHref),
      secondaryLabel: str(heroRaw.secondaryLabel),
      secondaryHref: str(heroRaw.secondaryHref),
      useOwnPhoto: Boolean(heroRaw.useOwnPhoto),
      image: {
        mediaId: relId(heroRaw.media),
        src: mediaUrl(heroRaw.media) || str(heroRaw.imageSrc),
        alt: str(heroRaw.imageAlt) || str(mediaObj?.alt),
        x: num(heroRaw.focalX, 50),
        y: num(heroRaw.focalY, 50),
        zoom: num(heroRaw.zoom, 1),
      },
    },
    sections,
  }
}

export function fromCreatedPageContent(content: CreatedPageContent): Record<string, unknown> {
  return {
    title: content.title,
    slug: content.slug,
    starter: content.starter,
    hero: {
      headline: content.hero.headline,
      subtitle: content.hero.subtitle || '',
      details: content.hero.details || '',
      primaryLabel: content.hero.primaryLabel || '',
      primaryHref: content.hero.primaryHref || '',
      secondaryLabel: content.hero.secondaryLabel || '',
      secondaryHref: content.hero.secondaryHref || '',
      useOwnPhoto: Boolean(content.hero.useOwnPhoto),
      media: content.hero.image?.mediaId || null,
      imageSrc: content.hero.image?.src || '',
      imageAlt: content.hero.image?.alt || '',
      focalX: content.hero.image?.x ?? 50,
      focalY: content.hero.image?.y ?? 50,
      zoom: content.hero.image?.zoom ?? 1,
    },
    sections: content.sections.map((s) => ({
      id: s.id,
      layout: s.layout,
      bg: s.bg,
      heading: s.heading || '',
      hidden: Boolean(s.hidden),
      splitAt: s.splitAt ?? null,
      leftBlocks: s.columns[0].map(serializeBlockToPayload),
      rightBlocks: s.columns[1].map(serializeBlockToPayload),
    })),
  }
}
