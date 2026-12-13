import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_statistics_format" AS ENUM('number', 'gbp-millions', 'gbp', 'percent');
  CREATE TYPE "public"."enum_statistics_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__statistics_v_version_format" AS ENUM('number', 'gbp-millions', 'gbp', 'percent');
  CREATE TYPE "public"."enum__statistics_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_placement_slots_group" AS ENUM('homepage', 'institutions', 'product', 'about');
  CREATE TYPE "public"."enum_placement_slots_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__placement_slots_v_version_group" AS ENUM('homepage', 'institutions', 'product', 'about');
  CREATE TYPE "public"."enum__placement_slots_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "statistics" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"product_id" uuid,
  	"value" numeric,
  	"format" "enum_statistics_format" DEFAULT 'number',
  	"label" varchar,
  	"note" varchar,
  	"illustrative" boolean DEFAULT false,
  	"archived" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_statistics_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_statistics_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_title" varchar,
  	"version_product_id" uuid,
  	"version_value" numeric,
  	"version_format" "enum__statistics_v_version_format" DEFAULT 'number',
  	"version_label" varchar,
  	"version_note" varchar,
  	"version_illustrative" boolean DEFAULT false,
  	"version_archived" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__statistics_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "placement_slots" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"key" varchar,
  	"label" varchar,
  	"group" "enum_placement_slots_group",
  	"product_id" uuid,
  	"max_items" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_placement_slots_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "placement_slots_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"statistics_id" uuid
  );
  
  CREATE TABLE "_placement_slots_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_key" varchar,
  	"version_label" varchar,
  	"version_group" "enum__placement_slots_v_version_group",
  	"version_product_id" uuid,
  	"version_max_items" numeric,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__placement_slots_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_placement_slots_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"statistics_id" uuid
  );
  
  ALTER TABLE "organisations" ADD COLUMN "in_logo_strip" boolean DEFAULT false;
  ALTER TABLE "organisations" ADD COLUMN "strip_order" numeric;
  ALTER TABLE "_organisations_v" ADD COLUMN "version_in_logo_strip" boolean DEFAULT false;
  ALTER TABLE "_organisations_v" ADD COLUMN "version_strip_order" numeric;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "statistics_id" uuid;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "placement_slots_id" uuid;
  ALTER TABLE "statistics" ADD CONSTRAINT "statistics_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_statistics_v" ADD CONSTRAINT "_statistics_v_parent_id_statistics_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."statistics"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_statistics_v" ADD CONSTRAINT "_statistics_v_version_product_id_products_id_fk" FOREIGN KEY ("version_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "placement_slots" ADD CONSTRAINT "placement_slots_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "placement_slots_rels" ADD CONSTRAINT "placement_slots_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."placement_slots"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "placement_slots_rels" ADD CONSTRAINT "placement_slots_rels_statistics_fk" FOREIGN KEY ("statistics_id") REFERENCES "public"."statistics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_placement_slots_v" ADD CONSTRAINT "_placement_slots_v_parent_id_placement_slots_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."placement_slots"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_placement_slots_v" ADD CONSTRAINT "_placement_slots_v_version_product_id_products_id_fk" FOREIGN KEY ("version_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_placement_slots_v_rels" ADD CONSTRAINT "_placement_slots_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_placement_slots_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_placement_slots_v_rels" ADD CONSTRAINT "_placement_slots_v_rels_statistics_fk" FOREIGN KEY ("statistics_id") REFERENCES "public"."statistics"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "statistics_product_idx" ON "statistics" USING btree ("product_id");
  CREATE INDEX "statistics_updated_at_idx" ON "statistics" USING btree ("updated_at");
  CREATE INDEX "statistics_created_at_idx" ON "statistics" USING btree ("created_at");
  CREATE INDEX "statistics__status_idx" ON "statistics" USING btree ("_status");
  CREATE INDEX "_statistics_v_parent_idx" ON "_statistics_v" USING btree ("parent_id");
  CREATE INDEX "_statistics_v_version_version_product_idx" ON "_statistics_v" USING btree ("version_product_id");
  CREATE INDEX "_statistics_v_version_version_updated_at_idx" ON "_statistics_v" USING btree ("version_updated_at");
  CREATE INDEX "_statistics_v_version_version_created_at_idx" ON "_statistics_v" USING btree ("version_created_at");
  CREATE INDEX "_statistics_v_version_version__status_idx" ON "_statistics_v" USING btree ("version__status");
  CREATE INDEX "_statistics_v_created_at_idx" ON "_statistics_v" USING btree ("created_at");
  CREATE INDEX "_statistics_v_updated_at_idx" ON "_statistics_v" USING btree ("updated_at");
  CREATE INDEX "_statistics_v_latest_idx" ON "_statistics_v" USING btree ("latest");
  CREATE UNIQUE INDEX "placement_slots_key_idx" ON "placement_slots" USING btree ("key");
  CREATE INDEX "placement_slots_product_idx" ON "placement_slots" USING btree ("product_id");
  CREATE INDEX "placement_slots_updated_at_idx" ON "placement_slots" USING btree ("updated_at");
  CREATE INDEX "placement_slots_created_at_idx" ON "placement_slots" USING btree ("created_at");
  CREATE INDEX "placement_slots__status_idx" ON "placement_slots" USING btree ("_status");
  CREATE INDEX "placement_slots_rels_order_idx" ON "placement_slots_rels" USING btree ("order");
  CREATE INDEX "placement_slots_rels_parent_idx" ON "placement_slots_rels" USING btree ("parent_id");
  CREATE INDEX "placement_slots_rels_path_idx" ON "placement_slots_rels" USING btree ("path");
  CREATE INDEX "placement_slots_rels_statistics_id_idx" ON "placement_slots_rels" USING btree ("statistics_id");
  CREATE INDEX "_placement_slots_v_parent_idx" ON "_placement_slots_v" USING btree ("parent_id");
  CREATE INDEX "_placement_slots_v_version_version_key_idx" ON "_placement_slots_v" USING btree ("version_key");
  CREATE INDEX "_placement_slots_v_version_version_product_idx" ON "_placement_slots_v" USING btree ("version_product_id");
  CREATE INDEX "_placement_slots_v_version_version_updated_at_idx" ON "_placement_slots_v" USING btree ("version_updated_at");
  CREATE INDEX "_placement_slots_v_version_version_created_at_idx" ON "_placement_slots_v" USING btree ("version_created_at");
  CREATE INDEX "_placement_slots_v_version_version__status_idx" ON "_placement_slots_v" USING btree ("version__status");
  CREATE INDEX "_placement_slots_v_created_at_idx" ON "_placement_slots_v" USING btree ("created_at");
  CREATE INDEX "_placement_slots_v_updated_at_idx" ON "_placement_slots_v" USING btree ("updated_at");
  CREATE INDEX "_placement_slots_v_latest_idx" ON "_placement_slots_v" USING btree ("latest");
  CREATE INDEX "_placement_slots_v_rels_order_idx" ON "_placement_slots_v_rels" USING btree ("order");
  CREATE INDEX "_placement_slots_v_rels_parent_idx" ON "_placement_slots_v_rels" USING btree ("parent_id");
  CREATE INDEX "_placement_slots_v_rels_path_idx" ON "_placement_slots_v_rels" USING btree ("path");
  CREATE INDEX "_placement_slots_v_rels_statistics_id_idx" ON "_placement_slots_v_rels" USING btree ("statistics_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_statistics_fk" FOREIGN KEY ("statistics_id") REFERENCES "public"."statistics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_placement_slots_fk" FOREIGN KEY ("placement_slots_id") REFERENCES "public"."placement_slots"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_statistics_id_idx" ON "payload_locked_documents_rels" USING btree ("statistics_id");
  CREATE INDEX "payload_locked_documents_rels_placement_slots_id_idx" ON "payload_locked_documents_rels" USING btree ("placement_slots_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Reverses only this migration: statistics, placement slots (and their versions and rels), two organisations columns.
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_statistics_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_placement_slots_fk";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_statistics_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_placement_slots_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "statistics_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "placement_slots_id";
  ALTER TABLE "organisations" DROP COLUMN IF EXISTS "in_logo_strip";
  ALTER TABLE "organisations" DROP COLUMN IF EXISTS "strip_order";
  ALTER TABLE "_organisations_v" DROP COLUMN IF EXISTS "version_in_logo_strip";
  ALTER TABLE "_organisations_v" DROP COLUMN IF EXISTS "version_strip_order";
  DROP TABLE IF EXISTS "_placement_slots_v_rels" CASCADE;
  DROP TABLE IF EXISTS "_placement_slots_v" CASCADE;
  DROP TABLE IF EXISTS "placement_slots_rels" CASCADE;
  DROP TABLE IF EXISTS "placement_slots" CASCADE;
  DROP TABLE IF EXISTS "_statistics_v" CASCADE;
  DROP TABLE IF EXISTS "statistics" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_statistics_format";
  DROP TYPE IF EXISTS "public"."enum_statistics_status";
  DROP TYPE IF EXISTS "public"."enum__statistics_v_version_format";
  DROP TYPE IF EXISTS "public"."enum__statistics_v_version_status";
  DROP TYPE IF EXISTS "public"."enum_placement_slots_group";
  DROP TYPE IF EXISTS "public"."enum_placement_slots_status";
  DROP TYPE IF EXISTS "public"."enum__placement_slots_v_version_group";
  DROP TYPE IF EXISTS "public"."enum__placement_slots_v_version_status";`)
}
