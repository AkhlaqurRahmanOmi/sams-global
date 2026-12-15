import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { MAX_BROCHURE_PDF_BYTES } from './lib/brochures/pdf'
import { getServerSideURL } from './lib/getURL'
import { AuditLog } from './payload/collections/AuditLog'
import { PreviewCards } from './payload/collections/PreviewCards'
import { ProductPreviews } from './payload/globals/ProductPreviews'
import { CrmPricing } from './payload/globals/CrmPricing'
import { BrochureFiles } from './payload/collections/BrochureFiles'
import { BrochureRequests } from './payload/collections/BrochureRequests'
import { CrmTrials } from './payload/collections/CrmTrials'
import { Brochures } from './payload/collections/Brochures'
import { Events } from './payload/collections/Events'
import { Media } from './payload/collections/Media'
import { Organisations } from './payload/collections/Organisations'
import { PlacementSlots } from './payload/collections/PlacementSlots'
import { Products } from './payload/collections/Products'
import { Registrations } from './payload/collections/Registrations'
import { Roles } from './payload/collections/Roles'
import { SitePages } from './payload/collections/SitePages'
import { Statistics } from './payload/collections/Statistics'
import { Submissions } from './payload/collections/Submissions'
import { Testimonials } from './payload/collections/Testimonials'
import { Users } from './payload/collections/Users'
import { Navigation } from './payload/globals/Navigation'
import { SiteSettings } from './payload/globals/SiteSettings'
import { applyAdminUiToCollection, applyAdminUiToGlobal } from './payload/admin/applyAdminUi'
import { ADMIN_TRANSLATIONS } from './payload/admin/translations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    // Spec 16: SAMS admin theme, sidebar, Overview, Help, confirmations.
    components: {
      providers: [
        '/payload/admin/AdminFontProvider/AdminFontProvider#AdminFontProvider',
        '/payload/admin/AdminMotionProvider/AdminMotionProvider#AdminMotionProvider',
      ],
      graphics: {
        Logo: '/payload/admin/Logo/Logo#Logo',
        Icon: '/payload/admin/Icon/Icon#Icon',
      },
      Nav: '/payload/admin/Nav/Nav#Nav',
      views: {
        dashboard: { Component: '/payload/admin/Overview/Overview#Overview' },
        help: { Component: '/payload/admin/Help/Help#Help', path: '/help', exact: true },
      },
    },
    meta: {
      titleSuffix: '— SAMS Global',
      icons: [
        { rel: 'icon', type: 'image/x-icon', url: '/favicon.ico' },
        { rel: 'icon', type: 'image/png', url: '/icon.png' },
        { rel: 'apple-touch-icon', type: 'image/png', url: '/apple-touch-icon.png' },
      ],
    },
  },
  editor: lexicalEditor(),
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    // Constitution §6: schema changes only via committed migrations, never dev push.
    push: false,
    migrationDir: path.resolve(dirname, '../migrations'),
    // Data model uses uuid keys. Fixed now while the database is empty.
    idType: 'uuid',
  }),
  // Spec 15 (#30): order and groups as AdminNav.dc.html — Homepage, Pages, Events & Insights,
  // Brochures, Enquiries, Media, Settings, Administration.
  i18n: { translations: ADMIN_TRANSLATIONS },
  collections: [
    PreviewCards,
    Statistics,
    PlacementSlots,
    SitePages,
    Products,
    Organisations,
    Testimonials,
    Events,
    Registrations,
    Brochures,
    BrochureFiles,
    BrochureRequests,
    Submissions,
    CrmTrials,
    Media,
    Users,
    Roles,
    AuditLog,
  ].map(applyAdminUiToCollection),
  globals: [ProductPreviews, CrmPricing, SiteSettings, Navigation].map(applyAdminUiToGlobal),
  upload: {
    limits: {
      fileSize: MAX_BROCHURE_PDF_BYTES,
    },
  },
  cors: [getServerSideURL()].filter(Boolean),
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        if (req.user) return true
        const secret = process.env.CRON_SECRET
        if (!secret) return false
        return req.headers.get('authorization') === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
