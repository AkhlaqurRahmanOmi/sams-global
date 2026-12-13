import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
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
