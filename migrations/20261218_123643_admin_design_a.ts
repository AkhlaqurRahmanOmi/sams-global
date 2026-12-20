import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_homepage_feature_fallback_kind" AS ENUM('brochure', 'event', 'article');
  CREATE TYPE "public"."enum_homepage_feature_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__homepage_feature_v_version_fallback_kind" AS ENUM('brochure', 'event', 'article');
  CREATE TYPE "public"."enum__homepage_feature_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "homepage_feature" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"fallback_kind" "enum_homepage_feature_fallback_kind" DEFAULT 'brochure',
  	"fallback_event_id" uuid,
  	"fallback_brochure_id" uuid,
  	"_status" "enum_homepage_feature_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_homepage_feature_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"version_fallback_kind" "enum__homepage_feature_v_version_fallback_kind" DEFAULT 'brochure',
  	"version_fallback_event_id" uuid,
  	"version_fallback_brochure_id" uuid,
  	"version__status" "enum__homepage_feature_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "homepage_feature" ADD CONSTRAINT "homepage_feature_fallback_event_id_events_id_fk" FOREIGN KEY ("fallback_event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_feature" ADD CONSTRAINT "homepage_feature_fallback_brochure_id_brochures_id_fk" FOREIGN KEY ("fallback_brochure_id") REFERENCES "public"."brochures"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_homepage_feature_v" ADD CONSTRAINT "_homepage_feature_v_version_fallback_event_id_events_id_fk" FOREIGN KEY ("version_fallback_event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_homepage_feature_v" ADD CONSTRAINT "_homepage_feature_v_version_fallback_brochure_id_br_bbfd2457_fk" FOREIGN KEY ("version_fallback_brochure_id") REFERENCES "public"."brochures"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "homepage_feature_fallback_event_idx" ON "homepage_feature" USING btree ("fallback_event_id");
  CREATE INDEX "homepage_feature_fallback_brochure_idx" ON "homepage_feature" USING btree ("fallback_brochure_id");
  CREATE INDEX "homepage_feature__status_idx" ON "homepage_feature" USING btree ("_status");
  CREATE INDEX "_homepage_feature_v_version_version_fallback_event_idx" ON "_homepage_feature_v" USING btree ("version_fallback_event_id");
  CREATE INDEX "_homepage_feature_v_version_version_fallback_brochure_idx" ON "_homepage_feature_v" USING btree ("version_fallback_brochure_id");
  CREATE INDEX "_homepage_feature_v_version_version__status_idx" ON "_homepage_feature_v" USING btree ("version__status");
  CREATE INDEX "_homepage_feature_v_created_at_idx" ON "_homepage_feature_v" USING btree ("created_at");
  CREATE INDEX "_homepage_feature_v_updated_at_idx" ON "_homepage_feature_v" USING btree ("updated_at");
  CREATE INDEX "_homepage_feature_v_latest_idx" ON "_homepage_feature_v" USING btree ("latest");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "homepage_feature" CASCADE;
  DROP TABLE "_homepage_feature_v" CASCADE;
  DROP TYPE "public"."enum_homepage_feature_fallback_kind";
  DROP TYPE "public"."enum_homepage_feature_status";
  DROP TYPE "public"."enum__homepage_feature_v_version_fallback_kind";
  DROP TYPE "public"."enum__homepage_feature_v_version_status";`)
}
