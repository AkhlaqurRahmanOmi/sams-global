import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_testimonials_type" AS ENUM('quote', 'video');
  CREATE TYPE "public"."enum__testimonials_v_version_type" AS ENUM('quote', 'video');
  ALTER TABLE "testimonials" ADD COLUMN "type" "enum_testimonials_type" DEFAULT 'quote';
  ALTER TABLE "testimonials" ADD COLUMN "speaker_name" varchar;
  ALTER TABLE "testimonials" ADD COLUMN "speaker_role" varchar;
  ALTER TABLE "testimonials" ADD COLUMN "youtube_url" varchar;
  ALTER TABLE "testimonials" ADD COLUMN "youtube_id" varchar;
  ALTER TABLE "testimonials" ADD COLUMN "duration" varchar;
  ALTER TABLE "testimonials" ADD COLUMN "cover_id" uuid;
  ALTER TABLE "testimonials" ADD COLUMN "cover_alt" varchar;
  ALTER TABLE "testimonials" ADD COLUMN "transcript" varchar;
  ALTER TABLE "testimonials" ADD COLUMN "captions_on_you_tube" boolean DEFAULT false;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_type" "enum__testimonials_v_version_type" DEFAULT 'quote';
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_speaker_name" varchar;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_speaker_role" varchar;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_youtube_url" varchar;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_youtube_id" varchar;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_duration" varchar;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_cover_id" uuid;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_cover_alt" varchar;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_transcript" varchar;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_captions_on_you_tube" boolean DEFAULT false;
  ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "testimonials_youtube_id_idx" ON "testimonials" USING btree ("youtube_id");
  CREATE INDEX "testimonials_cover_idx" ON "testimonials" USING btree ("cover_id");
  CREATE INDEX "_testimonials_v_version_version_youtube_id_idx" ON "_testimonials_v" USING btree ("version_youtube_id");
  CREATE INDEX "_testimonials_v_version_version_cover_idx" ON "_testimonials_v" USING btree ("version_cover_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "testimonials" DROP CONSTRAINT "testimonials_cover_id_media_id_fk";
  
  ALTER TABLE "_testimonials_v" DROP CONSTRAINT "_testimonials_v_version_cover_id_media_id_fk";
  
  DROP INDEX "testimonials_youtube_id_idx";
  DROP INDEX "testimonials_cover_idx";
  DROP INDEX "_testimonials_v_version_version_youtube_id_idx";
  DROP INDEX "_testimonials_v_version_version_cover_idx";
  ALTER TABLE "testimonials" DROP COLUMN "type";
  ALTER TABLE "testimonials" DROP COLUMN "speaker_name";
  ALTER TABLE "testimonials" DROP COLUMN "speaker_role";
  ALTER TABLE "testimonials" DROP COLUMN "youtube_url";
  ALTER TABLE "testimonials" DROP COLUMN "youtube_id";
  ALTER TABLE "testimonials" DROP COLUMN "duration";
  ALTER TABLE "testimonials" DROP COLUMN "cover_id";
  ALTER TABLE "testimonials" DROP COLUMN "cover_alt";
  ALTER TABLE "testimonials" DROP COLUMN "transcript";
  ALTER TABLE "testimonials" DROP COLUMN "captions_on_you_tube";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_type";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_speaker_name";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_speaker_role";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_youtube_url";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_youtube_id";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_duration";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_cover_id";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_cover_alt";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_transcript";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_captions_on_you_tube";
  DROP TYPE "public"."enum_testimonials_type";
  DROP TYPE "public"."enum__testimonials_v_version_type";`)
}
