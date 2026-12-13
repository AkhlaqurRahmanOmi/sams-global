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
import { BrochureFiles } from './payload/collections/BrochureFiles'
import { BrochureRequests } from './payload/collections/BrochureRequests'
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

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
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
    Media,
    Users,
    Roles,
    AuditLog,
  ],
  globals: [ProductPreviews, SiteSettings, Navigation],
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
