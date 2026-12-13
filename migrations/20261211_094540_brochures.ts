import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_brochures_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__brochures_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "brochure_files" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "brochures_contents" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "brochures" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"product_id" uuid,
  	"featured" boolean DEFAULT false,
  	"description" varchar,
  	"cover_id" uuid,
  	"file_id" uuid,
  	"page_count" numeric,
  	"edition" varchar,
  	"version" numeric DEFAULT 1,
  	"sort_order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_brochures_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_brochures_v_version_contents" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_brochures_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_product_id" uuid,
  	"version_featured" boolean DEFAULT false,
  	"version_description" varchar,
  	"version_cover_id" uuid,
  	"version_file_id" uuid,
  	"version_page_count" numeric,
  	"version_edition" varchar,
  	"version_version" numeric DEFAULT 1,
  	"version_sort_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__brochures_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "brochure_requests" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"brochure_id" uuid NOT NULL,
  	"slug" varchar NOT NULL,
  	"version" numeric DEFAULT 1 NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"organisation" varchar NOT NULL,
  	"ip_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  DROP INDEX "ipHash_createdAt_1_idx";
  ALTER TABLE "site_pages" ADD COLUMN "brochures_featured_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "brochures_groups_institutions_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "brochures_groups_institutions_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "brochures_groups_agencies_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "brochures_groups_agencies_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "brochures_empty_one" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "brochures_empty_many" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "brochures_form_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "brochures_form_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "brochures_submit_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "brochures_privacy_note" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "brochures_success_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "brochures_success_text" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "brochures_no_file_text" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_brochures_featured_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_brochures_groups_institutions_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_brochures_groups_institutions_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_brochures_groups_agencies_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_brochures_groups_agencies_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_brochures_empty_one" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_brochures_empty_many" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_brochures_form_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_brochures_form_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_brochures_submit_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_brochures_privacy_note" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_brochures_success_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_brochures_success_text" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_brochures_no_file_text" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "brochure_files_id" uuid;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "brochures_id" uuid;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "brochure_requests_id" uuid;
  ALTER TABLE "brochures_contents" ADD CONSTRAINT "brochures_contents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."brochures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "brochures" ADD CONSTRAINT "brochures_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "brochures" ADD CONSTRAINT "brochures_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "brochures" ADD CONSTRAINT "brochures_file_id_brochure_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."brochure_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_brochures_v_version_contents" ADD CONSTRAINT "_brochures_v_version_contents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_brochures_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_brochures_v" ADD CONSTRAINT "_brochures_v_parent_id_brochures_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."brochures"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_brochures_v" ADD CONSTRAINT "_brochures_v_version_product_id_products_id_fk" FOREIGN KEY ("version_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_brochures_v" ADD CONSTRAINT "_brochures_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_brochures_v" ADD CONSTRAINT "_brochures_v_version_file_id_brochure_files_id_fk" FOREIGN KEY ("version_file_id") REFERENCES "public"."brochure_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "brochure_requests" ADD CONSTRAINT "brochure_requests_brochure_id_brochures_id_fk" FOREIGN KEY ("brochure_id") REFERENCES "public"."brochures"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "brochure_files_updated_at_idx" ON "brochure_files" USING btree ("updated_at");
  CREATE INDEX "brochure_files_created_at_idx" ON "brochure_files" USING btree ("created_at");
  CREATE UNIQUE INDEX "brochure_files_filename_idx" ON "brochure_files" USING btree ("filename");
  CREATE INDEX "brochures_contents_order_idx" ON "brochures_contents" USING btree ("_order");
  CREATE INDEX "brochures_contents_parent_id_idx" ON "brochures_contents" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "brochures_slug_idx" ON "brochures" USING btree ("slug");
  CREATE INDEX "brochures_product_idx" ON "brochures" USING btree ("product_id");
  CREATE INDEX "brochures_cover_idx" ON "brochures" USING btree ("cover_id");
  CREATE INDEX "brochures_file_idx" ON "brochures" USING btree ("file_id");
  CREATE INDEX "brochures_updated_at_idx" ON "brochures" USING btree ("updated_at");
  CREATE INDEX "brochures_created_at_idx" ON "brochures" USING btree ("created_at");
  CREATE INDEX "brochures__status_idx" ON "brochures" USING btree ("_status");
  CREATE INDEX "_brochures_v_version_contents_order_idx" ON "_brochures_v_version_contents" USING btree ("_order");
  CREATE INDEX "_brochures_v_version_contents_parent_id_idx" ON "_brochures_v_version_contents" USING btree ("_parent_id");
  CREATE INDEX "_brochures_v_parent_idx" ON "_brochures_v" USING btree ("parent_id");
  CREATE INDEX "_brochures_v_version_version_slug_idx" ON "_brochures_v" USING btree ("version_slug");
  CREATE INDEX "_brochures_v_version_version_product_idx" ON "_brochures_v" USING btree ("version_product_id");
  CREATE INDEX "_brochures_v_version_version_cover_idx" ON "_brochures_v" USING btree ("version_cover_id");
  CREATE INDEX "_brochures_v_version_version_file_idx" ON "_brochures_v" USING btree ("version_file_id");
  CREATE INDEX "_brochures_v_version_version_updated_at_idx" ON "_brochures_v" USING btree ("version_updated_at");
  CREATE INDEX "_brochures_v_version_version_created_at_idx" ON "_brochures_v" USING btree ("version_created_at");
  CREATE INDEX "_brochures_v_version_version__status_idx" ON "_brochures_v" USING btree ("version__status");
  CREATE INDEX "_brochures_v_created_at_idx" ON "_brochures_v" USING btree ("created_at");
  CREATE INDEX "_brochures_v_updated_at_idx" ON "_brochures_v" USING btree ("updated_at");
  CREATE INDEX "_brochures_v_latest_idx" ON "_brochures_v" USING btree ("latest");
  CREATE INDEX "brochure_requests_brochure_idx" ON "brochure_requests" USING btree ("brochure_id");
  CREATE INDEX "brochure_requests_ip_hash_idx" ON "brochure_requests" USING btree ("ip_hash");
  CREATE INDEX "brochure_requests_updated_at_idx" ON "brochure_requests" USING btree ("updated_at");
  CREATE INDEX "brochure_requests_created_at_idx" ON "brochure_requests" USING btree ("created_at");
  CREATE INDEX "ipHash_createdAt_1_idx" ON "brochure_requests" USING btree ("ip_hash","created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_brochure_files_fk" FOREIGN KEY ("brochure_files_id") REFERENCES "public"."brochure_files"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_brochures_fk" FOREIGN KEY ("brochures_id") REFERENCES "public"."brochures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_brochure_requests_fk" FOREIGN KEY ("brochure_requests_id") REFERENCES "public"."brochure_requests"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "ipHash_createdAt_2_idx" ON "submissions" USING btree ("ip_hash","created_at");
  CREATE INDEX "payload_locked_documents_rels_brochure_files_id_idx" ON "payload_locked_documents_rels" USING btree ("brochure_files_id");
  CREATE INDEX "payload_locked_documents_rels_brochures_id_idx" ON "payload_locked_documents_rels" USING btree ("brochures_id");
  CREATE INDEX "payload_locked_documents_rels_brochure_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("brochure_requests_id");`)

  req.context = req.context || {}
  const prevDisableRevalidate = req.context.disableRevalidate
  req.context.disableRevalidate = true

  try {
    const productsRes = await payload.find({
      collection: 'products',
      depth: 0,
      limit: 20,
      req,
    })
    const productIdByKey = new Map<string, string>()
    for (const product of productsRes.docs) {
      if (product.key) {
        productIdByKey.set(product.key, product.id)
      }
    }

    const existingBrochures = await payload.find({
      collection: 'brochures',
      depth: 0,
      draft: true,
      limit: 1,
      req,
    })

    if (existingBrochures.totalDocs === 0) {
      const brochuresSeed: Array<{
        slug: string
        productKey?: string
        featured: boolean
        title: string
        description: string
        contents: string[]
        pageCount: number
        edition: string
        sortOrder: number
      }> = [
        {
          slug: 'sams-global',
          featured: true,
          title: 'SAMS Global Business Brochure',
          description:
            'Who we are, how we work and what each of our four products does, with examples from universities and agencies using them.',
          contents: [
            'Our company, vision and credibility',
            'Our approach, services and promise',
            'Our team and development partners',
            'Our products: SAMS Pay, SAMS Manage, SAMS Planner and SAMS CRM',
          ],
          pageCount: 15,
          edition: '2025 edition',
          sortOrder: 10,
        },
        {
          slug: 'sams-pay',
          productKey: 'pay',
          featured: false,
          title: 'SAMS Pay brochure',
          description:
            'How SAMS Pay collects agent claims, checks them against enrolment data and routes them for approval, with the agent portal, security, implementation timeline and FAQs.',
          contents: [
            'How a claim moves through SAMS Pay, from intake to purchase order',
            'Verification and common exceptions',
            'The institution-branded agent portal',
            'Data security, implementation and commercial terms',
            'Frequently asked questions',
          ],
          pageCount: 15,
          edition: 'Product brochure',
          sortOrder: 20,
        },
        {
          slug: 'sams-manage',
          productKey: 'manage',
          featured: false,
          title: 'SAMS Manage 2.0 brochure',
          description:
            'Agent management and governance for institutions: agency records, due diligence, agreements and reviews in one workspace, with an invited Agent Portal. Version 2.0, anticipated release February 2027.',
          contents: [
            'The agency lifecycle, from prospective agency to renewal',
            'Due diligence: from evidence to decision',
            'Contracts, reviews and the Agent Portal',
            'Oversight across teams, and getting started',
          ],
          pageCount: 12,
          edition: 'Version 2.0',
          sortOrder: 30,
        },
        {
          slug: 'sams-planner',
          productKey: 'planner',
          featured: false,
          title: 'SAMS Planner brochure',
          description:
            'Plan recruitment trips, events and agent visits, manage approvals and budgets, and capture market intelligence so you can see what recruitment activity costs and delivers.',
          contents: [
            'The challenge, and what SAMS Planner delivers',
            'Activity planning, approvals and travel risk',
            'Budgets, cost of acquisition and post-activity reporting',
            'Platform, security and who uses it',
          ],
          pageCount: 14,
          edition: 'Product brochure',
          sortOrder: 40,
        },
        {
          slug: 'sams-crm',
          productKey: 'crm',
          featured: false,
          title: 'SAMS CRM brochure',
          description:
            'Lead and application management, sub-agent and student portals, events, visa tracking and email campaigns for recruitment agencies, with support, onboarding and pricing.',
          contents: [
            'Key features and benefits',
            'Data security and support',
            'How onboarding works',
            'Plans and pricing',
          ],
          pageCount: 16,
          edition: '2025 edition',
          sortOrder: 50,
        },
      ]

      for (const item of brochuresSeed) {
        const productId = item.productKey ? productIdByKey.get(item.productKey) : undefined
        await payload.create({
          collection: 'brochures',
          data: {
            slug: item.slug,
            ...(productId ? { product: productId } : {}),
            featured: item.featured,
            title: item.title,
            description: item.description,
            contents: item.contents.map((text) => ({ text })),
            pageCount: item.pageCount,
            edition: item.edition,
            version: 1,
            sortOrder: item.sortOrder,
            _status: 'published',
          },
          context: { disableRevalidate: true, clearingFeatured: true },
          req,
        })
      }
    }

    const eventsPageRes = await payload.find({
      collection: 'site-pages',
      depth: 0,
      limit: 1,
      where: {
        key: {
          equals: 'events',
        },
      },
      req,
    })

    const eventsDoc = eventsPageRes.docs[0]
    if (eventsDoc) {
      await payload.update({
        collection: 'site-pages',
        id: eventsDoc.id,
        data: {
          events: {
            tabs: {
              upcoming: {
                label: 'Upcoming events',
                shortLabel: 'Upcoming',
                heading: 'Upcoming events',
                intro: '',
                empty:
                  'No events are scheduled right now. New dates, including webinars, appear here as soon as they are confirmed.',
              },
              past: {
                label: 'Past events',
                shortLabel: 'Past events',
                heading: 'Past events',
                intro:
                  'Conferences, Live Labs, roundtables and events we attended, with write-ups.',
                empty: 'No past events yet.',
              },
              webinars: {
                label: 'Webinars',
                shortLabel: 'Webinars',
                heading: 'Webinars',
                intro:
                  'Past webinars, newest first, with write-ups and recordings where available.',
                empty:
                  'No past webinars yet. Upcoming webinars are listed under Upcoming events.',
              },
              articles: {
                label: 'Articles',
                shortLabel: 'Articles',
                heading: 'Articles',
                intro: 'Articles on international recruitment and agent management.',
                empty: 'No articles yet.',
              },
            },
            emptyCta: 'Ask about upcoming events',
          },
          _status: 'published',
        },
        context: { disableRevalidate: true },
        req,
      })
    }

    const brochuresPageRes = await payload.find({
      collection: 'site-pages',
      depth: 0,
      limit: 1,
      where: {
        key: {
          equals: 'brochures',
        },
      },
      req,
    })

    const brochuresDoc = brochuresPageRes.docs[0]
    if (brochuresDoc) {
      await payload.update({
        collection: 'site-pages',
        id: brochuresDoc.id,
        data: {
          brochures: {
            featuredLabel: 'Featured',
            groups: {
              institutions: {
                heading: 'For institutions',
                intro: 'SAMS Pay, SAMS Manage and SAMS Planner for universities and colleges.',
              },
              agencies: {
                heading: 'For agencies',
                intro: 'SAMS CRM for education agencies and their counsellors.',
              },
            },
            emptyOne:
              'The {name} brochure is on its way. In the meantime, the SAMS Global brochure covers it.',
            emptyMany:
              'Brochures for {names} are on their way. In the meantime, the SAMS Global brochure covers all of them.',
            formHeading: 'Download the brochure',
            formIntro: 'Tell us who you are and the PDF is yours straight away. All fields are required.',
            submitLabel: 'Get the brochure',
            privacyNote:
              'We’ll use these details to record your download and may follow up about SAMS. You can opt out at any time.',
            successHeading: 'Your brochure is ready',
            successText:
              'Download it below. We’ve also noted your request so the team can follow up if you’d like a demo.',
            noFileText:
              'This brochure PDF is currently being finalised. Tell us what you need and our team will send it directly.',
          },
          _status: 'published',
        },
        context: { disableRevalidate: true },
        req,
      })
    }
  } finally {
    if (req.context) {
      req.context.disableRevalidate = prevDisableRevalidate
    }
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "brochure_files" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "brochures_contents" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "brochures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_brochures_v_version_contents" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_brochures_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "brochure_requests" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "brochure_files" CASCADE;
  DROP TABLE "brochures_contents" CASCADE;
  DROP TABLE "brochures" CASCADE;
  DROP TABLE "_brochures_v_version_contents" CASCADE;
  DROP TABLE "_brochures_v" CASCADE;
  DROP TABLE "brochure_requests" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_brochure_files_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_brochures_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_brochure_requests_fk";
  
  DROP INDEX "ipHash_createdAt_2_idx";
  DROP INDEX "payload_locked_documents_rels_brochure_files_id_idx";
  DROP INDEX "payload_locked_documents_rels_brochures_id_idx";
  DROP INDEX "payload_locked_documents_rels_brochure_requests_id_idx";
  CREATE INDEX "ipHash_createdAt_1_idx" ON "submissions" USING btree ("ip_hash","created_at");
  ALTER TABLE "site_pages" DROP COLUMN "brochures_featured_label";
  ALTER TABLE "site_pages" DROP COLUMN "brochures_groups_institutions_heading";
  ALTER TABLE "site_pages" DROP COLUMN "brochures_groups_institutions_intro";
  ALTER TABLE "site_pages" DROP COLUMN "brochures_groups_agencies_heading";
  ALTER TABLE "site_pages" DROP COLUMN "brochures_groups_agencies_intro";
  ALTER TABLE "site_pages" DROP COLUMN "brochures_empty_one";
  ALTER TABLE "site_pages" DROP COLUMN "brochures_empty_many";
  ALTER TABLE "site_pages" DROP COLUMN "brochures_form_heading";
  ALTER TABLE "site_pages" DROP COLUMN "brochures_form_intro";
  ALTER TABLE "site_pages" DROP COLUMN "brochures_submit_label";
  ALTER TABLE "site_pages" DROP COLUMN "brochures_privacy_note";
  ALTER TABLE "site_pages" DROP COLUMN "brochures_success_heading";
  ALTER TABLE "site_pages" DROP COLUMN "brochures_success_text";
  ALTER TABLE "site_pages" DROP COLUMN "brochures_no_file_text";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_brochures_featured_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_brochures_groups_institutions_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_brochures_groups_institutions_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_brochures_groups_agencies_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_brochures_groups_agencies_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_brochures_empty_one";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_brochures_empty_many";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_brochures_form_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_brochures_form_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_brochures_submit_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_brochures_privacy_note";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_brochures_success_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_brochures_success_text";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_brochures_no_file_text";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "brochure_files_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "brochures_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "brochure_requests_id";
  DROP TYPE "public"."enum_brochures_status";
  DROP TYPE "public"."enum__brochures_v_version_status";`)
}
