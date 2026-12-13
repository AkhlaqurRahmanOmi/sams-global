import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_submissions_type" AS ENUM('demo', 'brochure', 'enquiry', 'programme');
  CREATE TYPE "public"."enum_submissions_org_type" AS ENUM('institution', 'agency', 'other');
  CREATE TYPE "public"."enum_submissions_page" AS ENUM('contact', 'book-a-demo');
  CREATE TABLE "site_pages_contact_demo_next" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_contact_brochure_next" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_contact_enquiry_next" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_contact_programme_next" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_contact_demo_next" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_contact_brochure_next" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_contact_enquiry_next" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_contact_programme_next" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "submissions" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"type" "enum_submissions_type" NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"organisation" varchar NOT NULL,
  	"org_type" "enum_submissions_org_type",
  	"role" varchar,
  	"message" varchar,
  	"page" "enum_submissions_page" NOT NULL,
  	"ip_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "submissions_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"products_id" uuid
  );
  
  ALTER TABLE "site_pages" ADD COLUMN "contact_demo_tab_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_demo_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_demo_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_demo_form_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_demo_submit_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_demo_success_text" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_brochure_tab_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_brochure_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_brochure_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_brochure_form_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_brochure_submit_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_brochure_success_text" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_enquiry_tab_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_enquiry_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_enquiry_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_enquiry_form_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_enquiry_submit_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_enquiry_success_text" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_programme_tab_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_programme_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_programme_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_programme_form_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_programme_submit_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_programme_success_text" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_next_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_direct_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "contact_privacy_note" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_demo_tab_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_demo_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_demo_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_demo_form_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_demo_submit_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_demo_success_text" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_brochure_tab_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_brochure_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_brochure_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_brochure_form_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_brochure_submit_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_brochure_success_text" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_enquiry_tab_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_enquiry_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_enquiry_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_enquiry_form_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_enquiry_submit_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_enquiry_success_text" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_programme_tab_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_programme_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_programme_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_programme_form_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_programme_submit_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_programme_success_text" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_next_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_direct_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_contact_privacy_note" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "submissions_id" uuid;
  ALTER TABLE "site_pages_contact_demo_next" ADD CONSTRAINT "site_pages_contact_demo_next_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_contact_brochure_next" ADD CONSTRAINT "site_pages_contact_brochure_next_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_contact_enquiry_next" ADD CONSTRAINT "site_pages_contact_enquiry_next_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_contact_programme_next" ADD CONSTRAINT "site_pages_contact_programme_next_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_contact_demo_next" ADD CONSTRAINT "_site_pages_v_version_contact_demo_next_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_contact_brochure_next" ADD CONSTRAINT "_site_pages_v_version_contact_brochure_next_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_contact_enquiry_next" ADD CONSTRAINT "_site_pages_v_version_contact_enquiry_next_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_contact_programme_next" ADD CONSTRAINT "_site_pages_v_version_contact_programme_next_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "submissions_rels" ADD CONSTRAINT "submissions_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "submissions_rels" ADD CONSTRAINT "submissions_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_pages_contact_demo_next_order_idx" ON "site_pages_contact_demo_next" USING btree ("_order");
  CREATE INDEX "site_pages_contact_demo_next_parent_id_idx" ON "site_pages_contact_demo_next" USING btree ("_parent_id");
  CREATE INDEX "site_pages_contact_brochure_next_order_idx" ON "site_pages_contact_brochure_next" USING btree ("_order");
  CREATE INDEX "site_pages_contact_brochure_next_parent_id_idx" ON "site_pages_contact_brochure_next" USING btree ("_parent_id");
  CREATE INDEX "site_pages_contact_enquiry_next_order_idx" ON "site_pages_contact_enquiry_next" USING btree ("_order");
  CREATE INDEX "site_pages_contact_enquiry_next_parent_id_idx" ON "site_pages_contact_enquiry_next" USING btree ("_parent_id");
  CREATE INDEX "site_pages_contact_programme_next_order_idx" ON "site_pages_contact_programme_next" USING btree ("_order");
  CREATE INDEX "site_pages_contact_programme_next_parent_id_idx" ON "site_pages_contact_programme_next" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_contact_demo_next_order_idx" ON "_site_pages_v_version_contact_demo_next" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_contact_demo_next_parent_id_idx" ON "_site_pages_v_version_contact_demo_next" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_contact_brochure_next_order_idx" ON "_site_pages_v_version_contact_brochure_next" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_contact_brochure_next_parent_id_idx" ON "_site_pages_v_version_contact_brochure_next" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_contact_enquiry_next_order_idx" ON "_site_pages_v_version_contact_enquiry_next" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_contact_enquiry_next_parent_id_idx" ON "_site_pages_v_version_contact_enquiry_next" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_contact_programme_next_order_idx" ON "_site_pages_v_version_contact_programme_next" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_contact_programme_next_parent_id_idx" ON "_site_pages_v_version_contact_programme_next" USING btree ("_parent_id");
  CREATE INDEX "submissions_ip_hash_idx" ON "submissions" USING btree ("ip_hash");
  CREATE INDEX "submissions_updated_at_idx" ON "submissions" USING btree ("updated_at");
  CREATE INDEX "submissions_created_at_idx" ON "submissions" USING btree ("created_at");
  CREATE INDEX "ipHash_createdAt_idx" ON "submissions" USING btree ("ip_hash","created_at");
  CREATE INDEX "submissions_rels_order_idx" ON "submissions_rels" USING btree ("order");
  CREATE INDEX "submissions_rels_parent_idx" ON "submissions_rels" USING btree ("parent_id");
  CREATE INDEX "submissions_rels_path_idx" ON "submissions_rels" USING btree ("path");
  CREATE INDEX "submissions_rels_products_id_idx" ON "submissions_rels" USING btree ("products_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_submissions_fk" FOREIGN KEY ("submissions_id") REFERENCES "public"."submissions"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_submissions_id_idx" ON "payload_locked_documents_rels" USING btree ("submissions_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_pages_contact_demo_next" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_contact_brochure_next" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_contact_enquiry_next" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_contact_programme_next" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_contact_demo_next" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_contact_brochure_next" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_contact_enquiry_next" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_contact_programme_next" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "submissions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "submissions_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "site_pages_contact_demo_next" CASCADE;
  DROP TABLE "site_pages_contact_brochure_next" CASCADE;
  DROP TABLE "site_pages_contact_enquiry_next" CASCADE;
  DROP TABLE "site_pages_contact_programme_next" CASCADE;
  DROP TABLE "_site_pages_v_version_contact_demo_next" CASCADE;
  DROP TABLE "_site_pages_v_version_contact_brochure_next" CASCADE;
  DROP TABLE "_site_pages_v_version_contact_enquiry_next" CASCADE;
  DROP TABLE "_site_pages_v_version_contact_programme_next" CASCADE;
  DROP TABLE "submissions" CASCADE;
  DROP TABLE "submissions_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_submissions_fk";
  
  DROP INDEX "payload_locked_documents_rels_submissions_id_idx";
  ALTER TABLE "site_pages" DROP COLUMN "contact_demo_tab_label";
  ALTER TABLE "site_pages" DROP COLUMN "contact_demo_heading";
  ALTER TABLE "site_pages" DROP COLUMN "contact_demo_intro";
  ALTER TABLE "site_pages" DROP COLUMN "contact_demo_form_intro";
  ALTER TABLE "site_pages" DROP COLUMN "contact_demo_submit_label";
  ALTER TABLE "site_pages" DROP COLUMN "contact_demo_success_text";
  ALTER TABLE "site_pages" DROP COLUMN "contact_brochure_tab_label";
  ALTER TABLE "site_pages" DROP COLUMN "contact_brochure_heading";
  ALTER TABLE "site_pages" DROP COLUMN "contact_brochure_intro";
  ALTER TABLE "site_pages" DROP COLUMN "contact_brochure_form_intro";
  ALTER TABLE "site_pages" DROP COLUMN "contact_brochure_submit_label";
  ALTER TABLE "site_pages" DROP COLUMN "contact_brochure_success_text";
  ALTER TABLE "site_pages" DROP COLUMN "contact_enquiry_tab_label";
  ALTER TABLE "site_pages" DROP COLUMN "contact_enquiry_heading";
  ALTER TABLE "site_pages" DROP COLUMN "contact_enquiry_intro";
  ALTER TABLE "site_pages" DROP COLUMN "contact_enquiry_form_intro";
  ALTER TABLE "site_pages" DROP COLUMN "contact_enquiry_submit_label";
  ALTER TABLE "site_pages" DROP COLUMN "contact_enquiry_success_text";
  ALTER TABLE "site_pages" DROP COLUMN "contact_programme_tab_label";
  ALTER TABLE "site_pages" DROP COLUMN "contact_programme_heading";
  ALTER TABLE "site_pages" DROP COLUMN "contact_programme_intro";
  ALTER TABLE "site_pages" DROP COLUMN "contact_programme_form_intro";
  ALTER TABLE "site_pages" DROP COLUMN "contact_programme_submit_label";
  ALTER TABLE "site_pages" DROP COLUMN "contact_programme_success_text";
  ALTER TABLE "site_pages" DROP COLUMN "contact_next_heading";
  ALTER TABLE "site_pages" DROP COLUMN "contact_direct_heading";
  ALTER TABLE "site_pages" DROP COLUMN "contact_privacy_note";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_demo_tab_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_demo_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_demo_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_demo_form_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_demo_submit_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_demo_success_text";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_brochure_tab_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_brochure_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_brochure_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_brochure_form_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_brochure_submit_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_brochure_success_text";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_enquiry_tab_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_enquiry_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_enquiry_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_enquiry_form_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_enquiry_submit_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_enquiry_success_text";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_programme_tab_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_programme_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_programme_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_programme_form_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_programme_submit_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_programme_success_text";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_next_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_direct_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_contact_privacy_note";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "submissions_id";
  DROP TYPE "public"."enum_submissions_type";
  DROP TYPE "public"."enum_submissions_org_type";
  DROP TYPE "public"."enum_submissions_page";`)
}
