import {
  APIError,
  type CollectionBeforeChangeHook,
  type CollectionBeforeValidateHook,
  type CollectionConfig,
  type Condition,
} from 'payload'

import {
  normaliseDuration,
  parseYouTubeId,
  YOUTUBE_LINK_ERROR,
} from '@/lib/testimonials/youtube'

import { areaAccess, fieldAccess, hiddenUnless, publishGuardHook } from '../access/guards'
import { youtubeInfoEndpoint } from '../endpoints/youtubeInfo'
import { auditContentAfterChange, auditContentAfterDelete } from '../hooks/audit'

import {
  revalidateTestimonialsAfterChange,
  revalidateTestimonialsAfterDelete,
} from '../hooks/revalidateTag'

export const TESTIMONIAL_PUBLISH_CHECK_ERROR =
  'Confirm this testimonial (set review state to Approved) before publishing.'

export const enforceApprovedBeforePublish: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const nextStatus = data?._status ?? originalDoc?._status
  const nextReviewState = data?.reviewState ?? originalDoc?.reviewState

  if (nextStatus === 'published' && nextReviewState === 'check') {
    throw new APIError(TESTIMONIAL_PUBLISH_CHECK_ERROR, 400)
  }

  return data
}

export const COVER_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const DURATION_ERROR = 'Enter the length as minutes and seconds, for example 2:14'
export const QUOTE_REQUIRED_ERROR = 'Enter the quote'

type TestimonialData = {
  type?: string | null
  quote?: string | null
  youtubeUrl?: string | null
  youtubeId?: string | null
  duration?: string | null
  coverAlt?: string | null
  transcript?: string | null
  captionsOnYouTube?: boolean | null
  _status?: string | null
}

const isVideo: Condition = (data) => (data as TestimonialData | undefined)?.type === 'video'

/**
 * FR-TS-7 (as changed 2026-12-20): the editor pastes any YouTube link; only the video ID is stored.
 * Runs before validation so a bad link is refused on every save, drafts included.
 */
export const deriveYouTubeId: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  if (!data) return data
  const next = data as TestimonialData
  const type = next.type ?? (originalDoc as TestimonialData | undefined)?.type ?? 'quote'

  if (type !== 'video') {
    return data
  }

  if (next.youtubeUrl !== undefined) {
    const raw = (next.youtubeUrl ?? '').trim()
    if (!raw) {
      next.youtubeUrl = null
      next.youtubeId = null
    } else {
      const id = parseYouTubeId(raw)
      if (!id) throw new APIError(YOUTUBE_LINK_ERROR, 400)
      next.youtubeUrl = raw
      next.youtubeId = id
    }
  }

  if (next.duration !== undefined) {
    const raw = (next.duration ?? '').trim()
    if (!raw) {
      next.duration = null
    } else {
      const tidy = normaliseDuration(raw)
      if (!tidy) throw new APIError(DURATION_ERROR, 400)
      next.duration = tidy
    }
  }

  return data
}

/** FR-TS-8 (as changed): the items a video testimonial still needs before it can be published. */
export function videoPublishProblems(doc: TestimonialData): string[] {
  const problems: string[] = []
  if (!doc.youtubeId) problems.push('a YouTube link')
  if (!doc.coverAlt?.trim()) problems.push('alternative text for the cover image')
  if (!doc.transcript?.trim()) problems.push('a transcript')
  if (!doc.captionsOnYouTube) {
    problems.push('confirmation that captions are switched on for this video on YouTube')
  }
  return problems
}

export function videoPublishMessage(problems: readonly string[]): string {
  if (problems.length === 0) return ''
  const list =
    problems.length === 1
      ? problems[0]
      : `${problems.slice(0, -1).join(', ')} and ${problems[problems.length - 1]}`
  return `Before publishing this video testimonial, add ${list}.`
}

