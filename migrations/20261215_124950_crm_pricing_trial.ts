import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_crm_trials_status" AS ENUM('new', 'set-up', 'declined');
  CREATE TYPE "public"."enum_crm_trials_staff_size" AS ENUM('1-10', '11-20', '21-40', '40+');
  CREATE TYPE "public"."enum_crm_pricing_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__crm_pricing_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "crm_trials" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"status" "enum_crm_trials_status" DEFAULT 'new' NOT NULL,
  	"agency" varchar NOT NULL,
  	"city" varchar NOT NULL,
  	"country" varchar NOT NULL,
  	"country_name" varchar NOT NULL,
  	"staff_size" "enum_crm_trials_staff_size" NOT NULL,
  	"website" varchar,
  	"first_name" varchar NOT NULL,
  	"last_name" varchar NOT NULL,
  	"job_title" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar NOT NULL,
  	"terms_accepted_at" timestamp(3) with time zone NOT NULL,
  	"source" varchar,
  	"ip_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "crm_pricing_plans_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "crm_pricing_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"name" varchar,
  	"price" numeric,
  	"min_users" numeric DEFAULT 1,
  	"emails_per_user" numeric,
  	"featured" boolean,
  	"badge" varchar,
  	"fit" varchar
  );
  
  CREATE TABLE "crm_pricing_custom_card_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "crm_pricing_groups_rows_cells" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"plan" varchar,
  	"included" boolean,
  	"value" varchar
  );
  
  CREATE TABLE "crm_pricing_groups_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"feature" varchar
  );
  
  CREATE TABLE "crm_pricing_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar
  );
  
  CREATE TABLE "crm_pricing_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  
  CREATE TABLE "crm_pricing" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"currency" varchar DEFAULT '£',
  	"billing_line" varchar,
  	"hero_intro" varchar,
  	"trial_url" varchar,
  	"login_url" varchar,
  	"custom_card_heading" varchar,
  	"custom_card_text" varchar,
  	"custom_card_price_label" varchar,
  	"custom_card_button_label" varchar,
  	"_status" "enum_crm_pricing_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_crm_pricing_v_version_plans_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_crm_pricing_v_version_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"key" varchar,
  	"name" varchar,
  	"price" numeric,
  	"min_users" numeric DEFAULT 1,
  	"emails_per_user" numeric,
  	"featured" boolean,
  	"badge" varchar,
  	"fit" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_crm_pricing_v_version_custom_card_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_crm_pricing_v_version_groups_rows_cells" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"plan" varchar,
  	"included" boolean,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_crm_pricing_v_version_groups_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"feature" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_crm_pricing_v_version_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_crm_pricing_v_version_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_crm_pricing_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"version_currency" varchar DEFAULT '£',
  	"version_billing_line" varchar,
  	"version_hero_intro" varchar,
  	"version_trial_url" varchar,
  	"version_login_url" varchar,
  	"version_custom_card_heading" varchar,
  	"version_custom_card_text" varchar,
  	"version_custom_card_price_label" varchar,
  	"version_custom_card_button_label" varchar,
  	"version__status" "enum__crm_pricing_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "crm_trials_id" uuid;
  ALTER TABLE "crm_pricing_plans_points" ADD CONSTRAINT "crm_pricing_plans_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."crm_pricing_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "crm_pricing_plans" ADD CONSTRAINT "crm_pricing_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."crm_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "crm_pricing_custom_card_points" ADD CONSTRAINT "crm_pricing_custom_card_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."crm_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "crm_pricing_groups_rows_cells" ADD CONSTRAINT "crm_pricing_groups_rows_cells_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."crm_pricing_groups_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "crm_pricing_groups_rows" ADD CONSTRAINT "crm_pricing_groups_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."crm_pricing_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "crm_pricing_groups" ADD CONSTRAINT "crm_pricing_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."crm_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "crm_pricing_faqs" ADD CONSTRAINT "crm_pricing_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."crm_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_crm_pricing_v_version_plans_points" ADD CONSTRAINT "_crm_pricing_v_version_plans_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_crm_pricing_v_version_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_crm_pricing_v_version_plans" ADD CONSTRAINT "_crm_pricing_v_version_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_crm_pricing_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_crm_pricing_v_version_custom_card_points" ADD CONSTRAINT "_crm_pricing_v_version_custom_card_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_crm_pricing_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_crm_pricing_v_version_groups_rows_cells" ADD CONSTRAINT "_crm_pricing_v_version_groups_rows_cells_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_crm_pricing_v_version_groups_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_crm_pricing_v_version_groups_rows" ADD CONSTRAINT "_crm_pricing_v_version_groups_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_crm_pricing_v_version_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_crm_pricing_v_version_groups" ADD CONSTRAINT "_crm_pricing_v_version_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_crm_pricing_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_crm_pricing_v_version_faqs" ADD CONSTRAINT "_crm_pricing_v_version_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_crm_pricing_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "crm_trials_ip_hash_idx" ON "crm_trials" USING btree ("ip_hash");
  CREATE INDEX "crm_trials_updated_at_idx" ON "crm_trials" USING btree ("updated_at");
  CREATE INDEX "crm_trials_created_at_idx" ON "crm_trials" USING btree ("created_at");
  CREATE INDEX "ipHash_createdAt_3_idx" ON "crm_trials" USING btree ("ip_hash","created_at");
  CREATE INDEX "crm_pricing_plans_points_order_idx" ON "crm_pricing_plans_points" USING btree ("_order");
  CREATE INDEX "crm_pricing_plans_points_parent_id_idx" ON "crm_pricing_plans_points" USING btree ("_parent_id");
  CREATE INDEX "crm_pricing_plans_order_idx" ON "crm_pricing_plans" USING btree ("_order");
  CREATE INDEX "crm_pricing_plans_parent_id_idx" ON "crm_pricing_plans" USING btree ("_parent_id");
  CREATE INDEX "crm_pricing_custom_card_points_order_idx" ON "crm_pricing_custom_card_points" USING btree ("_order");
  CREATE INDEX "crm_pricing_custom_card_points_parent_id_idx" ON "crm_pricing_custom_card_points" USING btree ("_parent_id");
  CREATE INDEX "crm_pricing_groups_rows_cells_order_idx" ON "crm_pricing_groups_rows_cells" USING btree ("_order");
  CREATE INDEX "crm_pricing_groups_rows_cells_parent_id_idx" ON "crm_pricing_groups_rows_cells" USING btree ("_parent_id");
  CREATE INDEX "crm_pricing_groups_rows_order_idx" ON "crm_pricing_groups_rows" USING btree ("_order");
  CREATE INDEX "crm_pricing_groups_rows_parent_id_idx" ON "crm_pricing_groups_rows" USING btree ("_parent_id");
  CREATE INDEX "crm_pricing_groups_order_idx" ON "crm_pricing_groups" USING btree ("_order");
  CREATE INDEX "crm_pricing_groups_parent_id_idx" ON "crm_pricing_groups" USING btree ("_parent_id");
  CREATE INDEX "crm_pricing_faqs_order_idx" ON "crm_pricing_faqs" USING btree ("_order");
  CREATE INDEX "crm_pricing_faqs_parent_id_idx" ON "crm_pricing_faqs" USING btree ("_parent_id");
  CREATE INDEX "crm_pricing__status_idx" ON "crm_pricing" USING btree ("_status");
  CREATE INDEX "_crm_pricing_v_version_plans_points_order_idx" ON "_crm_pricing_v_version_plans_points" USING btree ("_order");
  CREATE INDEX "_crm_pricing_v_version_plans_points_parent_id_idx" ON "_crm_pricing_v_version_plans_points" USING btree ("_parent_id");
  CREATE INDEX "_crm_pricing_v_version_plans_order_idx" ON "_crm_pricing_v_version_plans" USING btree ("_order");
  CREATE INDEX "_crm_pricing_v_version_plans_parent_id_idx" ON "_crm_pricing_v_version_plans" USING btree ("_parent_id");
  CREATE INDEX "_crm_pricing_v_version_custom_card_points_order_idx" ON "_crm_pricing_v_version_custom_card_points" USING btree ("_order");
  CREATE INDEX "_crm_pricing_v_version_custom_card_points_parent_id_idx" ON "_crm_pricing_v_version_custom_card_points" USING btree ("_parent_id");
  CREATE INDEX "_crm_pricing_v_version_groups_rows_cells_order_idx" ON "_crm_pricing_v_version_groups_rows_cells" USING btree ("_order");
  CREATE INDEX "_crm_pricing_v_version_groups_rows_cells_parent_id_idx" ON "_crm_pricing_v_version_groups_rows_cells" USING btree ("_parent_id");
  CREATE INDEX "_crm_pricing_v_version_groups_rows_order_idx" ON "_crm_pricing_v_version_groups_rows" USING btree ("_order");
  CREATE INDEX "_crm_pricing_v_version_groups_rows_parent_id_idx" ON "_crm_pricing_v_version_groups_rows" USING btree ("_parent_id");
  CREATE INDEX "_crm_pricing_v_version_groups_order_idx" ON "_crm_pricing_v_version_groups" USING btree ("_order");
  CREATE INDEX "_crm_pricing_v_version_groups_parent_id_idx" ON "_crm_pricing_v_version_groups" USING btree ("_parent_id");
  CREATE INDEX "_crm_pricing_v_version_faqs_order_idx" ON "_crm_pricing_v_version_faqs" USING btree ("_order");
  CREATE INDEX "_crm_pricing_v_version_faqs_parent_id_idx" ON "_crm_pricing_v_version_faqs" USING btree ("_parent_id");
  CREATE INDEX "_crm_pricing_v_version_version__status_idx" ON "_crm_pricing_v" USING btree ("version__status");
  CREATE INDEX "_crm_pricing_v_created_at_idx" ON "_crm_pricing_v" USING btree ("created_at");
  CREATE INDEX "_crm_pricing_v_updated_at_idx" ON "_crm_pricing_v" USING btree ("updated_at");
  CREATE INDEX "_crm_pricing_v_latest_idx" ON "_crm_pricing_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_crm_trials_fk" FOREIGN KEY ("crm_trials_id") REFERENCES "public"."crm_trials"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_crm_trials_id_idx" ON "payload_locked_documents_rels" USING btree ("crm_trials_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "crm_trials" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "crm_pricing_plans_points" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "crm_pricing_plans" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "crm_pricing_custom_card_points" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "crm_pricing_groups_rows_cells" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "crm_pricing_groups_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "crm_pricing_groups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "crm_pricing_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "crm_pricing" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_crm_pricing_v_version_plans_points" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_crm_pricing_v_version_plans" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_crm_pricing_v_version_custom_card_points" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_crm_pricing_v_version_groups_rows_cells" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_crm_pricing_v_version_groups_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_crm_pricing_v_version_groups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_crm_pricing_v_version_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_crm_pricing_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "crm_trials" CASCADE;
  DROP TABLE "crm_pricing_plans_points" CASCADE;
  DROP TABLE "crm_pricing_plans" CASCADE;
  DROP TABLE "crm_pricing_custom_card_points" CASCADE;
  DROP TABLE "crm_pricing_groups_rows_cells" CASCADE;
  DROP TABLE "crm_pricing_groups_rows" CASCADE;
  DROP TABLE "crm_pricing_groups" CASCADE;
  DROP TABLE "crm_pricing_faqs" CASCADE;
  DROP TABLE "crm_pricing" CASCADE;
  DROP TABLE "_crm_pricing_v_version_plans_points" CASCADE;
  DROP TABLE "_crm_pricing_v_version_plans" CASCADE;
  DROP TABLE "_crm_pricing_v_version_custom_card_points" CASCADE;
  DROP TABLE "_crm_pricing_v_version_groups_rows_cells" CASCADE;
  DROP TABLE "_crm_pricing_v_version_groups_rows" CASCADE;
  DROP TABLE "_crm_pricing_v_version_groups" CASCADE;
  DROP TABLE "_crm_pricing_v_version_faqs" CASCADE;
  DROP TABLE "_crm_pricing_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_crm_trials_fk";
  
  DROP INDEX "payload_locked_documents_rels_crm_trials_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "crm_trials_id";
  DROP TYPE "public"."enum_crm_trials_status";
  DROP TYPE "public"."enum_crm_trials_staff_size";
  DROP TYPE "public"."enum_crm_pricing_status";
  DROP TYPE "public"."enum__crm_pricing_v_version_status";`)
}
