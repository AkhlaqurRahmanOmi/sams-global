import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_events_type" AS ENUM('event', 'article');
  CREATE TYPE "public"."enum_events_kind" AS ENUM('in-person', 'attending', 'webinar');
  CREATE TYPE "public"."enum_events_registration" AS ENUM('form', 'external', 'interest', 'invite', 'none');
  CREATE TYPE "public"."enum_events_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__events_v_version_type" AS ENUM('event', 'article');
  CREATE TYPE "public"."enum__events_v_version_kind" AS ENUM('in-person', 'attending', 'webinar');
  CREATE TYPE "public"."enum__events_v_version_registration" AS ENUM('form', 'external', 'interest', 'invite', 'none');
  CREATE TYPE "public"."enum__events_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "events_speakers" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"org" varchar
  );
  
  CREATE TABLE "events_agenda_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"time" varchar,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "events_agenda" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar
  );
  
  CREATE TABLE "events" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"type" "enum_events_type" DEFAULT 'event',
  	"kind" "enum_events_kind",
  	"organiser" varchar,
  	"role" varchar,
  	"featured" boolean DEFAULT false,
  	"feature_label" varchar,
  	"archived" boolean DEFAULT false,
  	"start_date" varchar,
  	"end_date" varchar,
  	"date_label" varchar,
  	"start_time" varchar,
  	"end_time" varchar,
  	"time_zone" varchar DEFAULT 'Europe/London',
  	"location" varchar,
  	"registration" "enum_events_registration" DEFAULT 'none',
  	"register_url" varchar,
  	"summary" varchar,
  	"about" varchar,
  	"recap" varchar,
  	"details" varchar,
  	"external_url" varchar,
  	"recording_url" varchar,
  	"article_url" varchar,
  	"slides_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_events_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "events_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_events_v_version_speakers" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"org" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v_version_agenda_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"time" varchar,
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v_version_agenda" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_type" "enum__events_v_version_type" DEFAULT 'event',
  	"version_kind" "enum__events_v_version_kind",
  	"version_organiser" varchar,
  	"version_role" varchar,
  	"version_featured" boolean DEFAULT false,
  	"version_feature_label" varchar,
  	"version_archived" boolean DEFAULT false,
  	"version_start_date" varchar,
  	"version_end_date" varchar,
  	"version_date_label" varchar,
  	"version_start_time" varchar,
  	"version_end_time" varchar,
  	"version_time_zone" varchar DEFAULT 'Europe/London',
  	"version_location" varchar,
  	"version_registration" "enum__events_v_version_registration" DEFAULT 'none',
  	"version_register_url" varchar,
  	"version_summary" varchar,
  	"version_about" varchar,
  	"version_recap" varchar,
  	"version_details" varchar,
  	"version_external_url" varchar,
  	"version_recording_url" varchar,
  	"version_article_url" varchar,
  	"version_slides_url" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__events_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_events_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "registrations" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"event_id" uuid NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"organisation" varchar NOT NULL,
  	"source" varchar,
  	"ip_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  DROP INDEX "ipHash_createdAt_idx";
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_upcoming_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_upcoming_short_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_upcoming_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_upcoming_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_upcoming_empty" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_past_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_past_short_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_past_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_past_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_past_empty" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_webinars_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_webinars_short_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_webinars_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_webinars_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_webinars_empty" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_articles_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_articles_short_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_articles_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_articles_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_articles_empty" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_empty_cta" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_upcoming_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_upcoming_short_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_upcoming_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_upcoming_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_upcoming_empty" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_past_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_past_short_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_past_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_past_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_past_empty" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_webinars_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_webinars_short_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_webinars_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_webinars_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_webinars_empty" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_articles_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_articles_short_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_articles_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_articles_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_articles_empty" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_empty_cta" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "events_id" uuid;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "registrations_id" uuid;
  ALTER TABLE "events_speakers" ADD CONSTRAINT "events_speakers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_agenda_sessions" ADD CONSTRAINT "events_agenda_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events_agenda"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_agenda" ADD CONSTRAINT "events_agenda_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_texts" ADD CONSTRAINT "events_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_version_speakers" ADD CONSTRAINT "_events_v_version_speakers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_version_agenda_sessions" ADD CONSTRAINT "_events_v_version_agenda_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v_version_agenda"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_version_agenda" ADD CONSTRAINT "_events_v_version_agenda_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v" ADD CONSTRAINT "_events_v_parent_id_events_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_texts" ADD CONSTRAINT "_events_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "registrations" ADD CONSTRAINT "registrations_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "events_speakers_order_idx" ON "events_speakers" USING btree ("_order");
  CREATE INDEX "events_speakers_parent_id_idx" ON "events_speakers" USING btree ("_parent_id");
  CREATE INDEX "events_agenda_sessions_order_idx" ON "events_agenda_sessions" USING btree ("_order");
  CREATE INDEX "events_agenda_sessions_parent_id_idx" ON "events_agenda_sessions" USING btree ("_parent_id");
  CREATE INDEX "events_agenda_order_idx" ON "events_agenda" USING btree ("_order");
  CREATE INDEX "events_agenda_parent_id_idx" ON "events_agenda" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "events_slug_idx" ON "events" USING btree ("slug");
  CREATE INDEX "events_updated_at_idx" ON "events" USING btree ("updated_at");
  CREATE INDEX "events_created_at_idx" ON "events" USING btree ("created_at");
  CREATE INDEX "events__status_idx" ON "events" USING btree ("_status");
  CREATE INDEX "events_texts_order_parent" ON "events_texts" USING btree ("order","parent_id");
  CREATE INDEX "_events_v_version_speakers_order_idx" ON "_events_v_version_speakers" USING btree ("_order");
  CREATE INDEX "_events_v_version_speakers_parent_id_idx" ON "_events_v_version_speakers" USING btree ("_parent_id");
  CREATE INDEX "_events_v_version_agenda_sessions_order_idx" ON "_events_v_version_agenda_sessions" USING btree ("_order");
  CREATE INDEX "_events_v_version_agenda_sessions_parent_id_idx" ON "_events_v_version_agenda_sessions" USING btree ("_parent_id");
  CREATE INDEX "_events_v_version_agenda_order_idx" ON "_events_v_version_agenda" USING btree ("_order");
  CREATE INDEX "_events_v_version_agenda_parent_id_idx" ON "_events_v_version_agenda" USING btree ("_parent_id");
  CREATE INDEX "_events_v_parent_idx" ON "_events_v" USING btree ("parent_id");
  CREATE INDEX "_events_v_version_version_slug_idx" ON "_events_v" USING btree ("version_slug");
  CREATE INDEX "_events_v_version_version_updated_at_idx" ON "_events_v" USING btree ("version_updated_at");
  CREATE INDEX "_events_v_version_version_created_at_idx" ON "_events_v" USING btree ("version_created_at");
  CREATE INDEX "_events_v_version_version__status_idx" ON "_events_v" USING btree ("version__status");
  CREATE INDEX "_events_v_created_at_idx" ON "_events_v" USING btree ("created_at");
  CREATE INDEX "_events_v_updated_at_idx" ON "_events_v" USING btree ("updated_at");
  CREATE INDEX "_events_v_latest_idx" ON "_events_v" USING btree ("latest");
  CREATE INDEX "_events_v_texts_order_parent" ON "_events_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "registrations_event_idx" ON "registrations" USING btree ("event_id");
  CREATE INDEX "registrations_ip_hash_idx" ON "registrations" USING btree ("ip_hash");
  CREATE INDEX "registrations_updated_at_idx" ON "registrations" USING btree ("updated_at");
  CREATE INDEX "registrations_created_at_idx" ON "registrations" USING btree ("created_at");
  CREATE INDEX "ipHash_createdAt_idx" ON "registrations" USING btree ("ip_hash","created_at");
  CREATE INDEX "event_email_idx" ON "registrations" USING btree ("event_id","email");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_registrations_fk" FOREIGN KEY ("registrations_id") REFERENCES "public"."registrations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "ipHash_createdAt_1_idx" ON "submissions" USING btree ("ip_hash","created_at");
  CREATE INDEX "payload_locked_documents_rels_events_id_idx" ON "payload_locked_documents_rels" USING btree ("events_id");
  CREATE INDEX "payload_locked_documents_rels_registrations_id_idx" ON "payload_locked_documents_rels" USING btree ("registrations_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "events_speakers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_agenda_sessions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_agenda" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v_version_speakers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v_version_agenda_sessions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v_version_agenda" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "registrations" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "events_speakers" CASCADE;
  DROP TABLE "events_agenda_sessions" CASCADE;
  DROP TABLE "events_agenda" CASCADE;
  DROP TABLE "events" CASCADE;
  DROP TABLE "events_texts" CASCADE;
  DROP TABLE "_events_v_version_speakers" CASCADE;
  DROP TABLE "_events_v_version_agenda_sessions" CASCADE;
  DROP TABLE "_events_v_version_agenda" CASCADE;
  DROP TABLE "_events_v" CASCADE;
  DROP TABLE "_events_v_texts" CASCADE;
  DROP TABLE "registrations" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_events_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_registrations_fk";
  
  DROP INDEX "ipHash_createdAt_1_idx";
  DROP INDEX "payload_locked_documents_rels_events_id_idx";
  DROP INDEX "payload_locked_documents_rels_registrations_id_idx";
  CREATE INDEX "ipHash_createdAt_idx" ON "submissions" USING btree ("ip_hash","created_at");
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_upcoming_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_upcoming_short_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_upcoming_heading";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_upcoming_intro";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_upcoming_empty";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_past_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_past_short_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_past_heading";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_past_intro";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_past_empty";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_webinars_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_webinars_short_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_webinars_heading";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_webinars_intro";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_webinars_empty";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_articles_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_articles_short_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_articles_heading";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_articles_intro";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_articles_empty";
  ALTER TABLE "site_pages" DROP COLUMN "events_empty_cta";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_upcoming_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_upcoming_short_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_upcoming_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_upcoming_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_upcoming_empty";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_past_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_past_short_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_past_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_past_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_past_empty";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_webinars_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_webinars_short_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_webinars_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_webinars_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_webinars_empty";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_articles_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_articles_short_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_articles_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_articles_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_articles_empty";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_empty_cta";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "events_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "registrations_id";
  DROP TYPE "public"."enum_events_type";
  DROP TYPE "public"."enum_events_kind";
  DROP TYPE "public"."enum_events_registration";
  DROP TYPE "public"."enum_events_status";
  DROP TYPE "public"."enum__events_v_version_type";
  DROP TYPE "public"."enum__events_v_version_kind";
  DROP TYPE "public"."enum__events_v_version_registration";
  DROP TYPE "public"."enum__events_v_version_status";`)
}
