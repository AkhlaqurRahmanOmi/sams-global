import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_products_audience" AS ENUM('institutions', 'agencies');
  CREATE TYPE "public"."enum_products_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__products_v_version_audience" AS ENUM('institutions', 'agencies');
  CREATE TYPE "public"."enum__products_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_navigation_main_product_menu" AS ENUM('none', 'institutions', 'agencies');
  CREATE TYPE "public"."enum_navigation_footer_columns_product_audience" AS ENUM('none', 'institutions', 'agencies');
  CREATE TABLE "products" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"key" varchar,
  	"slug" varchar,
  	"name" varchar,
  	"audience" "enum_products_audience",
  	"task" varchar,
  	"accent_main" varchar,
  	"accent_text" varchar,
  	"accent_tint" varchar,
  	"accent_line" varchar,
  	"accent_on" varchar,
  	"logo_id" uuid,
  	"nav_order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_products_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_products_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_key" varchar,
  	"version_slug" varchar,
  	"version_name" varchar,
  	"version_audience" "enum__products_v_version_audience",
  	"version_task" varchar,
  	"version_accent_main" varchar,
  	"version_accent_text" varchar,
  	"version_accent_tint" varchar,
  	"version_accent_line" varchar,
  	"version_accent_on" varchar,
  	"version_logo_id" uuid,
  	"version_nav_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__products_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "site_settings_address_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"line" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_social" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"company_name" varchar NOT NULL,
  	"registration" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar NOT NULL,
  	"phone_href" varchar NOT NULL,
  	"demo_href" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "navigation_main" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"product_menu" "enum_navigation_main_product_menu" DEFAULT 'none' NOT NULL,
  	"menu_heading" varchar
  );
  
  CREATE TABLE "navigation_footer_columns_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_footer_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"heading_href" varchar,
  	"product_audience" "enum_navigation_footer_columns_product_audience" DEFAULT 'none' NOT NULL
  );
  
  CREATE TABLE "navigation_legal" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "navigation" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "products_id" uuid;
  ALTER TABLE "products" ADD CONSTRAINT "products_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_parent_id_products_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings_address_lines" ADD CONSTRAINT "site_settings_address_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_social" ADD CONSTRAINT "site_settings_social_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_main" ADD CONSTRAINT "navigation_main_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_footer_columns_links" ADD CONSTRAINT "navigation_footer_columns_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_footer_columns" ADD CONSTRAINT "navigation_footer_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_legal" ADD CONSTRAINT "navigation_legal_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "products_key_idx" ON "products" USING btree ("key");
  CREATE UNIQUE INDEX "products_slug_idx" ON "products" USING btree ("slug");
  CREATE INDEX "products_logo_idx" ON "products" USING btree ("logo_id");
  CREATE INDEX "products_updated_at_idx" ON "products" USING btree ("updated_at");
  CREATE INDEX "products_created_at_idx" ON "products" USING btree ("created_at");
  CREATE INDEX "products__status_idx" ON "products" USING btree ("_status");
  CREATE INDEX "_products_v_parent_idx" ON "_products_v" USING btree ("parent_id");
  CREATE INDEX "_products_v_version_version_key_idx" ON "_products_v" USING btree ("version_key");
  CREATE INDEX "_products_v_version_version_slug_idx" ON "_products_v" USING btree ("version_slug");
  CREATE INDEX "_products_v_version_version_logo_idx" ON "_products_v" USING btree ("version_logo_id");
  CREATE INDEX "_products_v_version_version_updated_at_idx" ON "_products_v" USING btree ("version_updated_at");
  CREATE INDEX "_products_v_version_version_created_at_idx" ON "_products_v" USING btree ("version_created_at");
  CREATE INDEX "_products_v_version_version__status_idx" ON "_products_v" USING btree ("version__status");
  CREATE INDEX "_products_v_created_at_idx" ON "_products_v" USING btree ("created_at");
  CREATE INDEX "_products_v_updated_at_idx" ON "_products_v" USING btree ("updated_at");
  CREATE INDEX "_products_v_latest_idx" ON "_products_v" USING btree ("latest");
  CREATE INDEX "site_settings_address_lines_order_idx" ON "site_settings_address_lines" USING btree ("_order");
  CREATE INDEX "site_settings_address_lines_parent_id_idx" ON "site_settings_address_lines" USING btree ("_parent_id");
  CREATE INDEX "site_settings_social_order_idx" ON "site_settings_social" USING btree ("_order");
  CREATE INDEX "site_settings_social_parent_id_idx" ON "site_settings_social" USING btree ("_parent_id");
  CREATE INDEX "navigation_main_order_idx" ON "navigation_main" USING btree ("_order");
  CREATE INDEX "navigation_main_parent_id_idx" ON "navigation_main" USING btree ("_parent_id");
  CREATE INDEX "navigation_footer_columns_links_order_idx" ON "navigation_footer_columns_links" USING btree ("_order");
  CREATE INDEX "navigation_footer_columns_links_parent_id_idx" ON "navigation_footer_columns_links" USING btree ("_parent_id");
  CREATE INDEX "navigation_footer_columns_order_idx" ON "navigation_footer_columns" USING btree ("_order");
  CREATE INDEX "navigation_footer_columns_parent_id_idx" ON "navigation_footer_columns" USING btree ("_parent_id");
  CREATE INDEX "navigation_legal_order_idx" ON "navigation_legal" USING btree ("_order");
  CREATE INDEX "navigation_legal_parent_id_idx" ON "navigation_legal" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_products_id_idx" ON "payload_locked_documents_rels" USING btree ("products_id");`)

  const prevDisableRevalidate = req.context?.disableRevalidate
  req.context = { ...req.context, disableRevalidate: true }
  try {
    const productsSeed = [
      {
        key: 'manage',
        slug: 'sams-manage',
        name: 'SAMS Manage',
        audience: 'institutions' as const,
        task: 'Manage your agency network',
        navOrder: 1,
        accent: {
          main: '#1F70B7',
          text: '#1F70B7',
          tint: '#EDF4FB',
          line: '#C4DAEF',
          on: '#FFFFFF',
        },
      },
      {
        key: 'planner',
        slug: 'sams-planner',
        name: 'SAMS Planner',
        audience: 'institutions' as const,
        task: 'Plan trips and events',
        navOrder: 2,
        accent: {
          main: '#E89300',
          text: '#8A5300',
          tint: '#FDF5E6',
          line: '#F2D8A6',
          on: '#162C35',
        },
      },
      {
        key: 'pay',
        slug: 'sams-pay',
        name: 'SAMS Pay',
        audience: 'institutions' as const,
        task: 'Verify agent commission',
        navOrder: 3,
        accent: {
          main: '#6C4DAB',
          text: '#6C4DAB',
          tint: '#F3EFF9',
          line: '#D9CEEE',
          on: '#FFFFFF',
        },
      },
      {
        key: 'crm',
        slug: 'sams-crm',
        name: 'SAMS CRM',
        audience: 'agencies' as const,
        task: 'Keep track of every student enquiry and application',
        navOrder: 4,
        accent: {
          main: '#F88000',
          text: '#9C4C00',
          tint: '#FEF2E6',
          line: '#F6D2AC',
          on: '#162C35',
        },
      },
    ]

    for (const product of productsSeed) {
      await payload.create({
        collection: 'products',
        // Migration predates later required fields (e.g. 06-product-pages).
        data: {
          ...product,
          _status: 'published',
        } as never,
        context: { disableRevalidate: true },
        req,
      })
    }

    await payload.updateGlobal({
      slug: 'site-settings',
      data: {
        companyName: 'SAMS Global Solutions Ltd',
        addressLines: [
          { line: 'The Work Station, 15 Paternoster Row' },
          { line: 'Sheffield S1 2BX' },
        ],
        registration: 'Registered in England & Wales',
        email: 'contact@samsglobal.co.uk',
        phone: '+44 (0) 114 272 5444',
        phoneHref: 'tel:+441142725444',
        social: [
          { label: 'LinkedIn', href: 'https://www.linkedin.com/company/sams-global/' },
          { label: 'Facebook', href: 'https://www.facebook.com/samsglobal.co.uk' },
          { label: 'YouTube', href: 'https://www.youtube.com/@SAMSGlobalSolutions' },
        ],
        demoHref: '/book-a-demo',
      },
      context: { disableRevalidate: true },
      req,
    })

    await payload.updateGlobal({
      slug: 'navigation',
      data: {
        main: [
          { label: 'Home', href: '/', productMenu: 'none' },
          {
            label: 'For institutions',
            href: '/institutions',
            productMenu: 'institutions',
            menuHeading: 'Products for institutions',
          },
          {
            label: 'For agencies',
            href: '/agencies',
            productMenu: 'agencies',
            menuHeading: 'Products for agencies',
          },
          { label: 'About', href: '/about', productMenu: 'none' },
          { label: 'Events & Insights', href: '/events-and-insights', productMenu: 'none' },
          { label: 'Brochures', href: '/brochures', productMenu: 'none' },
          { label: 'Contact', href: '/contact?type=enquiry', productMenu: 'none' },
        ],
        footerColumns: [
          {
            heading: 'For institutions',
            headingHref: '/institutions',
            productAudience: 'institutions',
            links: [],
          },
          {
            heading: 'For agencies',
            headingHref: '/agencies',
            productAudience: 'agencies',
            links: [
              {
                label: 'Agent Maturity Programme',
                href: '/agent-maturity-programme#for-agencies',
              },
            ],
          },
          {
            heading: 'Company',
            productAudience: 'none',
            links: [
              { label: 'About us', href: '/about' },
              { label: 'Our partners', href: '/about#our-partners' },
              { label: 'Events & Insights', href: '/events-and-insights' },
              { label: 'Webinars', href: '/events-and-insights?tab=webinars' },
              { label: 'Articles', href: '/events-and-insights?tab=articles' },
              { label: 'Brochures', href: '/brochures' },
              { label: 'Contact', href: '/contact?type=enquiry' },
            ],
          },
        ],
        legal: [
          { label: 'Terms & Conditions', href: '/terms-and-conditions/' },
          { label: 'Privacy Policy', href: '/privacy-policy/' },
          { label: 'Data Processing Agreement', href: '/data-processing-agreement/' },
          { label: 'Data Security', href: '/data-security/' },
        ],
      },
      context: { disableRevalidate: true },
      req,
    })
  } finally {
    if (req.context) {
      req.context.disableRevalidate = prevDisableRevalidate
    }
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_address_lines" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_social" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_main" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_footer_columns_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_footer_columns" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_legal" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "products" CASCADE;
  DROP TABLE "_products_v" CASCADE;
  DROP TABLE "site_settings_address_lines" CASCADE;
  DROP TABLE "site_settings_social" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "navigation_main" CASCADE;
  DROP TABLE "navigation_footer_columns_links" CASCADE;
  DROP TABLE "navigation_footer_columns" CASCADE;
  DROP TABLE "navigation_legal" CASCADE;
  DROP TABLE "navigation" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_products_fk";
  
  DROP INDEX "payload_locked_documents_rels_products_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "products_id";
  DROP TYPE "public"."enum_products_audience";
  DROP TYPE "public"."enum_products_status";
  DROP TYPE "public"."enum__products_v_version_audience";
  DROP TYPE "public"."enum__products_v_version_status";
  DROP TYPE "public"."enum_navigation_main_product_menu";
  DROP TYPE "public"."enum_navigation_footer_columns_product_audience";`)
}
