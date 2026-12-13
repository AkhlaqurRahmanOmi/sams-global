import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "products" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "products" ADD COLUMN "seo_image_id" uuid;
  ALTER TABLE "_products_v" ADD COLUMN "version_seo_title" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_seo_description" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_seo_image_id" uuid;
  ALTER TABLE "events" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "events" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "events" ADD COLUMN "seo_image_id" uuid;
  ALTER TABLE "_events_v" ADD COLUMN "version_seo_title" varchar;
  ALTER TABLE "_events_v" ADD COLUMN "version_seo_description" varchar;
  ALTER TABLE "_events_v" ADD COLUMN "version_seo_image_id" uuid;
  ALTER TABLE "brochures" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "brochures" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "brochures" ADD COLUMN "seo_image_id" uuid;
  ALTER TABLE "_brochures_v" ADD COLUMN "version_seo_title" varchar;
  ALTER TABLE "_brochures_v" ADD COLUMN "version_seo_description" varchar;
  ALTER TABLE "_brochures_v" ADD COLUMN "version_seo_image_id" uuid;
  ALTER TABLE "site_pages" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "seo_image_id" uuid;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_seo_title" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_seo_description" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_seo_image_id" uuid;
  ALTER TABLE "site_settings" ADD COLUMN "default_description" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "default_share_image_id" uuid;
  ALTER TABLE "products" ADD CONSTRAINT "products_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events" ADD CONSTRAINT "events_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v" ADD CONSTRAINT "_events_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "brochures" ADD CONSTRAINT "brochures_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_brochures_v" ADD CONSTRAINT "_brochures_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages" ADD CONSTRAINT "site_pages_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v" ADD CONSTRAINT "_site_pages_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_default_share_image_id_media_id_fk" FOREIGN KEY ("default_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "products_seo_seo_image_idx" ON "products" USING btree ("seo_image_id");
  CREATE INDEX "_products_v_version_seo_version_seo_image_idx" ON "_products_v" USING btree ("version_seo_image_id");
  CREATE INDEX "events_seo_seo_image_idx" ON "events" USING btree ("seo_image_id");
  CREATE INDEX "_events_v_version_seo_version_seo_image_idx" ON "_events_v" USING btree ("version_seo_image_id");
  CREATE INDEX "brochures_seo_seo_image_idx" ON "brochures" USING btree ("seo_image_id");
  CREATE INDEX "_brochures_v_version_seo_version_seo_image_idx" ON "_brochures_v" USING btree ("version_seo_image_id");
  CREATE INDEX "site_pages_seo_seo_image_idx" ON "site_pages" USING btree ("seo_image_id");
  CREATE INDEX "_site_pages_v_version_seo_version_seo_image_idx" ON "_site_pages_v" USING btree ("version_seo_image_id");
  CREATE INDEX "site_settings_default_share_image_idx" ON "site_settings" USING btree ("default_share_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" DROP CONSTRAINT "products_seo_image_id_media_id_fk";
  
  ALTER TABLE "_products_v" DROP CONSTRAINT "_products_v_version_seo_image_id_media_id_fk";
  
  ALTER TABLE "events" DROP CONSTRAINT "events_seo_image_id_media_id_fk";
  
  ALTER TABLE "_events_v" DROP CONSTRAINT "_events_v_version_seo_image_id_media_id_fk";
  
  ALTER TABLE "brochures" DROP CONSTRAINT "brochures_seo_image_id_media_id_fk";
  
  ALTER TABLE "_brochures_v" DROP CONSTRAINT "_brochures_v_version_seo_image_id_media_id_fk";
  
  ALTER TABLE "site_pages" DROP CONSTRAINT "site_pages_seo_image_id_media_id_fk";
  
  ALTER TABLE "_site_pages_v" DROP CONSTRAINT "_site_pages_v_version_seo_image_id_media_id_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_default_share_image_id_media_id_fk";
  
  DROP INDEX "products_seo_seo_image_idx";
  DROP INDEX "_products_v_version_seo_version_seo_image_idx";
  DROP INDEX "events_seo_seo_image_idx";
  DROP INDEX "_events_v_version_seo_version_seo_image_idx";
  DROP INDEX "brochures_seo_seo_image_idx";
  DROP INDEX "_brochures_v_version_seo_version_seo_image_idx";
  DROP INDEX "site_pages_seo_seo_image_idx";
  DROP INDEX "_site_pages_v_version_seo_version_seo_image_idx";
  DROP INDEX "site_settings_default_share_image_idx";
  ALTER TABLE "products" DROP COLUMN "seo_title";
  ALTER TABLE "products" DROP COLUMN "seo_description";
  ALTER TABLE "products" DROP COLUMN "seo_image_id";
  ALTER TABLE "_products_v" DROP COLUMN "version_seo_title";
  ALTER TABLE "_products_v" DROP COLUMN "version_seo_description";
  ALTER TABLE "_products_v" DROP COLUMN "version_seo_image_id";
  ALTER TABLE "events" DROP COLUMN "seo_title";
  ALTER TABLE "events" DROP COLUMN "seo_description";
  ALTER TABLE "events" DROP COLUMN "seo_image_id";
  ALTER TABLE "_events_v" DROP COLUMN "version_seo_title";
  ALTER TABLE "_events_v" DROP COLUMN "version_seo_description";
  ALTER TABLE "_events_v" DROP COLUMN "version_seo_image_id";
  ALTER TABLE "brochures" DROP COLUMN "seo_title";
  ALTER TABLE "brochures" DROP COLUMN "seo_description";
  ALTER TABLE "brochures" DROP COLUMN "seo_image_id";
  ALTER TABLE "_brochures_v" DROP COLUMN "version_seo_title";
  ALTER TABLE "_brochures_v" DROP COLUMN "version_seo_description";
  ALTER TABLE "_brochures_v" DROP COLUMN "version_seo_image_id";
  ALTER TABLE "site_pages" DROP COLUMN "seo_title";
  ALTER TABLE "site_pages" DROP COLUMN "seo_description";
  ALTER TABLE "site_pages" DROP COLUMN "seo_image_id";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_seo_title";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_seo_description";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_seo_image_id";
  ALTER TABLE "site_settings" DROP COLUMN "default_description";
  ALTER TABLE "site_settings" DROP COLUMN "default_share_image_id";`)
}