export const enforceVideoBeforePublish: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const merged = { ...(originalDoc ?? {}), ...(data ?? {}) } as TestimonialData
  const type = merged.type ?? 'quote'

  if (type === 'quote' && !merged.quote?.trim()) {
    throw new APIError(QUOTE_REQUIRED_ERROR, 400)
  }

  if (type === 'video' && merged._status === 'published') {
    const problems = videoPublishProblems(merged)
    if (problems.length) throw new APIError(videoPublishMessage(problems), 400)
  }

  return data
}

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  access: areaAccess('pages'),
  admin: {
    hidden: hiddenUnless('pages.edit'),
    defaultColumns: ['organisation', 'type', 'product', 'reviewState', 'archived', '_status'],
    group: 'Pages',
    components: {
      views: {
        list: {
          Component: '/payload/admin/views/TestimonialsView#TestimonialsView',
        },
        edit: {
          root: {
            Component: '/payload/admin/views/TestimonialsView#TestimonialsView',
          },
        },
      },
    },
  },
  defaultSort: 'sortOrder',
  endpoints: [youtubeInfoEndpoint],
  fields: [
    {
      name: 'type',
      type: 'select',
      defaultValue: 'quote',
      required: true,
      options: [
        { label: 'Written quote', value: 'quote' },
        { label: 'Video', value: 'video' },
      ],
    },
    {
      name: 'organisation',
      type: 'relationship',
      relationTo: 'organisations',
      required: true,
    },
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      admin: {
        description: 'Optional. Public tag reads "SAMS Global" when empty.',
      },
    },
    {
      name: 'quote',
      type: 'textarea',
      // Required for a written quote (checked in `enforceVideoBeforePublish`); optional for a video.
      admin: {
        description: 'Stored verbatim as typed (no trimming or quote-mark rewriting).',
      },
    },
    {
      name: 'speakerName',
      label: 'Speaker name',
      type: 'text',
      admin: { condition: isVideo },
    },
    {
      name: 'speakerRole',
      label: 'Speaker role',
      type: 'text',
      admin: { condition: isVideo },
    },
    {
      name: 'youtubeUrl',
      label: 'YouTube link',
      type: 'text',
      admin: {
        condition: isVideo,
        description: 'Paste the link of the video on YouTube.',
      },
    },
    {
      name: 'youtubeId',
      type: 'text',
      index: true,
      admin: {
        condition: isVideo,
        readOnly: true,
        description: 'Set from the YouTube link.',
      },
    },
    {
      name: 'duration',
      label: 'Video length',
      type: 'text',
      admin: {
        condition: isVideo,
        description: 'Optional, for example 2:14. Shown on the play button.',
      },
    },
    {
      name: 'cover',
      label: 'Cover image',
      type: 'upload',
      relationTo: 'media',
      filterOptions: {
        mimeType: { in: [...COVER_MIME_TYPES] },
      },
      admin: {
        condition: isVideo,
        description: 'Optional. When empty, the YouTube thumbnail is used.',
      },
    },
    {
      name: 'coverAlt',
      label: 'Cover image alternative text',
      type: 'text',
      admin: { condition: isVideo },
    },
    {
      name: 'transcript',
      type: 'textarea',
      admin: {
        condition: isVideo,
        description: 'Shown under the video as “Read the transcript”.',
      },
    },
    {
      name: 'captionsOnYouTube',
      label: 'Captions are switched on for this video on YouTube',
      type: 'checkbox',
      defaultValue: false,
      admin: { condition: isVideo },
    },
    {
      name: 'reviewState',
      label: 'Review state',
      type: 'select',
      defaultValue: 'check',
      options: [
        { label: 'Approved', value: 'approved' },
        { label: 'Check', value: 'check' },
      ],
      required: true,
    },
    {
      name: 'reviewNote',
      label: 'Review note',
      type: 'textarea',
      admin: {
        description: 'Internal, never shown',
      },
    },
    {
      name: 'sortOrder',
      label: 'Sort order',
      type: 'number',
      defaultValue: 0,
      required: true,
    },
    {
      name: 'archived',
      type: 'checkbox',
      defaultValue: false,
      // FR-TS-10: archive and restore need Pages publish plus testimonials.archive (Administrator only by default).
      access: {
        create: fieldAccess('pages.publish', 'testimonials.archive'),
        update: fieldAccess('pages.publish', 'testimonials.archive'),
      },
    },
  ],
  hooks: {
    beforeValidate: [deriveYouTubeId],
    beforeChange: [
      publishGuardHook(() => 'pages'),
      enforceApprovedBeforePublish,
      enforceVideoBeforePublish,
    ],
    afterChange: [revalidateTestimonialsAfterChange, auditContentAfterChange],
    afterDelete: [revalidateTestimonialsAfterDelete, auditContentAfterDelete],
  },
  versions: {
    drafts: true,
  },
}
