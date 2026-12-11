import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_pages_key" AS ENUM('home', 'institutions', 'agencies', 'pay', 'manage', 'planner', 'crm', 'programme', 'about', 'events', 'brochures', 'contact');
  CREATE TYPE "public"."enum_site_pages_hero_layout" AS ENUM('wide', 'narrow');
  CREATE TYPE "public"."enum_site_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__site_pages_v_version_key" AS ENUM('home', 'institutions', 'agencies', 'pay', 'manage', 'planner', 'crm', 'programme', 'about', 'events', 'brochures', 'contact');
  CREATE TYPE "public"."enum__site_pages_v_version_hero_layout" AS ENUM('wide', 'narrow');
  CREATE TYPE "public"."enum__site_pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "site_pages" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"key" "enum_site_pages_key",
  	"name" varchar,
  	"route" varchar,
  	"hero_eyebrow" varchar,
  	"hero_headline" varchar,
  	"hero_intro" varchar,
  	"hero_primary_label" varchar,
  	"hero_primary_href" varchar,
  	"hero_secondary_label" varchar,
  	"hero_secondary_href" varchar,
  	"hero_image_id" uuid,
  	"hero_phone_image_id" uuid,
  	"hero_crop_x" numeric DEFAULT 50,
  	"hero_crop_y" numeric DEFAULT 50,
  	"hero_crop_zoom" numeric DEFAULT 1,
  	"hero_note" varchar,
  	"hero_layout" "enum_site_pages_hero_layout" DEFAULT 'wide',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_site_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_site_pages_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_key" "enum__site_pages_v_version_key",
  	"version_name" varchar,
  	"version_route" varchar,
  	"version_hero_eyebrow" varchar,
  	"version_hero_headline" varchar,
  	"version_hero_intro" varchar,
  	"version_hero_primary_label" varchar,
  	"version_hero_primary_href" varchar,
  	"version_hero_secondary_label" varchar,
  	"version_hero_secondary_href" varchar,
  	"version_hero_image_id" uuid,
  	"version_hero_phone_image_id" uuid,
  	"version_hero_crop_x" numeric DEFAULT 50,
  	"version_hero_crop_y" numeric DEFAULT 50,
  	"version_hero_crop_zoom" numeric DEFAULT 1,
  	"version_hero_note" varchar,
  	"version_hero_layout" "enum__site_pages_v_version_hero_layout" DEFAULT 'wide',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__site_pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "site_pages_id" uuid;
  ALTER TABLE "site_pages" ADD CONSTRAINT "site_pages_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages" ADD CONSTRAINT "site_pages_hero_phone_image_id_media_id_fk" FOREIGN KEY ("hero_phone_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v" ADD CONSTRAINT "_site_pages_v_parent_id_site_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v" ADD CONSTRAINT "_site_pages_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v" ADD CONSTRAINT "_site_pages_v_version_hero_phone_image_id_media_id_fk" FOREIGN KEY ("version_hero_phone_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "site_pages_key_idx" ON "site_pages" USING btree ("key");
  CREATE INDEX "site_pages_hero_hero_image_idx" ON "site_pages" USING btree ("hero_image_id");
  CREATE INDEX "site_pages_hero_hero_phone_image_idx" ON "site_pages" USING btree ("hero_phone_image_id");
  CREATE INDEX "site_pages_updated_at_idx" ON "site_pages" USING btree ("updated_at");
  CREATE INDEX "site_pages_created_at_idx" ON "site_pages" USING btree ("created_at");
  CREATE INDEX "site_pages__status_idx" ON "site_pages" USING btree ("_status");
  CREATE INDEX "_site_pages_v_parent_idx" ON "_site_pages_v" USING btree ("parent_id");
  CREATE INDEX "_site_pages_v_version_version_key_idx" ON "_site_pages_v" USING btree ("version_key");
  CREATE INDEX "_site_pages_v_version_hero_version_hero_image_idx" ON "_site_pages_v" USING btree ("version_hero_image_id");
  CREATE INDEX "_site_pages_v_version_hero_version_hero_phone_image_idx" ON "_site_pages_v" USING btree ("version_hero_phone_image_id");
  CREATE INDEX "_site_pages_v_version_version_updated_at_idx" ON "_site_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_site_pages_v_version_version_created_at_idx" ON "_site_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_site_pages_v_version_version__status_idx" ON "_site_pages_v" USING btree ("version__status");
  CREATE INDEX "_site_pages_v_created_at_idx" ON "_site_pages_v" USING btree ("created_at");
  CREATE INDEX "_site_pages_v_updated_at_idx" ON "_site_pages_v" USING btree ("updated_at");
  CREATE INDEX "_site_pages_v_latest_idx" ON "_site_pages_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_site_pages_fk" FOREIGN KEY ("site_pages_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_site_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("site_pages_id");`)

  const prevDisableRevalidate = req.context?.disableRevalidate
  if (req.context) {
    req.context.disableRevalidate = true
  }

  try {
    const pagesSeed = [
      {
        key: 'home' as const,
        name: 'Homepage',
        route: '/',
        hero: {
          headline: 'Software for the people who run international recruitment.',
          intro:
            'Practical tools that help universities and recruitment agencies work together with clarity, control and compliance.',
          layout: 'wide' as const,
        },
      },
      {
        key: 'institutions' as const,
        name: 'For institutions',
        route: '/institutions',
        hero: {
          headline: 'Manage the work behind international recruitment',
          intro:
            'Keep track of your agency network, plan recruitment activity and verify commission claims. Start with the part of your operation you want to improve.',
          primary: {
            label: 'Book a demo',
            href: '#book-demo',
          },
          layout: 'narrow' as const,
        },
      },
      {
        key: 'agencies' as const,
        name: 'For agencies',
        route: '/agencies',
        hero: {
          headline: 'Keep track of every student enquiry and application',
          intro:
            'SAMS CRM gives your team one place to see who needs a follow-up, where each application stands and what to do next.',
          primary: {
            label: 'Explore SAMS CRM',
            href: '/products/sams-crm',
          },
          secondary: {
            label: 'Book a CRM demo',
            href: '/contact?type=demo&product=sams-crm',
          },
          layout: 'narrow' as const,
        },
      },
      {
        key: 'pay' as const,
        name: 'SAMS Pay',
        route: '/products/sams-pay',
        hero: {
          headline: 'Verify agent commission with confidence',
          intro:
            'SAMS Pay matches agents’ commission claims against your enrolment data, flags anything that doesn’t match and keeps a record of every decision.',
          layout: 'narrow' as const,
        },
      },
      {
        key: 'manage' as const,
        name: 'SAMS Manage',
        route: '/products/sams-manage',
        hero: {
          headline: 'Manage your agency network',
          intro:
            'SAMS Manage brings agent records, contracts, documents and reviews into one place, so your team can see what’s current and what needs attention.',
          layout: 'narrow' as const,
        },
      },
      {
        key: 'planner' as const,
        name: 'SAMS Planner',
        route: '/products/sams-planner',
        hero: {
          headline: 'Plan recruitment trips and events',
          intro:
            'SAMS Planner helps your team plan trips and events, track costs against budgets and get activity approved before anything is booked.',
          layout: 'narrow' as const,
        },
      },
      {
        key: 'crm' as const,
        name: 'SAMS CRM',
        route: '/products/sams-crm',
        hero: {
          headline: 'Keep track of every student enquiry and application',
          intro:
            'SAMS CRM gives your team one place to see who needs a follow-up, where each application stands and what to do next.',
          layout: 'narrow' as const,
        },
      },
      {
        key: 'programme' as const,
        name: 'Agent Maturity Programme',
        route: '/agent-maturity-programme',
        hero: {
          eyebrow: 'A SAMS Global initiative',
          headline: 'Agent Maturity Programme',
          intro:
            'A structured self-assessment for international student recruitment agencies. It looks at how an agency works across three areas: Visibility, Governance and Digital.',
          primary: {
            label: 'Explore the Agent Maturity Programme',
            href: 'https://agent-maturity-programme.lovable.app/',
          },
          note: 'Opens the programme’s own site in a new tab.',
          layout: 'wide' as const,
        },
      },
      {
        key: 'about' as const,
        name: 'About us',
        route: '/about',
        hero: {
          headline: 'Technology built by people who know international recruitment',
          intro:
            'We connect universities, colleges and education agents through software that makes recruitment more transparent, efficient and compliant. Our products are shaped with the institutions that use them every day.',
          layout: 'wide' as const,
        },
      },
      {
        key: 'events' as const,
        name: 'Events and Insights',
        route: '/events-and-insights',
        hero: {
          headline: 'Events and Insights',
          intro:
            'Upcoming events, write-ups from past events, webinar recordings and articles on international recruitment.',
          layout: 'wide' as const,
        },
      },
      {
        key: 'brochures' as const,
        name: 'Brochures',
        route: '/brochures',
        hero: {
          headline: 'Read more about SAMS',
          intro:
            'Download our brochures to share with colleagues. Tell us who you are and the PDF is yours straight away.',
          layout: 'wide' as const,
        },
      },
      {
        key: 'contact' as const,
        name: 'Contact and Book a demo',
        route: '/contact',
        hero: {
          headline: 'Contact and Book a demo',
          layout: 'wide' as const,
        },
      },
    ]

    for (const page of pagesSeed) {
      await payload.create({
        collection: 'site-pages',
        data: {
          ...page,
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
   ALTER TABLE "site_pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_site_pages_fk";
  DROP TABLE "site_pages" CASCADE;
  DROP TABLE "_site_pages_v" CASCADE;
  
  DROP INDEX "payload_locked_documents_rels_site_pages_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "site_pages_id";
  DROP TYPE "public"."enum_site_pages_key";
  DROP TYPE "public"."enum_site_pages_hero_layout";
  DROP TYPE "public"."enum_site_pages_status";
  DROP TYPE "public"."enum__site_pages_v_version_key";
  DROP TYPE "public"."enum__site_pages_v_version_hero_layout";
  DROP TYPE "public"."enum__site_pages_v_version_status";`)
}
