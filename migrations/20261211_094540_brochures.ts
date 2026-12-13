import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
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
