import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_organisations_kind" AS ENUM('university', 'agency', 'sector-body');
  CREATE TYPE "public"."enum_organisations_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__organisations_v_version_kind" AS ENUM('university', 'agency', 'sector-body');
  CREATE TYPE "public"."enum__organisations_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_testimonials_review_state" AS ENUM('approved', 'check');
  CREATE TYPE "public"."enum_testimonials_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__testimonials_v_version_review_state" AS ENUM('approved', 'check');
  CREATE TYPE "public"."enum__testimonials_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "organisations" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"kind" "enum_organisations_kind",
  	"logo_id" uuid,
  	"logo_rights_confirmed" boolean DEFAULT false,
  	"website" varchar,
  	"description" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_organisations_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_organisations_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_name" varchar,
  	"version_kind" "enum__organisations_v_version_kind",
  	"version_logo_id" uuid,
  	"version_logo_rights_confirmed" boolean DEFAULT false,
  	"version_website" varchar,
  	"version_description" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__organisations_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "testimonials" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"organisation_id" uuid,
  	"product_id" uuid,
  	"quote" varchar,
  	"review_state" "enum_testimonials_review_state" DEFAULT 'check',
  	"review_note" varchar,
  	"sort_order" numeric DEFAULT 0,
  	"archived" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_testimonials_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_testimonials_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_organisation_id" uuid,
  	"version_product_id" uuid,
  	"version_quote" varchar,
  	"version_review_state" "enum__testimonials_v_version_review_state" DEFAULT 'check',
  	"version_review_note" varchar,
  	"version_sort_order" numeric DEFAULT 0,
  	"version_archived" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__testimonials_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "site_pages_about_story_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_about_story_milestones" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"year" varchar,
  	"text" varchar,
  	"product_id" uuid
  );
  
  CREATE TABLE "site_pages_about_how_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_about_dev_partners_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_about_team_people" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"linkedin" varchar
  );
  
  CREATE TABLE "site_pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"organisations_id" uuid
  );
  
  CREATE TABLE "_site_pages_v_version_about_story_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_about_story_milestones" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"year" varchar,
  	"text" varchar,
  	"product_id" uuid,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_about_how_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_about_dev_partners_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_about_team_people" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"linkedin" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"organisations_id" uuid
  );
  
  ALTER TABLE "site_pages" ADD COLUMN "about_hero_button_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_story_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_story_lead" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_how_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_how_lead" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_partners_eyebrow" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_partners_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_partners_lead" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_quotes_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_quotes_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_dev_partners_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_collaborations_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_collaborations_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_team_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_team_lead" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_closing_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "about_closing_text" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_hero_button_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_story_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_story_lead" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_how_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_how_lead" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_partners_eyebrow" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_partners_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_partners_lead" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_quotes_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_quotes_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_dev_partners_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_collaborations_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_collaborations_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_team_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_team_lead" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_closing_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_about_closing_text" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "organisations_id" uuid;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "testimonials_id" uuid;
  ALTER TABLE "organisations" ADD CONSTRAINT "organisations_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_organisations_v" ADD CONSTRAINT "_organisations_v_parent_id_organisations_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."organisations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_organisations_v" ADD CONSTRAINT "_organisations_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_organisation_id_organisations_id_fk" FOREIGN KEY ("organisation_id") REFERENCES "public"."organisations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_parent_id_testimonials_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."testimonials"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_version_organisation_id_organisations_id_fk" FOREIGN KEY ("version_organisation_id") REFERENCES "public"."organisations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_version_product_id_products_id_fk" FOREIGN KEY ("version_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages_about_story_paragraphs" ADD CONSTRAINT "site_pages_about_story_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_about_story_milestones" ADD CONSTRAINT "site_pages_about_story_milestones_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages_about_story_milestones" ADD CONSTRAINT "site_pages_about_story_milestones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_about_how_items" ADD CONSTRAINT "site_pages_about_how_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_about_dev_partners_paragraphs" ADD CONSTRAINT "site_pages_about_dev_partners_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_about_team_people" ADD CONSTRAINT "site_pages_about_team_people_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_rels" ADD CONSTRAINT "site_pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_rels" ADD CONSTRAINT "site_pages_rels_organisations_fk" FOREIGN KEY ("organisations_id") REFERENCES "public"."organisations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_about_story_paragraphs" ADD CONSTRAINT "_site_pages_v_version_about_story_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_about_story_milestones" ADD CONSTRAINT "_site_pages_v_version_about_story_milestones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_about_story_milestones" ADD CONSTRAINT "_site_pages_v_version_about_story_milestones_produc_586a76c5_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_about_how_items" ADD CONSTRAINT "_site_pages_v_version_about_how_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_about_dev_partners_paragraphs" ADD CONSTRAINT "_site_pages_v_version_about_dev_partners_paragraphs_9c5043b5_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_about_team_people" ADD CONSTRAINT "_site_pages_v_version_about_team_people_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_rels" ADD CONSTRAINT "_site_pages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_rels" ADD CONSTRAINT "_site_pages_v_rels_organisations_fk" FOREIGN KEY ("organisations_id") REFERENCES "public"."organisations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "organisations_name_idx" ON "organisations" USING btree ("name");
  CREATE INDEX "organisations_logo_idx" ON "organisations" USING btree ("logo_id");
  CREATE INDEX "organisations_updated_at_idx" ON "organisations" USING btree ("updated_at");
  CREATE INDEX "organisations_created_at_idx" ON "organisations" USING btree ("created_at");
  CREATE INDEX "organisations__status_idx" ON "organisations" USING btree ("_status");
  CREATE INDEX "_organisations_v_parent_idx" ON "_organisations_v" USING btree ("parent_id");
  CREATE INDEX "_organisations_v_version_version_name_idx" ON "_organisations_v" USING btree ("version_name");
  CREATE INDEX "_organisations_v_version_version_logo_idx" ON "_organisations_v" USING btree ("version_logo_id");
  CREATE INDEX "_organisations_v_version_version_updated_at_idx" ON "_organisations_v" USING btree ("version_updated_at");
  CREATE INDEX "_organisations_v_version_version_created_at_idx" ON "_organisations_v" USING btree ("version_created_at");
  CREATE INDEX "_organisations_v_version_version__status_idx" ON "_organisations_v" USING btree ("version__status");
  CREATE INDEX "_organisations_v_created_at_idx" ON "_organisations_v" USING btree ("created_at");
  CREATE INDEX "_organisations_v_updated_at_idx" ON "_organisations_v" USING btree ("updated_at");
  CREATE INDEX "_organisations_v_latest_idx" ON "_organisations_v" USING btree ("latest");
  CREATE INDEX "testimonials_organisation_idx" ON "testimonials" USING btree ("organisation_id");
  CREATE INDEX "testimonials_product_idx" ON "testimonials" USING btree ("product_id");
  CREATE INDEX "testimonials_updated_at_idx" ON "testimonials" USING btree ("updated_at");
  CREATE INDEX "testimonials_created_at_idx" ON "testimonials" USING btree ("created_at");
  CREATE INDEX "testimonials__status_idx" ON "testimonials" USING btree ("_status");
  CREATE INDEX "_testimonials_v_parent_idx" ON "_testimonials_v" USING btree ("parent_id");
  CREATE INDEX "_testimonials_v_version_version_organisation_idx" ON "_testimonials_v" USING btree ("version_organisation_id");
  CREATE INDEX "_testimonials_v_version_version_product_idx" ON "_testimonials_v" USING btree ("version_product_id");
  CREATE INDEX "_testimonials_v_version_version_updated_at_idx" ON "_testimonials_v" USING btree ("version_updated_at");
  CREATE INDEX "_testimonials_v_version_version_created_at_idx" ON "_testimonials_v" USING btree ("version_created_at");
  CREATE INDEX "_testimonials_v_version_version__status_idx" ON "_testimonials_v" USING btree ("version__status");
  CREATE INDEX "_testimonials_v_created_at_idx" ON "_testimonials_v" USING btree ("created_at");
  CREATE INDEX "_testimonials_v_updated_at_idx" ON "_testimonials_v" USING btree ("updated_at");
  CREATE INDEX "_testimonials_v_latest_idx" ON "_testimonials_v" USING btree ("latest");
  CREATE INDEX "site_pages_about_story_paragraphs_order_idx" ON "site_pages_about_story_paragraphs" USING btree ("_order");
  CREATE INDEX "site_pages_about_story_paragraphs_parent_id_idx" ON "site_pages_about_story_paragraphs" USING btree ("_parent_id");
  CREATE INDEX "site_pages_about_story_milestones_order_idx" ON "site_pages_about_story_milestones" USING btree ("_order");
  CREATE INDEX "site_pages_about_story_milestones_parent_id_idx" ON "site_pages_about_story_milestones" USING btree ("_parent_id");
  CREATE INDEX "site_pages_about_story_milestones_product_idx" ON "site_pages_about_story_milestones" USING btree ("product_id");
  CREATE INDEX "site_pages_about_how_items_order_idx" ON "site_pages_about_how_items" USING btree ("_order");
  CREATE INDEX "site_pages_about_how_items_parent_id_idx" ON "site_pages_about_how_items" USING btree ("_parent_id");
  CREATE INDEX "site_pages_about_dev_partners_paragraphs_order_idx" ON "site_pages_about_dev_partners_paragraphs" USING btree ("_order");
  CREATE INDEX "site_pages_about_dev_partners_paragraphs_parent_id_idx" ON "site_pages_about_dev_partners_paragraphs" USING btree ("_parent_id");
  CREATE INDEX "site_pages_about_team_people_order_idx" ON "site_pages_about_team_people" USING btree ("_order");
  CREATE INDEX "site_pages_about_team_people_parent_id_idx" ON "site_pages_about_team_people" USING btree ("_parent_id");
  CREATE INDEX "site_pages_rels_order_idx" ON "site_pages_rels" USING btree ("order");
  CREATE INDEX "site_pages_rels_parent_idx" ON "site_pages_rels" USING btree ("parent_id");
  CREATE INDEX "site_pages_rels_path_idx" ON "site_pages_rels" USING btree ("path");
  CREATE INDEX "site_pages_rels_organisations_id_idx" ON "site_pages_rels" USING btree ("organisations_id");
  CREATE INDEX "_site_pages_v_version_about_story_paragraphs_order_idx" ON "_site_pages_v_version_about_story_paragraphs" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_about_story_paragraphs_parent_id_idx" ON "_site_pages_v_version_about_story_paragraphs" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_about_story_milestones_order_idx" ON "_site_pages_v_version_about_story_milestones" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_about_story_milestones_parent_id_idx" ON "_site_pages_v_version_about_story_milestones" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_about_story_milestones_product_idx" ON "_site_pages_v_version_about_story_milestones" USING btree ("product_id");
  CREATE INDEX "_site_pages_v_version_about_how_items_order_idx" ON "_site_pages_v_version_about_how_items" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_about_how_items_parent_id_idx" ON "_site_pages_v_version_about_how_items" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_about_dev_partners_paragraphs_order_idx" ON "_site_pages_v_version_about_dev_partners_paragraphs" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_about_dev_partners_paragraph_df9adc85_idx" ON "_site_pages_v_version_about_dev_partners_paragraphs" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_about_team_people_order_idx" ON "_site_pages_v_version_about_team_people" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_about_team_people_parent_id_idx" ON "_site_pages_v_version_about_team_people" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_rels_order_idx" ON "_site_pages_v_rels" USING btree ("order");
  CREATE INDEX "_site_pages_v_rels_parent_idx" ON "_site_pages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_site_pages_v_rels_path_idx" ON "_site_pages_v_rels" USING btree ("path");
  CREATE INDEX "_site_pages_v_rels_organisations_id_idx" ON "_site_pages_v_rels" USING btree ("organisations_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_organisations_fk" FOREIGN KEY ("organisations_id") REFERENCES "public"."organisations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_organisations_id_idx" ON "payload_locked_documents_rels" USING btree ("organisations_id");
  CREATE INDEX "payload_locked_documents_rels_testimonials_id_idx" ON "payload_locked_documents_rels" USING btree ("testimonials_id");`)

  req.context = req.context || {}
  const prevDisableRevalidate = req.context.disableRevalidate
  req.context.disableRevalidate = true

  try {
    const organisationsSeed: Array<{
      name: string
      kind: 'university' | 'agency' | 'sector-body'
      website?: string
      description?: string
    }> = [
      { name: 'Keele University', kind: 'university' },
      { name: 'University of Essex', kind: 'university' },
      { name: 'University of Lancashire', kind: 'university' },
      { name: 'University of Leeds', kind: 'university' },
      { name: 'University of Sheffield', kind: 'university' },
      { name: 'University of Southampton', kind: 'university' },
      { name: 'University of Westminster', kind: 'university' },
      { name: 'UWE Bristol', kind: 'university' },
      { name: 'University of Dundee', kind: 'university' },
      { name: 'University of York', kind: 'university' },
      { name: 'University of Huddersfield', kind: 'university' },
      {
        name: 'ICEF',
        kind: 'sector-body',
        website: 'https://www.icef.com/',
        description:
          'Through ICEF events and training we meet agents, institutions and sector bodies, show SAMS CRM, SAMS Manage and SAMS Pay, and keep close to the challenges recruitment teams face. Together we encourage more professional, transparent recruitment.',
      },
      {
        name: 'TransferMate',
        kind: 'sector-body',
        website: 'https://www.transfermate.com/',
        description:
          'TransferMate’s cross-border payment network supports secure, transparent and efficient payments between universities and their recruitment partners, strengthening the infrastructure behind international recruitment.',
      },
    ]

    const orgIdByName = new Map<string, string>()

    for (const org of organisationsSeed) {
      const existing = await payload.find({
        collection: 'organisations',
        depth: 0,
        limit: 1,
        where: { name: { equals: org.name } },
        req,
      })

      if (existing.docs[0]) {
        orgIdByName.set(org.name, existing.docs[0].id)
      } else {
        const created = await payload.create({
          collection: 'organisations',
          data: {
            name: org.name,
            kind: org.kind,
            logoRightsConfirmed: false,
            ...(org.website ? { website: org.website } : {}),
            ...(org.description ? { description: org.description } : {}),
            _status: 'published',
          },
          context: { disableRevalidate: true },
          req,
        })
        orgIdByName.set(org.name, created.id)
      }
    }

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

    const existingTestimonials = await payload.find({
      collection: 'testimonials',
      depth: 0,
      draft: true,
      limit: 1,
      req,
    })

    if (existingTestimonials.totalDocs === 0) {
      const testimonialsSeed: Array<{
        organisation: string
        productKey?: string
        reviewState: 'approved' | 'check'
        reviewNote?: string
        quote: string
      }> = [
        {
          organisation: 'University of Lancashire',
          productKey: 'pay',
          reviewState: 'approved',
          quote:
            'Since introducing SAMS Pay, we’ve seen a significant improvement in efficiency, with claims processed more effectively and payments made earlier in the vast majority of cases. Overall, SAMS Pay has delivered clear operational benefits.',
        },
        {
          organisation: 'UWE Bristol',
          productKey: 'pay',
          reviewState: 'approved',
          quote:
            'We chose SAMS Pay to bring structure and transparency to our commission process. The discovery and onboarding stages have been collaborative and practical, helping us map current workflows and prepare for a smoother, more controlled transition away from manual processing.',
        },
        {
          organisation: 'University of Sheffield',
          productKey: 'pay',
          reviewState: 'approved',
          quote:
            'SAMS Pay has made our commission processing quicker and easier. The team are helpful and quick to respond to queries. The system has significantly reduced email traffic between us and our agents.',
        },
        {
          organisation: 'University of Southampton',
          productKey: 'pay',
          reviewState: 'approved',
          quote:
            'SAMS Pay has transformed how we process agent commission. Moving away from manual, Excel-based workflows has reduced processing times by at least three weeks, while built-in communication with agents has made managing disputes simpler',
        },
        {
          organisation: 'University of Westminster',
          productKey: 'manage',
          reviewState: 'approved',
          quote:
            'Ensuring continued high standards in our international recruitment practices is a key priority for the University of Westminster. SAMS Manage provides the structure and visibility we need to support our agent relationships and meet sector expectations.',
        },
        {
          organisation: 'University of Essex',
          productKey: 'pay',
          reviewState: 'approved',
          quote:
            'At Essex, we adopted SAMS Pay to overhaul a commission process that had become too manual, too slow and too opaque. The move delivered an 80% efficiency gain, clear audit trails and transparent financial workflows.',
        },
        {
          organisation: 'Keele University',
          productKey: 'pay',
          reviewState: 'check',
          reviewNote:
            'Wording kept as published, including “but is acts”. Confirm with Keele whether to correct it.',
          quote:
            'SAMS Pay has significantly streamlined our commission processing. It not only acts as a great way to visualise the progress of our commission intake but is acts as a faster way to communicate with agents.',
        },
        {
          organisation: 'University of Leeds',
          productKey: 'pay',
          reviewState: 'check',
          reviewNote:
            'The live page shows this quote with an unlabelled logo. It is the University of Leeds logo, but please confirm the attribution.',
          quote:
            'SAMS Pay has made paying agent commissions much simpler and far less time consuming. Moving away from spreadsheets to a system where claims, communications, and invoices are managed in one place has been a real advantage for both day to day management and audit oversight.',
        },
      ]

      for (const [index, item] of testimonialsSeed.entries()) {
        const organisationId = orgIdByName.get(item.organisation)
        if (!organisationId) continue
        const productId = item.productKey ? productIdByKey.get(item.productKey) : undefined
        const isDraft = item.reviewState === 'check'

        await payload.create({
          collection: 'testimonials',
          draft: isDraft,
          data: {
            organisation: organisationId,
            ...(productId ? { product: productId } : {}),
            quote: item.quote,
            reviewState: item.reviewState,
            ...(item.reviewNote ? { reviewNote: item.reviewNote } : {}),
            sortOrder: (index + 1) * 10,
            archived: false,
            _status: isDraft ? 'draft' : 'published',
          },
          context: { disableRevalidate: true },
          req,
        })
      }
    }

    const aboutRes = await payload.find({
      collection: 'site-pages',
      depth: 0,
      limit: 1,
      where: {
        key: {
          equals: 'about',
        },
      },
      req,
    })

    const aboutDoc = aboutRes.docs[0]
    if (aboutDoc) {
      const devPartnerIds = [
        'University of Leeds',
        'University of Dundee',
        'University of York',
        'University of Huddersfield',
        'University of Southampton',
        'University of Essex',
        'University of Sheffield',
        'University of Lancashire',
      ]
        .map((name) => orgIdByName.get(name))
        .filter((id): id is string => Boolean(id))

      const collabIds = ['ICEF', 'TransferMate']
        .map((name) => orgIdByName.get(name))
        .filter((id): id is string => Boolean(id))

      const crmId = productIdByKey.get('crm')
      const payId = productIdByKey.get('pay')

      await payload.update({
        collection: 'site-pages',
        id: aboutDoc.id,
        data: {
          hero: {
            ...aboutDoc.hero,
            eyebrow: aboutDoc.hero?.eyebrow || 'About SAMS Global',
            headline:
              aboutDoc.hero?.headline ||
              'Technology built by people who know international recruitment',
            intro:
              aboutDoc.hero?.intro ||
              'We connect universities, colleges and education agents through software that makes recruitment more transparent, efficient and compliant. Our products are shaped with the institutions that use them every day.',
          },
          about: {
            heroButtonLabel: 'Our partners',
            story: {
              heading: 'Our story',
              lead: 'SAMS Global Solutions was formed in 2019. Our senior team has worked in international student recruitment since 2001, at the highest levels of the higher education sector.',
              paragraphs: [
                {
                  text: 'We set out to build software that people, institutions and agencies enjoy using, not just software that works. That means greater transparency, efficiency and compliance for everyone involved in recruiting international students.',
                },
                {
                  text: 'SAMS CRM launched in 2020 and SAMS Pay followed in 2023. Our institution platforms, now SAMS Manage and SAMS Planner, went into development in 2024 with the help of our university partners.',
                },
              ],
              milestones: [
                { year: '2019', text: 'SAMS Global Solutions formed' },
                {
                  year: '2020',
                  text: 'SAMS CRM launched',
                  ...(crmId ? { product: crmId } : {}),
                },
                {
                  year: '2023',
                  text: 'SAMS Pay launched',
                  ...(payId ? { product: payId } : {}),
                },
                { year: '2024', text: 'Institution platforms in development' },
              ],
            },
            how: {
              heading: 'How we work',
              lead: 'We design, build and support everything ourselves, and we never build in isolation.',
              items: [
                {
                  title: 'Built with our partners',
                  text: 'University and agency partners help us decide what to build, review designs and test features before release.',
                },
                {
                  title: 'Designed and developed in-house',
                  text: 'Our own data analysts, sector specialists and software developers design, build and support every product.',
                },
                {
                  title: 'Compliance from the start',
                  text: 'Audit trails, approvals and data security are part of the design, not added afterwards.',
                },
              ],
            },
            partners: {
              eyebrow: 'Our partners',
              heading: 'Working with the people who run international recruitment',
              lead: 'Universities, agents and sector organisations help us decide what to build and test it before it reaches anyone else. Our partnerships are long term and focused on solving real recruitment problems.',
            },
            quotes: {
              heading: 'What our customers say',
              intro: 'In their own words, from the teams using SAMS every intake.',
            },
            devPartners: {
              heading: 'Development partners',
              paragraphs: [
                {
                  text: 'These universities help shape our products at every stage. They tell us which problems matter most, review designs and workflows, and test new features with their own data before release.',
                },
                {
                  text: 'In return they get early access to new features and a real say in what we build next.',
                },
              ],
              organisations: devPartnerIds,
            },
            collaborations: {
              heading: 'Strategic collaborations',
              intro: 'Organisations we work with to strengthen recruitment practice across the sector.',
              organisations: collabIds,
            },
            team: {
              heading: 'Meet Our Core Team',
              lead: 'Sector experience and in-house product, development and support, based in Sheffield.',
              people: [
                {
                  name: 'Sham Ghani',
                  role: 'Managing Director',
                  linkedin: 'https://www.linkedin.com/in/shamim-ghani-93b0141b/',
                },
                {
                  name: 'Jen Marsden-Lambert',
                  role: 'Director, Corporate Services',
                  linkedin: 'https://www.linkedin.com/in/jenniferlmarsden/',
                },
                {
                  name: 'Hadi Rahman',
                  role: 'Product Director',
                  linkedin: 'https://www.linkedin.com/in/hadiur/',
                },
                {
                  name: 'Hamid Gharda',
                  role: 'Director, Business Development',
                  linkedin: 'https://www.linkedin.com/in/hamid-gharda-41043339/',
                },
                {
                  name: 'Heather McKinlay',
                  role: 'Operations Manager',
                  linkedin: 'https://www.linkedin.com/in/heather-mckinlay-assoc-cipd-a25001173/',
                },
                {
                  name: 'David Cliffe',
                  role: 'Business Development Manager',
                  linkedin: 'https://www.linkedin.com/in/david-cliffe-022a7488/',
                },
              ],
            },
            closing: {
              heading: 'Want to talk to us or one of our partners?',
              text: 'We’re happy to put you in touch with an institution already using SAMS.',
            },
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
   ALTER TABLE "organisations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_organisations_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "testimonials" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_testimonials_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_about_story_paragraphs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_about_story_milestones" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_about_how_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_about_dev_partners_paragraphs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_about_team_people" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_about_story_paragraphs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_about_story_milestones" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_about_how_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_about_dev_partners_paragraphs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_about_team_people" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "organisations" CASCADE;
  DROP TABLE "_organisations_v" CASCADE;
  DROP TABLE "testimonials" CASCADE;
  DROP TABLE "_testimonials_v" CASCADE;
  DROP TABLE "site_pages_about_story_paragraphs" CASCADE;
  DROP TABLE "site_pages_about_story_milestones" CASCADE;
  DROP TABLE "site_pages_about_how_items" CASCADE;
  DROP TABLE "site_pages_about_dev_partners_paragraphs" CASCADE;
  DROP TABLE "site_pages_about_team_people" CASCADE;
  DROP TABLE "site_pages_rels" CASCADE;
  DROP TABLE "_site_pages_v_version_about_story_paragraphs" CASCADE;
  DROP TABLE "_site_pages_v_version_about_story_milestones" CASCADE;
  DROP TABLE "_site_pages_v_version_about_how_items" CASCADE;
  DROP TABLE "_site_pages_v_version_about_dev_partners_paragraphs" CASCADE;
  DROP TABLE "_site_pages_v_version_about_team_people" CASCADE;
  DROP TABLE "_site_pages_v_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_organisations_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_testimonials_fk";
  
  DROP INDEX "payload_locked_documents_rels_organisations_id_idx";
  DROP INDEX "payload_locked_documents_rels_testimonials_id_idx";
  ALTER TABLE "site_pages" DROP COLUMN "about_hero_button_label";
  ALTER TABLE "site_pages" DROP COLUMN "about_story_heading";
  ALTER TABLE "site_pages" DROP COLUMN "about_story_lead";
  ALTER TABLE "site_pages" DROP COLUMN "about_how_heading";
  ALTER TABLE "site_pages" DROP COLUMN "about_how_lead";
  ALTER TABLE "site_pages" DROP COLUMN "about_partners_eyebrow";
  ALTER TABLE "site_pages" DROP COLUMN "about_partners_heading";
  ALTER TABLE "site_pages" DROP COLUMN "about_partners_lead";
  ALTER TABLE "site_pages" DROP COLUMN "about_quotes_heading";
  ALTER TABLE "site_pages" DROP COLUMN "about_quotes_intro";
  ALTER TABLE "site_pages" DROP COLUMN "about_dev_partners_heading";
  ALTER TABLE "site_pages" DROP COLUMN "about_collaborations_heading";
  ALTER TABLE "site_pages" DROP COLUMN "about_collaborations_intro";
  ALTER TABLE "site_pages" DROP COLUMN "about_team_heading";
  ALTER TABLE "site_pages" DROP COLUMN "about_team_lead";
  ALTER TABLE "site_pages" DROP COLUMN "about_closing_heading";
  ALTER TABLE "site_pages" DROP COLUMN "about_closing_text";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_hero_button_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_story_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_story_lead";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_how_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_how_lead";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_partners_eyebrow";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_partners_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_partners_lead";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_quotes_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_quotes_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_dev_partners_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_collaborations_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_collaborations_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_team_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_team_lead";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_closing_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_about_closing_text";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "organisations_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "testimonials_id";
  DROP TYPE "public"."enum_organisations_kind";
  DROP TYPE "public"."enum_organisations_status";
  DROP TYPE "public"."enum__organisations_v_version_kind";
  DROP TYPE "public"."enum__organisations_v_version_status";
  DROP TYPE "public"."enum_testimonials_review_state";
  DROP TYPE "public"."enum_testimonials_status";
  DROP TYPE "public"."enum__testimonials_v_version_review_state";
  DROP TYPE "public"."enum__testimonials_v_version_status";`)
}
