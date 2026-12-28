import type {
  CreatedPageContent,
  PageBlock,
  PageSection,
  PageStarterKey,
} from './types'

export const PAGE_STARTERS: ReadonlyArray<{
  key: PageStarterKey
  label: string
  help: string
}> = [
  {
    key: 'blank',
    label: 'Blank page',
    help: 'A hero and one empty full-width section. Add the sections and blocks you need.',
  },
  {
    key: 'event',
    label: 'Event',
    help: 'Introduction, agenda beside practical details and a download, speakers and a closing action.',
  },
  {
    key: 'launch',
    label: 'Product launch',
    help: 'What is new, an image beside the key points, who it is for, and actions to see more.',
  },
  {
    key: 'programme',
    label: 'Programme introduction',
    help: 'Introduce a programme, explain how it works in steps, and point people to take part.',
  },
]

function uid(prefix = 'b'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

export function newEmptyBlock(type: PageBlock['type']): PageBlock {
  const id = uid(type.slice(0, 2))
  switch (type) {
    case 'text':
      return { id, type: 'text', md: '' }
    case 'image':
      return {
        id,
        type: 'image',
        image: { mediaId: null, src: '', alt: '', decorative: false, x: 50, y: 50, zoom: 1, ratio: '3:2' },
        caption: '',
      }
    case 'button':
      return { id, type: 'button', label: '', href: '', style: 'primary' }
    case 'download':
      return {
        id,
        type: 'download',
        source: 'brochure',
        brochureSlug: '',
        title: '',
        description: '',
        url: '',
      }
    case 'agenda':
      return {
        id,
        type: 'agenda',
        title: '',
        days: [{ id: uid('d'), label: '', items: [{ id: uid('i'), time: '', title: '', detail: '' }] }],
      }
    case 'speakers':
      return {
        id,
        type: 'speakers',
        title: '',
        people: [{ id: uid('p'), name: '', role: '', organisation: '', bio: '', photo: { x: 50, y: 30 } }],
      }
    case 'statistic':
      return { id, type: 'statistic', statisticId: null, value: '', label: '', note: '' }
  }
}

/** Builds starter content matching `SAMS-canvas-build-.../project/page-builder.js` (FR-PG-2). */
export function buildStarterPage(
  starter: PageStarterKey,
  title: string,
  slug: string,
): CreatedPageContent {
  const textBlock = (md: string, ph = true): PageBlock => ({
    id: uid('tx'),
    type: 'text',
    ph,
    md,
  })
  const sec = (
    layout: PageSection['layout'],
    bg: PageSection['bg'],
    heading: string,
    col0: PageBlock[] = [],
    col1: PageBlock[] = [],
  ): PageSection => ({
    id: uid('sec'),
    layout,
    bg,
    heading,
    hidden: false,
    columns: [col0, col1],
  })

  if (starter === 'event') {
    return {
      title,
      slug,
      starter,
      hero: {
        headline: title,
        subtitle: '',
        details: '',
        primaryLabel: 'Register your place',
        primaryHref: '/contact/?type=enquiry',
        useOwnPhoto: false,
        image: { x: 50, y: 50, zoom: 1 },
      },
      sections: [
        sec('full', 'white', 'About the event', [
          textBlock('[Introduce the event: who it is for and what people will take away.]'),
        ]),
        sec(
          'main-side',
          'pale',
          'Programme',
          [
            {
              id: uid('ag'),
              type: 'agenda',
              ph: true,
              title: '',
              days: [
                {
                  id: uid('d1'),
                  label: '[Day 1 date]',
                  items: [{ id: uid('i1'), time: '[09:30]', title: '[Session title]', detail: '' }],
                },
                {
                  id: uid('d2'),
                  label: '[Day 2 date]',
                  items: [{ id: uid('i2'), time: '[09:30]', title: '[Session title]', detail: '' }],
                },
              ],
            },
          ],
          [
            textBlock('### Practical details\n[Date, venue, address, travel and accessibility.]'),
            {
              id: uid('dl'),
              type: 'download',
              ph: true,
              source: 'brochure',
              brochureSlug: '',
              title: '',
              description: '',
            },
          ],
        ),
        sec('full', 'white', 'Speakers', [
          {
            id: uid('sp'),
            type: 'speakers',
            ph: true,
            title: '',
            people: [
              {
                id: uid('p1'),
                name: '[Speaker name]',
                role: '[Role]',
                organisation: '[Organisation]',
                bio: '',
                photo: { x: 50, y: 30 },
              },
            ],
          },
        ]),
        sec('full', 'teal', '[Closing heading]', [
          textBlock('[One sentence inviting people to register.]'),
          {
            id: uid('bt'),
            type: 'button',
            ph: true,
            label: 'Register your place',
            href: '/contact/?type=enquiry',
            style: 'primary',
          },
        ]),
      ],
    }
  }

  if (starter === 'launch') {
    return {
      title,
      slug,
      starter,
      hero: {
        headline: title,
        subtitle: '',
        details: '',
        primaryLabel: 'Book a demo',
        primaryHref: '/book-a-demo/',
        useOwnPhoto: false,
        image: { x: 50, y: 50, zoom: 1 },
      },
      sections: [
        sec(
          'halves',
          'white',
          'What’s new',
          [textBlock('[Describe what is launching and why it matters.]')],
          [
            {
              id: uid('im'),
              type: 'image',
              ph: true,
              image: { mediaId: null, src: '', alt: '', x: 50, y: 50, zoom: 1, ratio: '3:2' },
              caption: '',
            },
          ],
        ),
        sec(
          'side-main',
          'pale',
          'Who it’s for',
          [
            textBlock('### At a glance\n- [Point]\n- [Point]\n- [Point]'),
            {
              id: uid('dl'),
              type: 'download',
              ph: true,
              source: 'brochure',
              brochureSlug: '',
              title: '',
              description: '',
            },
          ],
          [textBlock('[Explain how it helps institutions or agencies day to day.]')],
        ),
        sec('full', 'teal', '[Closing heading]', [
          textBlock('[One sentence inviting people to book a demo.]'),
        ]),
      ],
    }
  }

  if (starter === 'programme') {
    return {
      title,
      slug,
      starter,
      hero: {
        headline: title,
        subtitle: '',
        details: '',
        primaryLabel: 'Find out more',
        primaryHref: '',
        useOwnPhoto: false,
        image: { x: 50, y: 50, zoom: 1 },
      },
      sections: [
        sec('full', 'white', 'About the programme', [
          textBlock('[Introduce the programme and who it is for.]'),
        ]),
        sec(
          'halves',
          'pale',
          'How it works',
          [textBlock('1. [First step]\n2. [Second step]\n3. [Third step]')],
          [textBlock('### What participants get\n- [Benefit]\n- [Benefit]')],
        ),
        sec('full', 'white', '', [
          textBlock('[A closing note and next step.]'),
          {
            id: uid('bt'),
            type: 'button',
            ph: true,
            label: 'Find out more',
            href: '',
            style: 'primary',
          },
        ]),
      ],
    }
  }

  return {
    title,
    slug,
    starter: 'blank',
    hero: {
      headline: title,
      subtitle: '',
      details: '',
      useOwnPhoto: false,
      image: { x: 50, y: 50, zoom: 1 },
    },
    sections: [sec('full', 'white', '', [], [])],
  }
}
