import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_image_ratio" AS ENUM('16:9', '3:2', '4:3', '1:1', 'auto');
  CREATE TYPE "public"."enum_pages_blocks_button_style" AS ENUM('primary', 'secondary');
  CREATE TYPE "public"."enum_pages_blocks_download_source" AS ENUM('brochure', 'file');
  CREATE TYPE "public"."enum_pages_sections_layout" AS ENUM('full', 'halves', 'main-side', 'side-main');
  CREATE TYPE "public"."enum_pages_sections_bg" AS ENUM('white', 'pale', 'teal');
  CREATE TYPE "public"."enum_pages_starter" AS ENUM('blank', 'event', 'launch', 'programme');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_blocks_image_ratio" AS ENUM('16:9', '3:2', '4:3', '1:1', 'auto');
  CREATE TYPE "public"."enum__pages_v_blocks_button_style" AS ENUM('primary', 'secondary');
  CREATE TYPE "public"."enum__pages_v_blocks_download_source" AS ENUM('brochure', 'file');
  CREATE TYPE "public"."enum__pages_v_version_sections_layout" AS ENUM('full', 'halves', 'main-side', 'side-main');
  CREATE TYPE "public"."enum__pages_v_version_sections_bg" AS ENUM('white', 'pale', 'teal');
  CREATE TYPE "public"."enum__pages_v_version_starter" AS ENUM('blank', 'event', 'launch', 'programme');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  ALTER TYPE "public"."enum_audit_log_action" ADD VALUE 'page.replace';
  CREATE TABLE "pages_blocks_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"md" varchar,
  	"ph" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"media_id" uuid,
  	"src" varchar,
  	"alt" varchar,
  	"decorative" boolean DEFAULT false,
  	"x" numeric DEFAULT 50,
  	"y" numeric DEFAULT 50,
  	"zoom" numeric DEFAULT 1,
  	"ratio" "enum_pages_blocks_image_ratio" DEFAULT '3:2',
  	"caption" varchar,
  	"ph" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_button" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"style" "enum_pages_blocks_button_style" DEFAULT 'primary',
  	"ph" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_download" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"source" "enum_pages_blocks_download_source" DEFAULT 'brochure',
  	"brochure_id" uuid,
  	"brochure_slug" varchar,
  	"title" varchar,
  	"description" varchar,
  	"url" varchar,
  	"file_name" varchar,
  	"file_size" varchar,
  	"ph" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_agenda_days_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"time" varchar,
  	"title" varchar,
  	"detail" varchar
  );
  
  CREATE TABLE "pages_blocks_agenda_days" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "pages_blocks_agenda" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"ph" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_speakers_people" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"organisation" varchar,
  	"bio" varchar,
  	"photo_id" uuid,
  	"photo_src" varchar,
  	"photo_x" numeric DEFAULT 50,
  	"photo_y" numeric DEFAULT 30
  );
  
  CREATE TABLE "pages_blocks_speakers" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"ph" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_statistic" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"statistic_id" uuid,
  	"value" varchar,
  	"label" varchar,
  	"note" varchar,
  	"ph" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"layout" "enum_pages_sections_layout" DEFAULT 'full',
  	"bg" "enum_pages_sections_bg" DEFAULT 'white',
  	"heading" varchar,
  	"hidden" boolean DEFAULT false,
  	"split_at" numeric
  );
  
  CREATE TABLE "pages" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"starter" "enum_pages_starter" DEFAULT 'blank',
  	"archived" boolean DEFAULT false,
  	"archived_at" timestamp(3) with time zone,
  	"ever_published" boolean DEFAULT false,
  	"replacement_of_id" uuid,
  	"in_nav" boolean DEFAULT false,
  	"nav_label" varchar,
  	"hero_headline" varchar,
  	"hero_subtitle" varchar,
  	"hero_details" varchar,
  	"hero_primary_label" varchar,
  	"hero_primary_href" varchar,
  	"hero_secondary_label" varchar,
  	"hero_secondary_href" varchar,
  	"hero_use_own_photo" boolean DEFAULT false,
  	"hero_media_id" uuid,
  	"hero_image_src" varchar,
  	"hero_image_alt" varchar,
  	"hero_focal_x" numeric DEFAULT 50,
  	"hero_focal_y" numeric DEFAULT 50,
  	"hero_zoom" numeric DEFAULT 1,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" uuid,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_pages_v_blocks_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"md" varchar,
  	"ph" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"media_id" uuid,
  	"src" varchar,
  	"alt" varchar,
  	"decorative" boolean DEFAULT false,
  	"x" numeric DEFAULT 50,
  	"y" numeric DEFAULT 50,
  	"zoom" numeric DEFAULT 1,
  	"ratio" "enum__pages_v_blocks_image_ratio" DEFAULT '3:2',
  	"caption" varchar,
  	"ph" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_button" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"style" "enum__pages_v_blocks_button_style" DEFAULT 'primary',
  	"ph" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_download" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"source" "enum__pages_v_blocks_download_source" DEFAULT 'brochure',
  	"brochure_id" uuid,
  	"brochure_slug" varchar,
  	"title" varchar,
  	"description" varchar,
  	"url" varchar,
  	"file_name" varchar,
  	"file_size" varchar,
  	"ph" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_agenda_days_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"time" varchar,
  	"title" varchar,
  	"detail" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_agenda_days" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_agenda" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"ph" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_speakers_people" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"organisation" varchar,
  	"bio" varchar,
  	"photo_id" uuid,
  	"photo_src" varchar,
  	"photo_x" numeric DEFAULT 50,
  	"photo_y" numeric DEFAULT 30,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_speakers" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"ph" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_statistic" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"statistic_id" uuid,
  	"value" varchar,
  	"label" varchar,
  	"note" varchar,
  	"ph" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_version_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"layout" "enum__pages_v_version_sections_layout" DEFAULT 'full',
  	"bg" "enum__pages_v_version_sections_bg" DEFAULT 'white',
  	"heading" varchar,
  	"hidden" boolean DEFAULT false,
  	"split_at" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_starter" "enum__pages_v_version_starter" DEFAULT 'blank',
  	"version_archived" boolean DEFAULT false,
  	"version_archived_at" timestamp(3) with time zone,
  	"version_ever_published" boolean DEFAULT false,
  	"version_replacement_of_id" uuid,
  	"version_in_nav" boolean DEFAULT false,
  	"version_nav_label" varchar,
  	"version_hero_headline" varchar,
  	"version_hero_subtitle" varchar,
  	"version_hero_details" varchar,
  	"version_hero_primary_label" varchar,
  	"version_hero_primary_href" varchar,
  	"version_hero_secondary_label" varchar,
  	"version_hero_secondary_href" varchar,
  	"version_hero_use_own_photo" boolean DEFAULT false,
  	"version_hero_media_id" uuid,
  	"version_hero_image_src" varchar,
  	"version_hero_image_alt" varchar,
  	"version_hero_focal_x" numeric DEFAULT 50,
  	"version_hero_focal_y" numeric DEFAULT 50,
  	"version_hero_zoom" numeric DEFAULT 1,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_image_id" uuid,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "pages_id" uuid;
  ALTER TABLE "pages_blocks_text" ADD CONSTRAINT "pages_blocks_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_image" ADD CONSTRAINT "pages_blocks_image_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_image" ADD CONSTRAINT "pages_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_button" ADD CONSTRAINT "pages_blocks_button_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_download" ADD CONSTRAINT "pages_blocks_download_brochure_id_brochures_id_fk" FOREIGN KEY ("brochure_id") REFERENCES "public"."brochures"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_download" ADD CONSTRAINT "pages_blocks_download_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_agenda_days_items" ADD CONSTRAINT "pages_blocks_agenda_days_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_agenda_days"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_agenda_days" ADD CONSTRAINT "pages_blocks_agenda_days_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_agenda"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_agenda" ADD CONSTRAINT "pages_blocks_agenda_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_speakers_people" ADD CONSTRAINT "pages_blocks_speakers_people_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_speakers_people" ADD CONSTRAINT "pages_blocks_speakers_people_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_speakers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_speakers" ADD CONSTRAINT "pages_blocks_speakers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_statistic" ADD CONSTRAINT "pages_blocks_statistic_statistic_id_statistics_id_fk" FOREIGN KEY ("statistic_id") REFERENCES "public"."statistics"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_statistic" ADD CONSTRAINT "pages_blocks_statistic_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_sections" ADD CONSTRAINT "pages_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_replacement_of_id_pages_id_fk" FOREIGN KEY ("replacement_of_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_hero_media_id_media_id_fk" FOREIGN KEY ("hero_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_text" ADD CONSTRAINT "_pages_v_blocks_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image" ADD CONSTRAINT "_pages_v_blocks_image_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image" ADD CONSTRAINT "_pages_v_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_button" ADD CONSTRAINT "_pages_v_blocks_button_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_download" ADD CONSTRAINT "_pages_v_blocks_download_brochure_id_brochures_id_fk" FOREIGN KEY ("brochure_id") REFERENCES "public"."brochures"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_download" ADD CONSTRAINT "_pages_v_blocks_download_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_agenda_days_items" ADD CONSTRAINT "_pages_v_blocks_agenda_days_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_agenda_days"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_agenda_days" ADD CONSTRAINT "_pages_v_blocks_agenda_days_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_agenda"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_agenda" ADD CONSTRAINT "_pages_v_blocks_agenda_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_speakers_people" ADD CONSTRAINT "_pages_v_blocks_speakers_people_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_speakers_people" ADD CONSTRAINT "_pages_v_blocks_speakers_people_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_speakers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_speakers" ADD CONSTRAINT "_pages_v_blocks_speakers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_statistic" ADD CONSTRAINT "_pages_v_blocks_statistic_statistic_id_statistics_id_fk" FOREIGN KEY ("statistic_id") REFERENCES "public"."statistics"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_statistic" ADD CONSTRAINT "_pages_v_blocks_statistic_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_sections" ADD CONSTRAINT "_pages_v_version_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_replacement_of_id_pages_id_fk" FOREIGN KEY ("version_replacement_of_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_hero_media_id_media_id_fk" FOREIGN KEY ("version_hero_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_text_order_idx" ON "pages_blocks_text" USING btree ("_order");
  CREATE INDEX "pages_blocks_text_parent_id_idx" ON "pages_blocks_text" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_text_path_idx" ON "pages_blocks_text" USING btree ("_path");
  CREATE INDEX "pages_blocks_image_order_idx" ON "pages_blocks_image" USING btree ("_order");
  CREATE INDEX "pages_blocks_image_parent_id_idx" ON "pages_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_image_path_idx" ON "pages_blocks_image" USING btree ("_path");
  CREATE INDEX "pages_blocks_image_media_idx" ON "pages_blocks_image" USING btree ("media_id");
  CREATE INDEX "pages_blocks_button_order_idx" ON "pages_blocks_button" USING btree ("_order");
  CREATE INDEX "pages_blocks_button_parent_id_idx" ON "pages_blocks_button" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_button_path_idx" ON "pages_blocks_button" USING btree ("_path");
  CREATE INDEX "pages_blocks_download_order_idx" ON "pages_blocks_download" USING btree ("_order");
  CREATE INDEX "pages_blocks_download_parent_id_idx" ON "pages_blocks_download" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_download_path_idx" ON "pages_blocks_download" USING btree ("_path");
  CREATE INDEX "pages_blocks_download_brochure_idx" ON "pages_blocks_download" USING btree ("brochure_id");
  CREATE INDEX "pages_blocks_agenda_days_items_order_idx" ON "pages_blocks_agenda_days_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_agenda_days_items_parent_id_idx" ON "pages_blocks_agenda_days_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_agenda_days_order_idx" ON "pages_blocks_agenda_days" USING btree ("_order");
  CREATE INDEX "pages_blocks_agenda_days_parent_id_idx" ON "pages_blocks_agenda_days" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_agenda_order_idx" ON "pages_blocks_agenda" USING btree ("_order");
  CREATE INDEX "pages_blocks_agenda_parent_id_idx" ON "pages_blocks_agenda" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_agenda_path_idx" ON "pages_blocks_agenda" USING btree ("_path");
  CREATE INDEX "pages_blocks_speakers_people_order_idx" ON "pages_blocks_speakers_people" USING btree ("_order");
  CREATE INDEX "pages_blocks_speakers_people_parent_id_idx" ON "pages_blocks_speakers_people" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_speakers_people_photo_idx" ON "pages_blocks_speakers_people" USING btree ("photo_id");
  CREATE INDEX "pages_blocks_speakers_order_idx" ON "pages_blocks_speakers" USING btree ("_order");
  CREATE INDEX "pages_blocks_speakers_parent_id_idx" ON "pages_blocks_speakers" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_speakers_path_idx" ON "pages_blocks_speakers" USING btree ("_path");
  CREATE INDEX "pages_blocks_statistic_order_idx" ON "pages_blocks_statistic" USING btree ("_order");
  CREATE INDEX "pages_blocks_statistic_parent_id_idx" ON "pages_blocks_statistic" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_statistic_path_idx" ON "pages_blocks_statistic" USING btree ("_path");
  CREATE INDEX "pages_blocks_statistic_statistic_idx" ON "pages_blocks_statistic" USING btree ("statistic_id");
  CREATE INDEX "pages_sections_order_idx" ON "pages_sections" USING btree ("_order");
  CREATE INDEX "pages_sections_parent_id_idx" ON "pages_sections" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_archived_idx" ON "pages" USING btree ("archived");
  CREATE INDEX "pages_replacement_of_idx" ON "pages" USING btree ("replacement_of_id");
  CREATE INDEX "pages_hero_hero_media_idx" ON "pages" USING btree ("hero_media_id");
  CREATE INDEX "pages_seo_seo_image_idx" ON "pages" USING btree ("seo_image_id");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE INDEX "_pages_v_blocks_text_order_idx" ON "_pages_v_blocks_text" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_text_parent_id_idx" ON "_pages_v_blocks_text" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_text_path_idx" ON "_pages_v_blocks_text" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_image_order_idx" ON "_pages_v_blocks_image" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_image_parent_id_idx" ON "_pages_v_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_image_path_idx" ON "_pages_v_blocks_image" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_image_media_idx" ON "_pages_v_blocks_image" USING btree ("media_id");
  CREATE INDEX "_pages_v_blocks_button_order_idx" ON "_pages_v_blocks_button" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_button_parent_id_idx" ON "_pages_v_blocks_button" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_button_path_idx" ON "_pages_v_blocks_button" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_download_order_idx" ON "_pages_v_blocks_download" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_download_parent_id_idx" ON "_pages_v_blocks_download" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_download_path_idx" ON "_pages_v_blocks_download" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_download_brochure_idx" ON "_pages_v_blocks_download" USING btree ("brochure_id");
  CREATE INDEX "_pages_v_blocks_agenda_days_items_order_idx" ON "_pages_v_blocks_agenda_days_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_agenda_days_items_parent_id_idx" ON "_pages_v_blocks_agenda_days_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_agenda_days_order_idx" ON "_pages_v_blocks_agenda_days" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_agenda_days_parent_id_idx" ON "_pages_v_blocks_agenda_days" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_agenda_order_idx" ON "_pages_v_blocks_agenda" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_agenda_parent_id_idx" ON "_pages_v_blocks_agenda" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_agenda_path_idx" ON "_pages_v_blocks_agenda" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_speakers_people_order_idx" ON "_pages_v_blocks_speakers_people" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_speakers_people_parent_id_idx" ON "_pages_v_blocks_speakers_people" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_speakers_people_photo_idx" ON "_pages_v_blocks_speakers_people" USING btree ("photo_id");
  CREATE INDEX "_pages_v_blocks_speakers_order_idx" ON "_pages_v_blocks_speakers" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_speakers_parent_id_idx" ON "_pages_v_blocks_speakers" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_speakers_path_idx" ON "_pages_v_blocks_speakers" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_statistic_order_idx" ON "_pages_v_blocks_statistic" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_statistic_parent_id_idx" ON "_pages_v_blocks_statistic" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_statistic_path_idx" ON "_pages_v_blocks_statistic" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_statistic_statistic_idx" ON "_pages_v_blocks_statistic" USING btree ("statistic_id");
  CREATE INDEX "_pages_v_version_sections_order_idx" ON "_pages_v_version_sections" USING btree ("_order");
  CREATE INDEX "_pages_v_version_sections_parent_id_idx" ON "_pages_v_version_sections" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_version_archived_idx" ON "_pages_v" USING btree ("version_archived");
  CREATE INDEX "_pages_v_version_version_replacement_of_idx" ON "_pages_v" USING btree ("version_replacement_of_id");
  CREATE INDEX "_pages_v_version_hero_version_hero_media_idx" ON "_pages_v" USING btree ("version_hero_media_id");
  CREATE INDEX "_pages_v_version_seo_version_seo_image_idx" ON "_pages_v" USING btree ("version_seo_image_id");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_image" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_button" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_download" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_agenda_days_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_agenda_days" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_agenda" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_speakers_people" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_speakers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_statistic" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_sections" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_image" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_button" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_download" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_agenda_days_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_agenda_days" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_agenda" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_speakers_people" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_speakers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_statistic" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_version_sections" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_text" CASCADE;
  DROP TABLE "pages_blocks_image" CASCADE;
  DROP TABLE "pages_blocks_button" CASCADE;
  DROP TABLE "pages_blocks_download" CASCADE;
  DROP TABLE "pages_blocks_agenda_days_items" CASCADE;
  DROP TABLE "pages_blocks_agenda_days" CASCADE;
  DROP TABLE "pages_blocks_agenda" CASCADE;
  DROP TABLE "pages_blocks_speakers_people" CASCADE;
  DROP TABLE "pages_blocks_speakers" CASCADE;
  DROP TABLE "pages_blocks_statistic" CASCADE;
  DROP TABLE "pages_sections" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "_pages_v_blocks_text" CASCADE;
  DROP TABLE "_pages_v_blocks_image" CASCADE;
  DROP TABLE "_pages_v_blocks_button" CASCADE;
  DROP TABLE "_pages_v_blocks_download" CASCADE;
  DROP TABLE "_pages_v_blocks_agenda_days_items" CASCADE;
  DROP TABLE "_pages_v_blocks_agenda_days" CASCADE;
  DROP TABLE "_pages_v_blocks_agenda" CASCADE;
  DROP TABLE "_pages_v_blocks_speakers_people" CASCADE;
  DROP TABLE "_pages_v_blocks_speakers" CASCADE;
  DROP TABLE "_pages_v_blocks_statistic" CASCADE;
  DROP TABLE "_pages_v_version_sections" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_pages_fk";
  
  ALTER TABLE "audit_log" ALTER COLUMN "action" SET DATA TYPE text;
  DROP TYPE "public"."enum_audit_log_action";
  CREATE TYPE "public"."enum_audit_log_action" AS ENUM('publish', 'unpublish', 'delete', 'archive', 'restore', 'export', 'user.create', 'user.update', 'user.delete', 'role.create', 'role.update', 'role.delete', 'email.send', 'settings.update');
  ALTER TABLE "audit_log" ALTER COLUMN "action" SET DATA TYPE "public"."enum_audit_log_action" USING "action"::"public"."enum_audit_log_action";
  DROP INDEX "payload_locked_documents_rels_pages_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "pages_id";
  DROP TYPE "public"."enum_pages_blocks_image_ratio";
  DROP TYPE "public"."enum_pages_blocks_button_style";
  DROP TYPE "public"."enum_pages_blocks_download_source";
  DROP TYPE "public"."enum_pages_sections_layout";
  DROP TYPE "public"."enum_pages_sections_bg";
  DROP TYPE "public"."enum_pages_starter";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_blocks_image_ratio";
  DROP TYPE "public"."enum__pages_v_blocks_button_style";
  DROP TYPE "public"."enum__pages_v_blocks_download_source";
  DROP TYPE "public"."enum__pages_v_version_sections_layout";
  DROP TYPE "public"."enum__pages_v_version_sections_bg";
  DROP TYPE "public"."enum__pages_v_version_starter";
  DROP TYPE "public"."enum__pages_v_version_status";`)
}
