import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "preview_cards" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "preview_cards" ADD COLUMN "crop_zoom" numeric DEFAULT 1;
  ALTER TABLE "preview_cards" ADD COLUMN "archived" boolean DEFAULT false;
  ALTER TABLE "_preview_cards_v" ADD COLUMN "version_subtitle" varchar;
  ALTER TABLE "_preview_cards_v" ADD COLUMN "version_crop_zoom" numeric DEFAULT 1;
  ALTER TABLE "_preview_cards_v" ADD COLUMN "version_archived" boolean DEFAULT false;
  ALTER TABLE "product_previews" ADD COLUMN "pay_homepage_intro_heading" varchar;
  ALTER TABLE "product_previews" ADD COLUMN "pay_homepage_intro_introduction" varchar;
  ALTER TABLE "product_previews" ADD COLUMN "pay_homepage_intro_example" varchar;
  ALTER TABLE "product_previews" ADD COLUMN "manage_homepage_intro_heading" varchar;
  ALTER TABLE "product_previews" ADD COLUMN "manage_homepage_intro_introduction" varchar;
  ALTER TABLE "product_previews" ADD COLUMN "manage_homepage_intro_example" varchar;
  ALTER TABLE "product_previews" ADD COLUMN "planner_homepage_intro_heading" varchar;
  ALTER TABLE "product_previews" ADD COLUMN "planner_homepage_intro_introduction" varchar;
  ALTER TABLE "product_previews" ADD COLUMN "planner_homepage_intro_example" varchar;
  ALTER TABLE "product_previews" ADD COLUMN "crm_homepage_intro_heading" varchar;
  ALTER TABLE "product_previews" ADD COLUMN "crm_homepage_intro_introduction" varchar;
  ALTER TABLE "product_previews" ADD COLUMN "crm_homepage_intro_example" varchar;
  ALTER TABLE "_product_previews_v" ADD COLUMN "version_pay_homepage_intro_heading" varchar;
  ALTER TABLE "_product_previews_v" ADD COLUMN "version_pay_homepage_intro_introduction" varchar;
  ALTER TABLE "_product_previews_v" ADD COLUMN "version_pay_homepage_intro_example" varchar;
  ALTER TABLE "_product_previews_v" ADD COLUMN "version_manage_homepage_intro_heading" varchar;
  ALTER TABLE "_product_previews_v" ADD COLUMN "version_manage_homepage_intro_introduction" varchar;
  ALTER TABLE "_product_previews_v" ADD COLUMN "version_manage_homepage_intro_example" varchar;
  ALTER TABLE "_product_previews_v" ADD COLUMN "version_planner_homepage_intro_heading" varchar;
  ALTER TABLE "_product_previews_v" ADD COLUMN "version_planner_homepage_intro_introduction" varchar;
  ALTER TABLE "_product_previews_v" ADD COLUMN "version_planner_homepage_intro_example" varchar;
  ALTER TABLE "_product_previews_v" ADD COLUMN "version_crm_homepage_intro_heading" varchar;
  ALTER TABLE "_product_previews_v" ADD COLUMN "version_crm_homepage_intro_introduction" varchar;
  ALTER TABLE "_product_previews_v" ADD COLUMN "version_crm_homepage_intro_example" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "preview_cards" DROP COLUMN "subtitle";
  ALTER TABLE "preview_cards" DROP COLUMN "crop_zoom";
  ALTER TABLE "preview_cards" DROP COLUMN "archived";
  ALTER TABLE "_preview_cards_v" DROP COLUMN "version_subtitle";
  ALTER TABLE "_preview_cards_v" DROP COLUMN "version_crop_zoom";
  ALTER TABLE "_preview_cards_v" DROP COLUMN "version_archived";
  ALTER TABLE "product_previews" DROP COLUMN "pay_homepage_intro_heading";
  ALTER TABLE "product_previews" DROP COLUMN "pay_homepage_intro_introduction";
  ALTER TABLE "product_previews" DROP COLUMN "pay_homepage_intro_example";
  ALTER TABLE "product_previews" DROP COLUMN "manage_homepage_intro_heading";
  ALTER TABLE "product_previews" DROP COLUMN "manage_homepage_intro_introduction";
  ALTER TABLE "product_previews" DROP COLUMN "manage_homepage_intro_example";
  ALTER TABLE "product_previews" DROP COLUMN "planner_homepage_intro_heading";
  ALTER TABLE "product_previews" DROP COLUMN "planner_homepage_intro_introduction";
  ALTER TABLE "product_previews" DROP COLUMN "planner_homepage_intro_example";
  ALTER TABLE "product_previews" DROP COLUMN "crm_homepage_intro_heading";
  ALTER TABLE "product_previews" DROP COLUMN "crm_homepage_intro_introduction";
  ALTER TABLE "product_previews" DROP COLUMN "crm_homepage_intro_example";
  ALTER TABLE "_product_previews_v" DROP COLUMN "version_pay_homepage_intro_heading";
  ALTER TABLE "_product_previews_v" DROP COLUMN "version_pay_homepage_intro_introduction";
  ALTER TABLE "_product_previews_v" DROP COLUMN "version_pay_homepage_intro_example";
  ALTER TABLE "_product_previews_v" DROP COLUMN "version_manage_homepage_intro_heading";
  ALTER TABLE "_product_previews_v" DROP COLUMN "version_manage_homepage_intro_introduction";
  ALTER TABLE "_product_previews_v" DROP COLUMN "version_manage_homepage_intro_example";
  ALTER TABLE "_product_previews_v" DROP COLUMN "version_planner_homepage_intro_heading";
  ALTER TABLE "_product_previews_v" DROP COLUMN "version_planner_homepage_intro_introduction";
  ALTER TABLE "_product_previews_v" DROP COLUMN "version_planner_homepage_intro_example";
  ALTER TABLE "_product_previews_v" DROP COLUMN "version_crm_homepage_intro_heading";
  ALTER TABLE "_product_previews_v" DROP COLUMN "version_crm_homepage_intro_introduction";
  ALTER TABLE "_product_previews_v" DROP COLUMN "version_crm_homepage_intro_example";`)
}
