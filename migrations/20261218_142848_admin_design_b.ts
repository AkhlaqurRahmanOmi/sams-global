import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_testimonial_order_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__testimonial_order_v_version_status" AS ENUM('draft', 'published');
  ALTER TYPE "public"."enum_users_account_status" ADD VALUE 'invited' BEFORE 'suspended';
  CREATE TABLE "events_tracking_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "_events_v_version_tracking_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"key" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "brochure_versions" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"brochure_id" uuid NOT NULL,
  	"version" numeric NOT NULL,
  	"file_id" uuid NOT NULL,
  	"page_count" numeric,
  	"size_bytes" numeric,
  	"published_at" timestamp(3) with time zone NOT NULL,
  	"published_by_id" uuid,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "testimonial_order" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"_status" "enum_testimonial_order_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "testimonial_order_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"testimonials_id" uuid
  );
  
  CREATE TABLE "_testimonial_order_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"version__status" "enum__testimonial_order_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_testimonial_order_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"testimonials_id" uuid
  );
  
  ALTER TABLE "organisations" ADD COLUMN "partner_order" numeric DEFAULT 0;
  ALTER TABLE "_organisations_v" ADD COLUMN "version_partner_order" numeric DEFAULT 0;
  ALTER TABLE "brochures" ADD COLUMN "use_cover_from_pdf" boolean DEFAULT true;
  ALTER TABLE "brochures" ADD COLUMN "page_one_cover_id" uuid;
  ALTER TABLE "_brochures_v" ADD COLUMN "version_use_cover_from_pdf" boolean DEFAULT true;
  ALTER TABLE "_brochures_v" ADD COLUMN "version_page_one_cover_id" uuid;
  ALTER TABLE "brochure_files" ADD COLUMN "page_count" numeric;
  ALTER TABLE "brochure_files" ADD COLUMN "page_one_cover_id" uuid;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "brochure_versions_id" uuid;
  ALTER TABLE "events_tracking_links" ADD CONSTRAINT "events_tracking_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_version_tracking_links" ADD CONSTRAINT "_events_v_version_tracking_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "brochure_versions" ADD CONSTRAINT "brochure_versions_brochure_id_brochures_id_fk" FOREIGN KEY ("brochure_id") REFERENCES "public"."brochures"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "brochure_versions" ADD CONSTRAINT "brochure_versions_file_id_brochure_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."brochure_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "brochure_versions" ADD CONSTRAINT "brochure_versions_published_by_id_users_id_fk" FOREIGN KEY ("published_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "testimonial_order_rels" ADD CONSTRAINT "testimonial_order_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."testimonial_order"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "testimonial_order_rels" ADD CONSTRAINT "testimonial_order_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_testimonial_order_v_rels" ADD CONSTRAINT "_testimonial_order_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_testimonial_order_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_testimonial_order_v_rels" ADD CONSTRAINT "_testimonial_order_v_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "events_tracking_links_order_idx" ON "events_tracking_links" USING btree ("_order");
  CREATE INDEX "events_tracking_links_parent_id_idx" ON "events_tracking_links" USING btree ("_parent_id");
  CREATE INDEX "_events_v_version_tracking_links_order_idx" ON "_events_v_version_tracking_links" USING btree ("_order");
  CREATE INDEX "_events_v_version_tracking_links_parent_id_idx" ON "_events_v_version_tracking_links" USING btree ("_parent_id");
  CREATE INDEX "brochure_versions_brochure_idx" ON "brochure_versions" USING btree ("brochure_id");
  CREATE INDEX "brochure_versions_file_idx" ON "brochure_versions" USING btree ("file_id");
  CREATE INDEX "brochure_versions_published_by_idx" ON "brochure_versions" USING btree ("published_by_id");
  CREATE INDEX "brochure_versions_updated_at_idx" ON "brochure_versions" USING btree ("updated_at");
  CREATE INDEX "brochure_versions_created_at_idx" ON "brochure_versions" USING btree ("created_at");
  CREATE INDEX "testimonial_order__status_idx" ON "testimonial_order" USING btree ("_status");
  CREATE INDEX "testimonial_order_rels_order_idx" ON "testimonial_order_rels" USING btree ("order");
  CREATE INDEX "testimonial_order_rels_parent_idx" ON "testimonial_order_rels" USING btree ("parent_id");
  CREATE INDEX "testimonial_order_rels_path_idx" ON "testimonial_order_rels" USING btree ("path");
  CREATE INDEX "testimonial_order_rels_testimonials_id_idx" ON "testimonial_order_rels" USING btree ("testimonials_id");
  CREATE INDEX "_testimonial_order_v_version_version__status_idx" ON "_testimonial_order_v" USING btree ("version__status");
  CREATE INDEX "_testimonial_order_v_created_at_idx" ON "_testimonial_order_v" USING btree ("created_at");
  CREATE INDEX "_testimonial_order_v_updated_at_idx" ON "_testimonial_order_v" USING btree ("updated_at");
  CREATE INDEX "_testimonial_order_v_latest_idx" ON "_testimonial_order_v" USING btree ("latest");
  CREATE INDEX "_testimonial_order_v_rels_order_idx" ON "_testimonial_order_v_rels" USING btree ("order");
  CREATE INDEX "_testimonial_order_v_rels_parent_idx" ON "_testimonial_order_v_rels" USING btree ("parent_id");
  CREATE INDEX "_testimonial_order_v_rels_path_idx" ON "_testimonial_order_v_rels" USING btree ("path");
  CREATE INDEX "_testimonial_order_v_rels_testimonials_id_idx" ON "_testimonial_order_v_rels" USING btree ("testimonials_id");
  ALTER TABLE "brochures" ADD CONSTRAINT "brochures_page_one_cover_id_media_id_fk" FOREIGN KEY ("page_one_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_brochures_v" ADD CONSTRAINT "_brochures_v_version_page_one_cover_id_media_id_fk" FOREIGN KEY ("version_page_one_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "brochure_files" ADD CONSTRAINT "brochure_files_page_one_cover_id_media_id_fk" FOREIGN KEY ("page_one_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_brochure_versions_fk" FOREIGN KEY ("brochure_versions_id") REFERENCES "public"."brochure_versions"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "brochures_page_one_cover_idx" ON "brochures" USING btree ("page_one_cover_id");
  CREATE INDEX "_brochures_v_version_version_page_one_cover_idx" ON "_brochures_v" USING btree ("version_page_one_cover_id");
  CREATE INDEX "brochure_files_page_one_cover_idx" ON "brochure_files" USING btree ("page_one_cover_id");
  CREATE INDEX "payload_locked_documents_rels_brochure_versions_id_idx" ON "payload_locked_documents_rels" USING btree ("brochure_versions_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "events_tracking_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v_version_tracking_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "brochure_versions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "testimonial_order" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "testimonial_order_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_testimonial_order_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_testimonial_order_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "events_tracking_links" CASCADE;
  DROP TABLE "_events_v_version_tracking_links" CASCADE;
  DROP TABLE "brochure_versions" CASCADE;
  DROP TABLE "testimonial_order" CASCADE;
  DROP TABLE "testimonial_order_rels" CASCADE;
  DROP TABLE "_testimonial_order_v" CASCADE;
  DROP TABLE "_testimonial_order_v_rels" CASCADE;
  ALTER TABLE "brochures" DROP CONSTRAINT "brochures_page_one_cover_id_media_id_fk";
  
  ALTER TABLE "_brochures_v" DROP CONSTRAINT "_brochures_v_version_page_one_cover_id_media_id_fk";
  
  ALTER TABLE "brochure_files" DROP CONSTRAINT "brochure_files_page_one_cover_id_media_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_brochure_versions_fk";
  
  ALTER TABLE "users" ALTER COLUMN "account_status" SET DATA TYPE text;
  ALTER TABLE "users" ALTER COLUMN "account_status" SET DEFAULT 'active'::text;
  DROP TYPE "public"."enum_users_account_status";
  CREATE TYPE "public"."enum_users_account_status" AS ENUM('active', 'suspended');
  ALTER TABLE "users" ALTER COLUMN "account_status" SET DEFAULT 'active'::"public"."enum_users_account_status";
  ALTER TABLE "users" ALTER COLUMN "account_status" SET DATA TYPE "public"."enum_users_account_status" USING "account_status"::"public"."enum_users_account_status";
  DROP INDEX "brochures_page_one_cover_idx";
  DROP INDEX "_brochures_v_version_version_page_one_cover_idx";
  DROP INDEX "brochure_files_page_one_cover_idx";
  DROP INDEX "payload_locked_documents_rels_brochure_versions_id_idx";
  ALTER TABLE "organisations" DROP COLUMN "partner_order";
  ALTER TABLE "_organisations_v" DROP COLUMN "version_partner_order";
  ALTER TABLE "brochures" DROP COLUMN "use_cover_from_pdf";
  ALTER TABLE "brochures" DROP COLUMN "page_one_cover_id";
  ALTER TABLE "_brochures_v" DROP COLUMN "version_use_cover_from_pdf";
  ALTER TABLE "_brochures_v" DROP COLUMN "version_page_one_cover_id";
  ALTER TABLE "brochure_files" DROP COLUMN "page_count";
  ALTER TABLE "brochure_files" DROP COLUMN "page_one_cover_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "brochure_versions_id";
  DROP TYPE "public"."enum_testimonial_order_status";
  DROP TYPE "public"."enum__testimonial_order_v_version_status";`)
}
