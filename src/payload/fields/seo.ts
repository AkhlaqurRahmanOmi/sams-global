import type { Field, GroupField, Tab } from 'payload'

export const SEO_TITLE_MAX = 70
export const SEO_DESCRIPTION_MAX = 200

/**
 * Optional search and sharing overrides (spec 14). Blank fields fall back to
 * the generated values in `src/lib/seo.ts`. Versioned with the document.
 */
export const seoGroup: GroupField = {
  name: 'seo',
  type: 'group',
  label: 'Search and sharing',
  fields: [
    {
      name: 'title',
      type: 'text',
      maxLength: SEO_TITLE_MAX,
      admin: {
        description: 'Leave blank to use the page heading. " — SAMS Global" is added for you.',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      maxLength: SEO_DESCRIPTION_MAX,
      admin: {
        description: 'About 150 characters. Leave blank to use the introduction.',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      filterOptions: {
        mimeType: { contains: 'image' },
      },
      admin: {
        description: "1200 × 630. Leave blank to use the page's own image or the site default.",
      },
    },
  ],
}

/** For collections that use tabs. */
export const seoTab: Tab = {
  label: 'Search and sharing',
  fields: [seoGroup],
}

/** For collections without tabs: shown in the sidebar. */
export const seoSidebarField: Field = {
  ...seoGroup,
  admin: {
    position: 'sidebar',
  },
}
