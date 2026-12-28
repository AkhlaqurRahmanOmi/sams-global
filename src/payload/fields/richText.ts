import {
  BoldFeature,
  HeadingFeature,
  ItalicFeature,
  LinkFeature,
  lexicalEditor,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
} from '@payloadcms/richtext-lexical'
import type { RichTextField } from 'payload'

import { validateLexicalLinks } from '@/lib/richtext/paste'

import { validateHref } from './href'

export type RichTextFieldOptions = {
  name: string
  label?: string
  required?: boolean
  /** Enable h3 Subheading (only where drawn in the artboards). */
  subheadings?: boolean
  description?: string
  condition?: NonNullable<RichTextField['admin']>['condition']
  /** Optional collections allowed for internal links (defaults to `pages` and `events`). */
  enabledCollections?: ('site-pages' | 'products' | 'events' | 'brochures')[]
}

const DEFAULT_LINK_COLLECTIONS = ['site-pages', 'products', 'events', 'brochures'] as const

/**
 * Shared Payload Lexical editor factory (spec 19, Decision + FR-PB-10/11/12, Task B3).
 * Limited to Bold, Italic, Bulleted list, Numbered list, optional Subheading (h3), and Link
 * validated by `validateHref`.
 */
export function sharedLexicalEditor({
  subheadings = false,
  enabledCollections = [...DEFAULT_LINK_COLLECTIONS],
}: {
  subheadings?: boolean
  enabledCollections?: ('site-pages' | 'products' | 'events' | 'brochures')[]
} = {}) {
  return lexicalEditor({
    features: () => [
      ParagraphFeature(),
      BoldFeature(),
      ItalicFeature(),
      UnorderedListFeature(),
      OrderedListFeature(),
      ...(subheadings ? [HeadingFeature({ enabledHeadingSizes: ['h3'] })] : []),
      LinkFeature({
        enabledCollections,
        fields: ({ defaultFields }) =>
          defaultFields.map((field) => {
            if ('name' in field && field.name === 'url' && field.type === 'text') {
              return {
                ...field,
                validate: (val: unknown, ctx: { siblingData?: unknown }) => {
                  const sibling = ctx?.siblingData as { linkType?: string } | undefined
                  if (sibling?.linkType === 'internal') return true
                  return validateHref(val, { required: true })
                },
              }
            }
            return field
          }),
      }),
    ],
  })
}

export function richTextField({
  name,
  label,
  required = false,
  subheadings = false,
  description,
  condition,
  enabledCollections,
}: RichTextFieldOptions): RichTextField {
  return {
    name,
    ...(label ? { label } : {}),
    type: 'richText',
    required,
    editor: sharedLexicalEditor({ subheadings, enabledCollections }),
    validate: (value) => validateLexicalLinks(value),
    ...(description || condition
      ? {
          admin: {
            ...(description ? { description } : {}),
            ...(condition ? { condition } : {}),
          },
        }
      : {}),
  }
}
