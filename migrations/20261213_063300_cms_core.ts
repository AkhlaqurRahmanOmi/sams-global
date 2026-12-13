import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_preview_cards_show_on_pages" AS ENUM('institutions', 'agencies', 'pay', 'manage', 'planner', 'crm', 'programme', 'about', 'events', 'brochures', 'contact');
  CREATE TYPE "public"."enum_preview_cards_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_preview_cards_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__preview_cards_v_version_show_on_pages" AS ENUM('institutions', 'agencies', 'pay', 'manage', 'planner', 'crm', 'programme', 'about', 'events', 'brochures', 'contact');
  CREATE TYPE "public"."enum__preview_cards_v_version_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__preview_cards_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_product_previews_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__product_previews_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "preview_cards_show_on_pages" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "enum_preview_cards_show_on_pages",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "preview_cards" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"eyebrow" varchar,
  	"title" varchar,
  	"details" varchar,
  	"body" jsonb,
  	"image_id" uuid,
  	"crop_x" numeric DEFAULT 50,
  	"crop_y" numeric DEFAULT 50,
  	"button_label" varchar,
  	"link_type" "enum_preview_cards_link_type" DEFAULT 'internal',
  	"link_external" varchar,
  	"show_on_home" boolean DEFAULT false,
  	"sort_order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_preview_cards_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "preview_cards_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"site_pages_id" uuid,
  	"products_id" uuid,
  	"events_id" uuid,
  	"brochures_id" uuid
  );
  
  CREATE TABLE "_preview_cards_v_version_show_on_pages" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "enum__preview_cards_v_version_show_on_pages",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "_preview_cards_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_name" varchar,
  	"version_eyebrow" varchar,
  	"version_title" varchar,
  	"version_details" varchar,
  	"version_body" jsonb,
  	"version_image_id" uuid,
  	"version_crop_x" numeric DEFAULT 50,
  	"version_crop_y" numeric DEFAULT 50,
  	"version_button_label" varchar,
  	"version_link_type" "enum__preview_cards_v_version_link_type" DEFAULT 'internal',
  	"version_link_external" varchar,
  	"version_show_on_home" boolean DEFAULT false,
  	"version_sort_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__preview_cards_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_preview_cards_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"site_pages_id" uuid,
  	"products_id" uuid,
  	"events_id" uuid,
  	"brochures_id" uuid
  );
  
  CREATE TABLE "product_previews_pay_claims" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"claim_id" varchar,
  	"student_ref" varchar,
  	"amount" varchar,
  	"status" varchar
  );
  
  CREATE TABLE "product_previews_manage_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "product_previews_manage_agencies" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"region" varchar,
  	"contract" varchar,
  	"review" varchar
  );
  
  CREATE TABLE "product_previews_planner_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "product_previews_planner_activities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"date" varchar,
  	"activity" varchar,
  	"type" varchar,
  	"cost" varchar
  );
  
  CREATE TABLE "product_previews_crm_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "product_previews_crm_students" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"course" varchar,
  	"stage" varchar
  );
  
  CREATE TABLE "product_previews" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"pay_title" varchar,
  	"pay_text" varchar,
  	"pay_link_label" varchar,
  	"manage_title" varchar,
  	"manage_text" varchar,
  	"manage_link_label" varchar,
  	"planner_title" varchar,
  	"planner_text" varchar,
  	"planner_link_label" varchar,
  	"planner_trip_name" varchar,
  	"planner_trip_dates" varchar,
  	"planner_trip_approval" varchar,
  	"crm_title" varchar,
  	"crm_text" varchar,
  	"crm_link_label" varchar,
  	"_status" "enum_product_previews_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_product_previews_v_version_pay_claims" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"claim_id" varchar,
  	"student_ref" varchar,
  	"amount" varchar,
  	"status" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_product_previews_v_version_manage_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_product_previews_v_version_manage_agencies" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"region" varchar,
  	"contract" varchar,
  	"review" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_product_previews_v_version_planner_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_product_previews_v_version_planner_activities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"date" varchar,
  	"activity" varchar,
  	"type" varchar,
  	"cost" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_product_previews_v_version_crm_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_product_previews_v_version_crm_students" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"course" varchar,
  	"stage" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_product_previews_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"version_pay_title" varchar,
  	"version_pay_text" varchar,
  	"version_pay_link_label" varchar,
  	"version_manage_title" varchar,
  	"version_manage_text" varchar,
  	"version_manage_link_label" varchar,
  	"version_planner_title" varchar,
  	"version_planner_text" varchar,
  	"version_planner_link_label" varchar,
  	"version_planner_trip_name" varchar,
  	"version_planner_trip_dates" varchar,
  	"version_planner_trip_approval" varchar,
  	"version_crm_title" varchar,
  	"version_crm_text" varchar,
  	"version_crm_link_label" varchar,
  	"version__status" "enum__product_previews_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "preview_cards_id" uuid;
  ALTER TABLE "preview_cards_show_on_pages" ADD CONSTRAINT "preview_cards_show_on_pages_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."preview_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "preview_cards" ADD CONSTRAINT "preview_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "preview_cards_rels" ADD CONSTRAINT "preview_cards_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."preview_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "preview_cards_rels" ADD CONSTRAINT "preview_cards_rels_site_pages_fk" FOREIGN KEY ("site_pages_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "preview_cards_rels" ADD CONSTRAINT "preview_cards_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "preview_cards_rels" ADD CONSTRAINT "preview_cards_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "preview_cards_rels" ADD CONSTRAINT "preview_cards_rels_brochures_fk" FOREIGN KEY ("brochures_id") REFERENCES "public"."brochures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_preview_cards_v_version_show_on_pages" ADD CONSTRAINT "_preview_cards_v_version_show_on_pages_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_preview_cards_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_preview_cards_v" ADD CONSTRAINT "_preview_cards_v_parent_id_preview_cards_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."preview_cards"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_preview_cards_v" ADD CONSTRAINT "_preview_cards_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_preview_cards_v_rels" ADD CONSTRAINT "_preview_cards_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_preview_cards_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_preview_cards_v_rels" ADD CONSTRAINT "_preview_cards_v_rels_site_pages_fk" FOREIGN KEY ("site_pages_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_preview_cards_v_rels" ADD CONSTRAINT "_preview_cards_v_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_preview_cards_v_rels" ADD CONSTRAINT "_preview_cards_v_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_preview_cards_v_rels" ADD CONSTRAINT "_preview_cards_v_rels_brochures_fk" FOREIGN KEY ("brochures_id") REFERENCES "public"."brochures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_previews_pay_claims" ADD CONSTRAINT "product_previews_pay_claims_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_previews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_previews_manage_figures" ADD CONSTRAINT "product_previews_manage_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_previews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_previews_manage_agencies" ADD CONSTRAINT "product_previews_manage_agencies_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_previews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_previews_planner_figures" ADD CONSTRAINT "product_previews_planner_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_previews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_previews_planner_activities" ADD CONSTRAINT "product_previews_planner_activities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_previews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_previews_crm_figures" ADD CONSTRAINT "product_previews_crm_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_previews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_previews_crm_students" ADD CONSTRAINT "product_previews_crm_students_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_previews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_product_previews_v_version_pay_claims" ADD CONSTRAINT "_product_previews_v_version_pay_claims_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_product_previews_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_product_previews_v_version_manage_figures" ADD CONSTRAINT "_product_previews_v_version_manage_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_product_previews_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_product_previews_v_version_manage_agencies" ADD CONSTRAINT "_product_previews_v_version_manage_agencies_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_product_previews_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_product_previews_v_version_planner_figures" ADD CONSTRAINT "_product_previews_v_version_planner_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_product_previews_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_product_previews_v_version_planner_activities" ADD CONSTRAINT "_product_previews_v_version_planner_activities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_product_previews_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_product_previews_v_version_crm_figures" ADD CONSTRAINT "_product_previews_v_version_crm_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_product_previews_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_product_previews_v_version_crm_students" ADD CONSTRAINT "_product_previews_v_version_crm_students_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_product_previews_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "preview_cards_show_on_pages_order_idx" ON "preview_cards_show_on_pages" USING btree ("order");
  CREATE INDEX "preview_cards_show_on_pages_parent_idx" ON "preview_cards_show_on_pages" USING btree ("parent_id");
  CREATE INDEX "preview_cards_image_idx" ON "preview_cards" USING btree ("image_id");
  CREATE INDEX "preview_cards_updated_at_idx" ON "preview_cards" USING btree ("updated_at");
  CREATE INDEX "preview_cards_created_at_idx" ON "preview_cards" USING btree ("created_at");
  CREATE INDEX "preview_cards__status_idx" ON "preview_cards" USING btree ("_status");
  CREATE INDEX "preview_cards_rels_order_idx" ON "preview_cards_rels" USING btree ("order");
  CREATE INDEX "preview_cards_rels_parent_idx" ON "preview_cards_rels" USING btree ("parent_id");
  CREATE INDEX "preview_cards_rels_path_idx" ON "preview_cards_rels" USING btree ("path");
  CREATE INDEX "preview_cards_rels_site_pages_id_idx" ON "preview_cards_rels" USING btree ("site_pages_id");
  CREATE INDEX "preview_cards_rels_products_id_idx" ON "preview_cards_rels" USING btree ("products_id");
  CREATE INDEX "preview_cards_rels_events_id_idx" ON "preview_cards_rels" USING btree ("events_id");
  CREATE INDEX "preview_cards_rels_brochures_id_idx" ON "preview_cards_rels" USING btree ("brochures_id");
  CREATE INDEX "_preview_cards_v_version_show_on_pages_order_idx" ON "_preview_cards_v_version_show_on_pages" USING btree ("order");
  CREATE INDEX "_preview_cards_v_version_show_on_pages_parent_idx" ON "_preview_cards_v_version_show_on_pages" USING btree ("parent_id");
  CREATE INDEX "_preview_cards_v_parent_idx" ON "_preview_cards_v" USING btree ("parent_id");
  CREATE INDEX "_preview_cards_v_version_version_image_idx" ON "_preview_cards_v" USING btree ("version_image_id");
  CREATE INDEX "_preview_cards_v_version_version_updated_at_idx" ON "_preview_cards_v" USING btree ("version_updated_at");
  CREATE INDEX "_preview_cards_v_version_version_created_at_idx" ON "_preview_cards_v" USING btree ("version_created_at");
  CREATE INDEX "_preview_cards_v_version_version__status_idx" ON "_preview_cards_v" USING btree ("version__status");
  CREATE INDEX "_preview_cards_v_created_at_idx" ON "_preview_cards_v" USING btree ("created_at");
  CREATE INDEX "_preview_cards_v_updated_at_idx" ON "_preview_cards_v" USING btree ("updated_at");
  CREATE INDEX "_preview_cards_v_latest_idx" ON "_preview_cards_v" USING btree ("latest");
  CREATE INDEX "_preview_cards_v_rels_order_idx" ON "_preview_cards_v_rels" USING btree ("order");
  CREATE INDEX "_preview_cards_v_rels_parent_idx" ON "_preview_cards_v_rels" USING btree ("parent_id");
  CREATE INDEX "_preview_cards_v_rels_path_idx" ON "_preview_cards_v_rels" USING btree ("path");
  CREATE INDEX "_preview_cards_v_rels_site_pages_id_idx" ON "_preview_cards_v_rels" USING btree ("site_pages_id");
  CREATE INDEX "_preview_cards_v_rels_products_id_idx" ON "_preview_cards_v_rels" USING btree ("products_id");
  CREATE INDEX "_preview_cards_v_rels_events_id_idx" ON "_preview_cards_v_rels" USING btree ("events_id");
  CREATE INDEX "_preview_cards_v_rels_brochures_id_idx" ON "_preview_cards_v_rels" USING btree ("brochures_id");
  CREATE INDEX "product_previews_pay_claims_order_idx" ON "product_previews_pay_claims" USING btree ("_order");
  CREATE INDEX "product_previews_pay_claims_parent_id_idx" ON "product_previews_pay_claims" USING btree ("_parent_id");
  CREATE INDEX "product_previews_manage_figures_order_idx" ON "product_previews_manage_figures" USING btree ("_order");
  CREATE INDEX "product_previews_manage_figures_parent_id_idx" ON "product_previews_manage_figures" USING btree ("_parent_id");
  CREATE INDEX "product_previews_manage_agencies_order_idx" ON "product_previews_manage_agencies" USING btree ("_order");
  CREATE INDEX "product_previews_manage_agencies_parent_id_idx" ON "product_previews_manage_agencies" USING btree ("_parent_id");
  CREATE INDEX "product_previews_planner_figures_order_idx" ON "product_previews_planner_figures" USING btree ("_order");
  CREATE INDEX "product_previews_planner_figures_parent_id_idx" ON "product_previews_planner_figures" USING btree ("_parent_id");
  CREATE INDEX "product_previews_planner_activities_order_idx" ON "product_previews_planner_activities" USING btree ("_order");
  CREATE INDEX "product_previews_planner_activities_parent_id_idx" ON "product_previews_planner_activities" USING btree ("_parent_id");
  CREATE INDEX "product_previews_crm_figures_order_idx" ON "product_previews_crm_figures" USING btree ("_order");
  CREATE INDEX "product_previews_crm_figures_parent_id_idx" ON "product_previews_crm_figures" USING btree ("_parent_id");
  CREATE INDEX "product_previews_crm_students_order_idx" ON "product_previews_crm_students" USING btree ("_order");
  CREATE INDEX "product_previews_crm_students_parent_id_idx" ON "product_previews_crm_students" USING btree ("_parent_id");
  CREATE INDEX "product_previews__status_idx" ON "product_previews" USING btree ("_status");
  CREATE INDEX "_product_previews_v_version_pay_claims_order_idx" ON "_product_previews_v_version_pay_claims" USING btree ("_order");
  CREATE INDEX "_product_previews_v_version_pay_claims_parent_id_idx" ON "_product_previews_v_version_pay_claims" USING btree ("_parent_id");
  CREATE INDEX "_product_previews_v_version_manage_figures_order_idx" ON "_product_previews_v_version_manage_figures" USING btree ("_order");
  CREATE INDEX "_product_previews_v_version_manage_figures_parent_id_idx" ON "_product_previews_v_version_manage_figures" USING btree ("_parent_id");
  CREATE INDEX "_product_previews_v_version_manage_agencies_order_idx" ON "_product_previews_v_version_manage_agencies" USING btree ("_order");
  CREATE INDEX "_product_previews_v_version_manage_agencies_parent_id_idx" ON "_product_previews_v_version_manage_agencies" USING btree ("_parent_id");
  CREATE INDEX "_product_previews_v_version_planner_figures_order_idx" ON "_product_previews_v_version_planner_figures" USING btree ("_order");
  CREATE INDEX "_product_previews_v_version_planner_figures_parent_id_idx" ON "_product_previews_v_version_planner_figures" USING btree ("_parent_id");
  CREATE INDEX "_product_previews_v_version_planner_activities_order_idx" ON "_product_previews_v_version_planner_activities" USING btree ("_order");
  CREATE INDEX "_product_previews_v_version_planner_activities_parent_id_idx" ON "_product_previews_v_version_planner_activities" USING btree ("_parent_id");
  CREATE INDEX "_product_previews_v_version_crm_figures_order_idx" ON "_product_previews_v_version_crm_figures" USING btree ("_order");
  CREATE INDEX "_product_previews_v_version_crm_figures_parent_id_idx" ON "_product_previews_v_version_crm_figures" USING btree ("_parent_id");
  CREATE INDEX "_product_previews_v_version_crm_students_order_idx" ON "_product_previews_v_version_crm_students" USING btree ("_order");
  CREATE INDEX "_product_previews_v_version_crm_students_parent_id_idx" ON "_product_previews_v_version_crm_students" USING btree ("_parent_id");
  CREATE INDEX "_product_previews_v_version_version__status_idx" ON "_product_previews_v" USING btree ("version__status");
  CREATE INDEX "_product_previews_v_created_at_idx" ON "_product_previews_v" USING btree ("created_at");
  CREATE INDEX "_product_previews_v_updated_at_idx" ON "_product_previews_v" USING btree ("updated_at");
  CREATE INDEX "_product_previews_v_latest_idx" ON "_product_previews_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_preview_cards_fk" FOREIGN KEY ("preview_cards_id") REFERENCES "public"."preview_cards"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_preview_cards_id_idx" ON "payload_locked_documents_rels" USING btree ("preview_cards_id");`)

  // Spec 15: seed the four homepage previews from the prototype (Admin-ProductPreviews.dc.html panelSeed,
  // site-data.js payPreviewDefault), published. Inline so later code changes never alter this migration.
  await payload.updateGlobal({
    slug: 'product-previews',
    context: { disableRevalidate: true },
    req,
    data: {
      _status: 'published',
      pay: {
        title: 'Commission claims · Sample Agency',
        text: 'Claims checked against enrolment data before payment.',
        linkLabel: 'Explore SAMS Pay',
        claims: [
          { claimId: 'SP-24017', studentRef: 'STU-3381', amount: '£1,250.00', status: 'Matched' },
          { claimId: 'SP-24018', studentRef: 'STU-3394', amount: '£1,250.00', status: 'In review' },
          { claimId: 'SP-24019', studentRef: 'STU-3402', amount: '£980.00', status: 'Matched' },
          { claimId: 'SP-24020', studentRef: 'STU-3417', amount: '£1,500.00', status: 'Matched' },
          { claimId: 'SP-24021', studentRef: 'STU-3436', amount: '£2,100.00', status: 'Dispute' },
        ],
      },
      manage: {
        title: 'Agency network · Sample University',
        text: 'Contract and review status across your agencies.',
        linkLabel: 'Explore SAMS Manage',
        figures: [
          { value: '124', label: 'agency records' },
          { value: '8', label: 'contracts due for renewal' },
          { value: '4', label: 'reviews due' },
        ],
        agencies: [
          { name: 'Sample Agency A', region: 'Nigeria', contract: 'Active', review: 'Up to date' },
          { name: 'Sample Agency B', region: 'India', contract: 'Renewal due', review: 'Review due' },
          { name: 'Sample Agency C', region: 'Vietnam', contract: 'Active', review: 'Review due' },
          { name: 'Sample Agency D', region: 'Pakistan', contract: 'Renewal due', review: 'Up to date' },
          { name: 'Sample Agency E', region: 'Ghana', contract: 'Active', review: 'Up to date' },
        ],
      },
      planner: {
        title: 'Recruitment trip · West Africa',
        text: 'Planned activity, budget and approval in one place.',
        linkLabel: 'Explore SAMS Planner',
        figures: [
          { value: '2', label: 'events' },
          { value: '6', label: 'agency meetings' },
          { value: '£4,850', label: 'estimated cost' },
        ],
        trip: {
          name: 'Lagos and Accra spring recruitment',
          dates: '10–17 March 2027',
          approval: 'Awaiting approval',
        },
        activities: [
          { date: '10 Mar', activity: 'Agency meetings, Lagos (3)', type: 'Meetings', cost: '£620' },
          { date: '11 Mar', activity: 'Education fair, Lagos', type: 'Event', cost: '£1,450' },
          { date: '13 Mar', activity: 'Agency meetings, Accra (3)', type: 'Meetings', cost: '£540' },
          { date: '14 Mar', activity: 'Offer-holder event, Accra', type: 'Event', cost: '£1,190' },
          { date: '—', activity: 'Flights and hotels', type: 'Travel', cost: '£1,050' },
        ],
      },
      crm: {
        title: 'Student pipeline · Sample Agency',
        text: 'Every enquiry and application, with its current stage.',
        linkLabel: 'Explore SAMS CRM',
        figures: [
          { value: '24', label: 'new enquiries' },
          { value: '12', label: 'applications in progress' },
          { value: '5', label: 'offers received' },
        ],
        students: [
          { name: 'Amara O.', course: 'MSc Data Science · Sheffield', stage: 'Offer received' },
          { name: 'Rohan P.', course: 'BEng Mechanical · Leeds', stage: 'Application in progress' },
          { name: 'Lin W.', course: 'MBA · Bath', stage: 'Application in progress' },
          { name: 'Fatima H.', course: 'LLM International Law · Essex', stage: 'New enquiry' },
          { name: 'Kwame A.', course: 'MSc Public Health · Southampton', stage: 'New enquiry' },
        ],
      },
    },
  })
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "preview_cards_show_on_pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "preview_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "preview_cards_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_preview_cards_v_version_show_on_pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_preview_cards_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_preview_cards_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "product_previews_pay_claims" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "product_previews_manage_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "product_previews_manage_agencies" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "product_previews_planner_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "product_previews_planner_activities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "product_previews_crm_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "product_previews_crm_students" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "product_previews" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_product_previews_v_version_pay_claims" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_product_previews_v_version_manage_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_product_previews_v_version_manage_agencies" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_product_previews_v_version_planner_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_product_previews_v_version_planner_activities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_product_previews_v_version_crm_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_product_previews_v_version_crm_students" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_product_previews_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "preview_cards_show_on_pages" CASCADE;
  DROP TABLE "preview_cards" CASCADE;
  DROP TABLE "preview_cards_rels" CASCADE;
  DROP TABLE "_preview_cards_v_version_show_on_pages" CASCADE;
  DROP TABLE "_preview_cards_v" CASCADE;
  DROP TABLE "_preview_cards_v_rels" CASCADE;
  DROP TABLE "product_previews_pay_claims" CASCADE;
  DROP TABLE "product_previews_manage_figures" CASCADE;
  DROP TABLE "product_previews_manage_agencies" CASCADE;
  DROP TABLE "product_previews_planner_figures" CASCADE;
  DROP TABLE "product_previews_planner_activities" CASCADE;
  DROP TABLE "product_previews_crm_figures" CASCADE;
  DROP TABLE "product_previews_crm_students" CASCADE;
  DROP TABLE "product_previews" CASCADE;
  DROP TABLE "_product_previews_v_version_pay_claims" CASCADE;
  DROP TABLE "_product_previews_v_version_manage_figures" CASCADE;
  DROP TABLE "_product_previews_v_version_manage_agencies" CASCADE;
  DROP TABLE "_product_previews_v_version_planner_figures" CASCADE;
  DROP TABLE "_product_previews_v_version_planner_activities" CASCADE;
  DROP TABLE "_product_previews_v_version_crm_figures" CASCADE;
  DROP TABLE "_product_previews_v_version_crm_students" CASCADE;
  DROP TABLE "_product_previews_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_preview_cards_fk";
  
  DROP INDEX "payload_locked_documents_rels_preview_cards_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "preview_cards_id";
  DROP TYPE "public"."enum_preview_cards_show_on_pages";
  DROP TYPE "public"."enum_preview_cards_link_type";
  DROP TYPE "public"."enum_preview_cards_status";
  DROP TYPE "public"."enum__preview_cards_v_version_show_on_pages";
  DROP TYPE "public"."enum__preview_cards_v_version_link_type";
  DROP TYPE "public"."enum__preview_cards_v_version_status";
  DROP TYPE "public"."enum_product_previews_status";
  DROP TYPE "public"."enum__product_previews_v_version_status";`)
}
