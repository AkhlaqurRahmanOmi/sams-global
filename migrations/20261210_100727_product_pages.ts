import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_products_how_style" AS ENUM('steps', 'flow');
  CREATE TYPE "public"."enum__products_v_version_how_style" AS ENUM('steps', 'flow');
  CREATE TABLE "products_how_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "products_how_flow" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "products_detail_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "products_start_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "_products_v_version_how_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_products_v_version_how_flow" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_products_v_version_detail_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_products_v_version_start_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "products" ADD COLUMN "card_line" varchar;
  ALTER TABLE "products" ADD COLUMN "card_body" varchar;
  ALTER TABLE "products" ADD COLUMN "preview_heading" varchar;
  ALTER TABLE "products" ADD COLUMN "preview_text" varchar;
  ALTER TABLE "products" ADD COLUMN "preview_example" varchar;
  ALTER TABLE "products" ADD COLUMN "how_heading" varchar;
  ALTER TABLE "products" ADD COLUMN "how_style" "enum_products_how_style" DEFAULT 'steps';
  ALTER TABLE "products" ADD COLUMN "example_heading" varchar;
  ALTER TABLE "products" ADD COLUMN "example_text" varchar;
  ALTER TABLE "products" ADD COLUMN "detail_heading" varchar;
  ALTER TABLE "products" ADD COLUMN "detail_intro" varchar;
  ALTER TABLE "products" ADD COLUMN "start_heading" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_card_line" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_card_body" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_preview_heading" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_preview_text" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_preview_example" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_how_heading" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_how_style" "enum__products_v_version_how_style" DEFAULT 'steps';
  ALTER TABLE "_products_v" ADD COLUMN "version_example_heading" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_example_text" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_detail_heading" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_detail_intro" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_start_heading" varchar;
  ALTER TABLE "products_how_steps" ADD CONSTRAINT "products_how_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_how_flow" ADD CONSTRAINT "products_how_flow_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_detail_points" ADD CONSTRAINT "products_detail_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_start_steps" ADD CONSTRAINT "products_start_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_how_steps" ADD CONSTRAINT "_products_v_version_how_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_how_flow" ADD CONSTRAINT "_products_v_version_how_flow_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_detail_points" ADD CONSTRAINT "_products_v_version_detail_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_start_steps" ADD CONSTRAINT "_products_v_version_start_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "products_how_steps_order_idx" ON "products_how_steps" USING btree ("_order");
  CREATE INDEX "products_how_steps_parent_id_idx" ON "products_how_steps" USING btree ("_parent_id");
  CREATE INDEX "products_how_flow_order_idx" ON "products_how_flow" USING btree ("_order");
  CREATE INDEX "products_how_flow_parent_id_idx" ON "products_how_flow" USING btree ("_parent_id");
  CREATE INDEX "products_detail_points_order_idx" ON "products_detail_points" USING btree ("_order");
  CREATE INDEX "products_detail_points_parent_id_idx" ON "products_detail_points" USING btree ("_parent_id");
  CREATE INDEX "products_start_steps_order_idx" ON "products_start_steps" USING btree ("_order");
  CREATE INDEX "products_start_steps_parent_id_idx" ON "products_start_steps" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_how_steps_order_idx" ON "_products_v_version_how_steps" USING btree ("_order");
  CREATE INDEX "_products_v_version_how_steps_parent_id_idx" ON "_products_v_version_how_steps" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_how_flow_order_idx" ON "_products_v_version_how_flow" USING btree ("_order");
  CREATE INDEX "_products_v_version_how_flow_parent_id_idx" ON "_products_v_version_how_flow" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_detail_points_order_idx" ON "_products_v_version_detail_points" USING btree ("_order");
  CREATE INDEX "_products_v_version_detail_points_parent_id_idx" ON "_products_v_version_detail_points" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_start_steps_order_idx" ON "_products_v_version_start_steps" USING btree ("_order");
  CREATE INDEX "_products_v_version_start_steps_parent_id_idx" ON "_products_v_version_start_steps" USING btree ("_parent_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "products_how_steps" CASCADE;
  DROP TABLE "products_how_flow" CASCADE;
  DROP TABLE "products_detail_points" CASCADE;
  DROP TABLE "products_start_steps" CASCADE;
  DROP TABLE "_products_v_version_how_steps" CASCADE;
  DROP TABLE "_products_v_version_how_flow" CASCADE;
  DROP TABLE "_products_v_version_detail_points" CASCADE;
  DROP TABLE "_products_v_version_start_steps" CASCADE;
  ALTER TABLE "products" DROP COLUMN "card_line";
  ALTER TABLE "products" DROP COLUMN "card_body";
  ALTER TABLE "products" DROP COLUMN "preview_heading";
  ALTER TABLE "products" DROP COLUMN "preview_text";
  ALTER TABLE "products" DROP COLUMN "preview_example";
  ALTER TABLE "products" DROP COLUMN "how_heading";
  ALTER TABLE "products" DROP COLUMN "how_style";
  ALTER TABLE "products" DROP COLUMN "example_heading";
  ALTER TABLE "products" DROP COLUMN "example_text";
  ALTER TABLE "products" DROP COLUMN "detail_heading";
  ALTER TABLE "products" DROP COLUMN "detail_intro";
  ALTER TABLE "products" DROP COLUMN "start_heading";
  ALTER TABLE "_products_v" DROP COLUMN "version_card_line";
  ALTER TABLE "_products_v" DROP COLUMN "version_card_body";
  ALTER TABLE "_products_v" DROP COLUMN "version_preview_heading";
  ALTER TABLE "_products_v" DROP COLUMN "version_preview_text";
  ALTER TABLE "_products_v" DROP COLUMN "version_preview_example";
  ALTER TABLE "_products_v" DROP COLUMN "version_how_heading";
  ALTER TABLE "_products_v" DROP COLUMN "version_how_style";
  ALTER TABLE "_products_v" DROP COLUMN "version_example_heading";
  ALTER TABLE "_products_v" DROP COLUMN "version_example_text";
  ALTER TABLE "_products_v" DROP COLUMN "version_detail_heading";
  ALTER TABLE "_products_v" DROP COLUMN "version_detail_intro";
  ALTER TABLE "_products_v" DROP COLUMN "version_start_heading";
  DROP TYPE "public"."enum_products_how_style";
  DROP TYPE "public"."enum__products_v_version_how_style";`)
}
