import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { MAX_BROCHURE_PDF_BYTES } from './lib/brochures/pdf'
import { samsEmailAdapter } from './lib/email/adapter'
import { getServerSideURL } from './lib/getURL'
import { AuditLog } from './payload/collections/AuditLog'
import { EmailLog } from './payload/collections/EmailLog'
import { EmailReminders } from './payload/collections/EmailReminders'
import { PreviewCards } from './payload/collections/PreviewCards'
import { ProductPreviews } from './payload/globals/ProductPreviews'
import { CrmPricing } from './payload/globals/CrmPricing'
import { BrochureFiles } from './payload/collections/BrochureFiles'
import { BrochureRequests } from './payload/collections/BrochureRequests'
import { BrochureVersions } from './payload/collections/BrochureVersions'
import { CalculatorCodes } from './payload/collections/CalculatorCodes'
import { CalculatorEnquiries } from './payload/collections/CalculatorEnquiries'
import { CrmTrials } from './payload/collections/CrmTrials'
import { Brochures } from './payload/collections/Brochures'
import { Events } from './payload/collections/Events'
import { Media } from './payload/collections/Media'
import { Organisations } from './payload/collections/Organisations'
import { Pages } from './payload/collections/Pages'
import { PlacementSlots } from './payload/collections/PlacementSlots'
import { Products } from './payload/collections/Products'
import { Registrations } from './payload/collections/Registrations'
import { Roles } from './payload/collections/Roles'
import { SitePages } from './payload/collections/SitePages'
import { Statistics } from './payload/collections/Statistics'
import { Submissions } from './payload/collections/Submissions'
import { Testimonials } from './payload/collections/Testimonials'
import { Users } from './payload/collections/Users'
import { HomepageFeature } from './payload/globals/HomepageFeature'
import { CalculatorSettings } from './payload/globals/CalculatorSettings'
import { Navigation } from './payload/globals/Navigation'
import { SiteSettings } from './payload/globals/SiteSettings'
import { TestimonialOrder } from './payload/globals/TestimonialOrder'
import { applyAdminUiToCollection, applyAdminUiToGlobal } from './payload/admin/applyAdminUi'
import { ADMIN_TRANSLATIONS } from './payload/admin/translations'
import { calculatorEndpoints } from './payload/endpoints/calculator'
import { viewAsEndpoint } from './payload/endpoints/viewAs'
import { sendDueRemindersTask } from './payload/jobs/sendDueReminders'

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
      header: ['/payload/admin/organisms/AdminHeader#AdminHeader'],
      Nav: '/payload/admin/Nav/Nav#Nav',
      views: {
        dashboard: { Component: '/payload/admin/Overview/Overview#Overview' },
        help: { Component: '/payload/admin/Help/Help#Help', path: '/help', exact: true },
        'homepage-feature': {
          Component: '/payload/admin/views/HomepageFeatureView#HomepageFeatureView',
          path: '/homepage-feature',
          exact: true,
        },
        'about-partners': {
          Component: '/payload/admin/views/AboutPartnersView#AboutPartnersView',
          path: '/about-partners',
          exact: true,
        },
        'calculator-enquiries': {
          Component: '/payload/admin/views/CalculatorEnquiriesView#CalculatorEnquiriesView',
          path: '/calculator-enquiries',
          exact: true,
        },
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
  email: samsEmailAdapter(),
  hooks: {
    afterHotReload: [
      ({ payload }) => {
        if (typeof payload.config?.email === 'function') {
          payload.email = payload.config.email({ payload })
          payload.sendEmail = (message) => payload.email.sendEmail(message)
        }
      },
    ],
  },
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
    Pages,
    Products,
    Organisations,
    Testimonials,
    Events,
    Registrations,
    EmailLog,
    EmailReminders,
    Brochures,
    BrochureFiles,
    BrochureVersions,
    BrochureRequests,
    Submissions,
    CrmTrials,
    CalculatorCodes,
    CalculatorEnquiries,
    Media,
    Users,
    Roles,
    AuditLog,
  ].map(applyAdminUiToCollection),
  globals: [
    ProductPreviews,
    HomepageFeature,
    TestimonialOrder,
    CrmPricing,
    CalculatorSettings,
    SiteSettings,
    Navigation,
  ].map(applyAdminUiToGlobal),
  endpoints: [viewAsEndpoint, ...calculatorEndpoints],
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
    tasks: [sendDueRemindersTask],
    autoRun:
      process.env.NODE_ENV === 'production'
        ? []
        : [
            {
              cron: '* * * * *',
              queue: 'email',
              limit: 10,
            },
          ],
  },
})
