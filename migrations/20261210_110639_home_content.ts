import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "site_pages_home_doors" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"text" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_home_compliance_pillars" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"body" varchar
  );
  
  CREATE TABLE "site_pages_home_strategy_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"body" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_home_doors" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"label" varchar,
  	"text" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_home_compliance_pillars" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"body" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_home_strategy_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"body" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "site_pages" ADD COLUMN "home_in_action_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_products_eyebrow" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_products_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_products_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_products_institutions_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_products_agencies_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_programme_card_eyebrow" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_programme_card_title" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_programme_card_body" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_programme_card_institutions_href" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_programme_card_agencies_href" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_expander_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_expander_open_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_expander_close_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_compliance_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_compliance_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_strategy_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_strategy_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_demo_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_demo_text" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_demo_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "home_demo_href" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_in_action_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_products_eyebrow" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_products_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_products_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_products_institutions_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_products_agencies_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_programme_card_eyebrow" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_programme_card_title" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_programme_card_body" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_programme_card_institutions_href" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_programme_card_agencies_href" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_expander_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_expander_open_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_expander_close_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_compliance_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_compliance_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_strategy_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_strategy_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_demo_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_demo_text" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_demo_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_home_demo_href" varchar;
  ALTER TABLE "site_pages_home_doors" ADD CONSTRAINT "site_pages_home_doors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_home_compliance_pillars" ADD CONSTRAINT "site_pages_home_compliance_pillars_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_home_strategy_values" ADD CONSTRAINT "site_pages_home_strategy_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_home_doors" ADD CONSTRAINT "_site_pages_v_version_home_doors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_home_compliance_pillars" ADD CONSTRAINT "_site_pages_v_version_home_compliance_pillars_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_home_strategy_values" ADD CONSTRAINT "_site_pages_v_version_home_strategy_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_pages_home_doors_order_idx" ON "site_pages_home_doors" USING btree ("_order");
  CREATE INDEX "site_pages_home_doors_parent_id_idx" ON "site_pages_home_doors" USING btree ("_parent_id");
  CREATE INDEX "site_pages_home_compliance_pillars_order_idx" ON "site_pages_home_compliance_pillars" USING btree ("_order");
  CREATE INDEX "site_pages_home_compliance_pillars_parent_id_idx" ON "site_pages_home_compliance_pillars" USING btree ("_parent_id");
  CREATE INDEX "site_pages_home_strategy_values_order_idx" ON "site_pages_home_strategy_values" USING btree ("_order");
  CREATE INDEX "site_pages_home_strategy_values_parent_id_idx" ON "site_pages_home_strategy_values" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_home_doors_order_idx" ON "_site_pages_v_version_home_doors" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_home_doors_parent_id_idx" ON "_site_pages_v_version_home_doors" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_home_compliance_pillars_order_idx" ON "_site_pages_v_version_home_compliance_pillars" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_home_compliance_pillars_parent_id_idx" ON "_site_pages_v_version_home_compliance_pillars" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_home_strategy_values_order_idx" ON "_site_pages_v_version_home_strategy_values" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_home_strategy_values_parent_id_idx" ON "_site_pages_v_version_home_strategy_values" USING btree ("_parent_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "site_pages_home_doors" CASCADE;
  DROP TABLE "site_pages_home_compliance_pillars" CASCADE;
  DROP TABLE "site_pages_home_strategy_values" CASCADE;
  DROP TABLE "_site_pages_v_version_home_doors" CASCADE;
  DROP TABLE "_site_pages_v_version_home_compliance_pillars" CASCADE;
  DROP TABLE "_site_pages_v_version_home_strategy_values" CASCADE;
  ALTER TABLE "site_pages" DROP COLUMN "home_in_action_heading";
  ALTER TABLE "site_pages" DROP COLUMN "home_products_eyebrow";
  ALTER TABLE "site_pages" DROP COLUMN "home_products_heading";
  ALTER TABLE "site_pages" DROP COLUMN "home_products_intro";
  ALTER TABLE "site_pages" DROP COLUMN "home_products_institutions_heading";
  ALTER TABLE "site_pages" DROP COLUMN "home_products_agencies_heading";
  ALTER TABLE "site_pages" DROP COLUMN "home_programme_card_eyebrow";
  ALTER TABLE "site_pages" DROP COLUMN "home_programme_card_title";
  ALTER TABLE "site_pages" DROP COLUMN "home_programme_card_body";
  ALTER TABLE "site_pages" DROP COLUMN "home_programme_card_institutions_href";
  ALTER TABLE "site_pages" DROP COLUMN "home_programme_card_agencies_href";
  ALTER TABLE "site_pages" DROP COLUMN "home_expander_intro";
  ALTER TABLE "site_pages" DROP COLUMN "home_expander_open_label";
  ALTER TABLE "site_pages" DROP COLUMN "home_expander_close_label";
  ALTER TABLE "site_pages" DROP COLUMN "home_compliance_heading";
  ALTER TABLE "site_pages" DROP COLUMN "home_compliance_intro";
  ALTER TABLE "site_pages" DROP COLUMN "home_strategy_heading";
  ALTER TABLE "site_pages" DROP COLUMN "home_strategy_intro";
  ALTER TABLE "site_pages" DROP COLUMN "home_demo_heading";
  ALTER TABLE "site_pages" DROP COLUMN "home_demo_text";
  ALTER TABLE "site_pages" DROP COLUMN "home_demo_label";
  ALTER TABLE "site_pages" DROP COLUMN "home_demo_href";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_in_action_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_products_eyebrow";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_products_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_products_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_products_institutions_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_products_agencies_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_programme_card_eyebrow";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_programme_card_title";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_programme_card_body";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_programme_card_institutions_href";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_programme_card_agencies_href";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_expander_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_expander_open_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_expander_close_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_compliance_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_compliance_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_strategy_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_strategy_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_demo_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_demo_text";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_demo_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_home_demo_href";`)
}
