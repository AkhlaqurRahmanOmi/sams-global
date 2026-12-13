import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_pages_institutions_uses_items_illustration" AS ENUM('manage-records', 'planner-trip', 'pay-match', 'crm-capture', 'crm-followups', 'crm-applications');
  CREATE TYPE "public"."enum_site_pages_agencies_tiles_items_illustration" AS ENUM('manage-records', 'planner-trip', 'pay-match', 'crm-capture', 'crm-followups', 'crm-applications');
  CREATE TYPE "public"."enum__site_pages_v_version_institutions_uses_items_illustration" AS ENUM('manage-records', 'planner-trip', 'pay-match', 'crm-capture', 'crm-followups', 'crm-applications');
  CREATE TYPE "public"."enum__site_pages_v_version_agencies_tiles_items_illustration" AS ENUM('manage-records', 'planner-trip', 'pay-match', 'crm-capture', 'crm-followups', 'crm-applications');
  CREATE TABLE "site_pages_institutions_products_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" uuid,
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar
  );
  
  CREATE TABLE "site_pages_institutions_uses_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" uuid,
  	"illustration" "enum_site_pages_institutions_uses_items_illustration",
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar
  );
  
  CREATE TABLE "site_pages_agencies_workflow_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_agencies_tiles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"illustration" "enum_site_pages_agencies_tiles_items_illustration",
  	"heading" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_institutions_products_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"product_id" uuid,
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_institutions_uses_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"product_id" uuid,
  	"illustration" "enum__site_pages_v_version_institutions_uses_items_illustration",
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_agencies_workflow_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_agencies_tiles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"illustration" "enum__site_pages_v_version_agencies_tiles_items_illustration",
  	"heading" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "site_pages" ADD COLUMN "institutions_products_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_products_independence" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_uses_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_uses_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_programme_eyebrow" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_programme_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_programme_text" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_programme_link_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_programme_href" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_demo_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_demo_text" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_demo_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_demo_href" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_workflow_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_workflow_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_workflow_badge" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_workflow_primary_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_workflow_primary_href" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_workflow_secondary_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_workflow_secondary_href" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_tiles_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_tiles_link_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_tiles_href" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_programme_eyebrow" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_programme_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_programme_text" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_programme_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_programme_href" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_products_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_products_independence" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_uses_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_uses_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_programme_eyebrow" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_programme_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_programme_text" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_programme_link_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_programme_href" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_demo_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_demo_text" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_demo_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_demo_href" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_workflow_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_workflow_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_workflow_badge" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_workflow_primary_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_workflow_primary_href" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_workflow_secondary_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_workflow_secondary_href" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_tiles_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_tiles_link_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_tiles_href" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_programme_eyebrow" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_programme_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_programme_text" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_programme_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_programme_href" varchar;
  ALTER TABLE "site_pages_institutions_products_items" ADD CONSTRAINT "site_pages_institutions_products_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_institutions_products_items" ADD CONSTRAINT "site_pages_institutions_products_items_product_id_p_be2e6746_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages_institutions_uses_items" ADD CONSTRAINT "site_pages_institutions_uses_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages_institutions_uses_items" ADD CONSTRAINT "site_pages_institutions_uses_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_agencies_workflow_stages" ADD CONSTRAINT "site_pages_agencies_workflow_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_agencies_tiles_items" ADD CONSTRAINT "site_pages_agencies_tiles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_institutions_products_items" ADD CONSTRAINT "_site_pages_v_version_institutions_products_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_institutions_products_items" ADD CONSTRAINT "_site_pages_v_version_institutions_products_items_p_4827eba7_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_institutions_uses_items" ADD CONSTRAINT "_site_pages_v_version_institutions_uses_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_institutions_uses_items" ADD CONSTRAINT "_site_pages_v_version_institutions_uses_items_produ_1c35496f_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_agencies_workflow_stages" ADD CONSTRAINT "_site_pages_v_version_agencies_workflow_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_agencies_tiles_items" ADD CONSTRAINT "_site_pages_v_version_agencies_tiles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_pages_institutions_products_items_order_idx" ON "site_pages_institutions_products_items" USING btree ("_order");
  CREATE INDEX "site_pages_institutions_products_items_parent_id_idx" ON "site_pages_institutions_products_items" USING btree ("_parent_id");
  CREATE INDEX "site_pages_institutions_products_items_product_idx" ON "site_pages_institutions_products_items" USING btree ("product_id");
  CREATE INDEX "site_pages_institutions_uses_items_order_idx" ON "site_pages_institutions_uses_items" USING btree ("_order");
  CREATE INDEX "site_pages_institutions_uses_items_parent_id_idx" ON "site_pages_institutions_uses_items" USING btree ("_parent_id");
  CREATE INDEX "site_pages_institutions_uses_items_product_idx" ON "site_pages_institutions_uses_items" USING btree ("product_id");
  CREATE INDEX "site_pages_agencies_workflow_stages_order_idx" ON "site_pages_agencies_workflow_stages" USING btree ("_order");
  CREATE INDEX "site_pages_agencies_workflow_stages_parent_id_idx" ON "site_pages_agencies_workflow_stages" USING btree ("_parent_id");
  CREATE INDEX "site_pages_agencies_tiles_items_order_idx" ON "site_pages_agencies_tiles_items" USING btree ("_order");
  CREATE INDEX "site_pages_agencies_tiles_items_parent_id_idx" ON "site_pages_agencies_tiles_items" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_institutions_products_items_order_idx" ON "_site_pages_v_version_institutions_products_items" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_institutions_products_items_parent_id_idx" ON "_site_pages_v_version_institutions_products_items" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_institutions_products_items_produc_idx" ON "_site_pages_v_version_institutions_products_items" USING btree ("product_id");
  CREATE INDEX "_site_pages_v_version_institutions_uses_items_order_idx" ON "_site_pages_v_version_institutions_uses_items" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_institutions_uses_items_parent_id_idx" ON "_site_pages_v_version_institutions_uses_items" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_institutions_uses_items_product_idx" ON "_site_pages_v_version_institutions_uses_items" USING btree ("product_id");
  CREATE INDEX "_site_pages_v_version_agencies_workflow_stages_order_idx" ON "_site_pages_v_version_agencies_workflow_stages" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_agencies_workflow_stages_parent_id_idx" ON "_site_pages_v_version_agencies_workflow_stages" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_agencies_tiles_items_order_idx" ON "_site_pages_v_version_agencies_tiles_items" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_agencies_tiles_items_parent_id_idx" ON "_site_pages_v_version_agencies_tiles_items" USING btree ("_parent_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "site_pages_institutions_products_items" CASCADE;
  DROP TABLE "site_pages_institutions_uses_items" CASCADE;
  DROP TABLE "site_pages_agencies_workflow_stages" CASCADE;
  DROP TABLE "site_pages_agencies_tiles_items" CASCADE;
  DROP TABLE "_site_pages_v_version_institutions_products_items" CASCADE;
  DROP TABLE "_site_pages_v_version_institutions_uses_items" CASCADE;
  DROP TABLE "_site_pages_v_version_agencies_workflow_stages" CASCADE;
  DROP TABLE "_site_pages_v_version_agencies_tiles_items" CASCADE;
  ALTER TABLE "site_pages" DROP COLUMN "institutions_products_heading";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_products_independence";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_uses_heading";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_uses_intro";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_programme_eyebrow";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_programme_heading";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_programme_text";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_programme_link_label";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_programme_href";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_demo_heading";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_demo_text";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_demo_label";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_demo_href";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_workflow_heading";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_workflow_intro";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_workflow_badge";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_workflow_primary_label";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_workflow_primary_href";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_workflow_secondary_label";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_workflow_secondary_href";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_tiles_heading";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_tiles_link_label";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_tiles_href";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_programme_eyebrow";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_programme_heading";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_programme_text";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_programme_label";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_programme_href";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_products_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_products_independence";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_uses_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_uses_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_programme_eyebrow";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_programme_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_programme_text";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_programme_link_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_programme_href";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_demo_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_demo_text";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_demo_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_demo_href";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_workflow_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_workflow_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_workflow_badge";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_workflow_primary_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_workflow_primary_href";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_workflow_secondary_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_workflow_secondary_href";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_tiles_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_tiles_link_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_tiles_href";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_programme_eyebrow";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_programme_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_programme_text";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_programme_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_programme_href";
  DROP TYPE "public"."enum_site_pages_institutions_uses_items_illustration";
  DROP TYPE "public"."enum_site_pages_agencies_tiles_items_illustration";
  DROP TYPE "public"."enum__site_pages_v_version_institutions_uses_items_illustration";
  DROP TYPE "public"."enum__site_pages_v_version_agencies_tiles_items_illustration";`)
}
