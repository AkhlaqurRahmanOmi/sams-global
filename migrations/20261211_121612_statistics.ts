import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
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

  // Seed (spec 13-statistics): six statistics, ten placement slots, and the logo strip.
  // Pay figures are published; Manage, Planner and CRM placeholders are illustrative drafts (Q-8), never shown.
  const context = { disableRevalidate: true }
  const existing = await payload.find({ collection: 'placement-slots', limit: 1, depth: 0, req })
  if (existing.totalDocs > 0) return

  const products = await payload.find({
    collection: 'products',
    depth: 0,
    limit: 20,
    pagination: false,
    req,
  })
  const productId = (key: string): string => {
    const doc = products.docs.find((d) => d.key === key)
    if (!doc) throw new Error(`Product "${key}" not found`)
    return doc.id
  }

  const NOTE =
    'Figures cover seven universities as at November 2026 and exclude the September 2026 intake.'
  const stats = [
    {
      ref: 'pay-claims',
      product: 'pay',
      value: 53458,
      format: 'number',
      label: 'Commission claims recorded',
      note: NOTE,
      illustrative: false,
    },
    {
      ref: 'pay-events',
      product: 'pay',
      value: 52,
      format: 'number',
      label: 'Intake events',
      note: NOTE,
      illustrative: false,
    },
    {
      ref: 'pay-value',
      product: 'pay',
      value: 102800000,
      format: 'gbp-millions',
      label: 'Commission value recorded',
      note: NOTE,
      illustrative: false,
    },
    {
      ref: 'manage-records',
      product: 'manage',
      value: 480,
      format: 'number',
      label: 'Agency records managed',
      note: '',
      illustrative: true,
    },
    {
      ref: 'planner-trips',
      product: 'planner',
      value: 125,
      format: 'number',
      label: 'Recruitment trips and events planned',
      note: '',
      illustrative: true,
    },
    {
      ref: 'crm-agencies',
      product: 'crm',
      value: 85,
      format: 'number',
      label: 'Agencies using SAMS CRM',
      note: '',
      illustrative: true,
    },
  ] as const
  const statId: Record<string, string> = {}
  for (const s of stats) {
    const doc = await payload.create({
      collection: 'statistics',
      data: {
        product: productId(s.product),
        value: s.value,
        format: s.format,
        label: s.label,
        note: s.note || null,
        illustrative: s.illustrative,
        archived: false,
        _status: s.illustrative ? 'draft' : 'published',
      },
      draft: s.illustrative,
      context,
      req,
    })
    statId[s.ref] = doc.id
  }

  // key · label · group · product · limit · contents (statPlacements, illustrative ones dropped)
  const slots = [
    ['homePay', 'Homepage, SAMS Pay', 'homepage', 'pay', 2, ['pay-claims']],
    ['homeManage', 'Homepage, SAMS Manage', 'homepage', 'manage', 2, []],
    ['homePlanner', 'Homepage, SAMS Planner', 'homepage', 'planner', 2, []],
    ['homeCrm', 'Homepage, CRM card', 'homepage', 'crm', 3, []],
    ['productPay', 'Product page, SAMS Pay', 'product', 'pay', 4, ['pay-claims']],
    ['productManage', 'Product page, SAMS Manage', 'product', 'manage', 4, []],
    ['productPlanner', 'Product page, SAMS Planner', 'product', 'planner', 4, []],
    ['productCrm', 'Product page, SAMS CRM', 'product', 'crm', 4, []],
    [
      'institutions',
      'For institutions',
      'institutions',
      null,
      3,
      ['pay-claims', 'pay-events', 'pay-value'],
    ],
    ['about', 'About us', 'about', null, 4, ['pay-claims']],
  ] as const
  for (const [key, label, group, product, maxItems, refs] of slots) {
    await payload.create({
      collection: 'placement-slots',
      data: {
        key,
        label,
        group,
        product: product ? productId(product) : null,
        maxItems,
        statistics: refs.map((r) => statId[r]),
        _status: 'published',
      },
      context,
      req,
    })
  }

  // Shared logo strip: the eight universities in the prototype's `logos` order.
  const strip = [
    'Keele University',
    'University of Essex',
    'University of Lancashire',
    'University of Leeds',
    'University of Sheffield',
    'University of Southampton',
    'University of Westminster',
    'UWE Bristol',
  ]
  for (const [i, name] of strip.entries()) {
    const found = await payload.find({
      collection: 'organisations',
      where: { name: { equals: name } },
      depth: 0,
      limit: 1,
      req,
    })
    const org = found.docs[0]
    if (!org) continue
    await payload.update({
      collection: 'organisations',
      id: org.id,
      data: { inLogoStrip: true, stripOrder: (i + 1) * 10 },
      context,
      req,
    })
  }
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
