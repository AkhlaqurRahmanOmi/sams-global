import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_events_email_reminder_offsets" AS ENUM('1w', '3d', '1d', '3h', '1h', '15m');
  CREATE TYPE "public"."enum__events_v_version_email_reminder_offsets" AS ENUM('1w', '3d', '1d', '3h', '1h', '15m');
  CREATE TYPE "public"."enum_email_log_kind" AS ENUM('confirmation', 'reminder', 'joining-link', 'update', 'invitation', 'code', 'reset');
  CREATE TYPE "public"."enum_email_log_status" AS ENUM('logged', 'sent', 'failed');
  CREATE TYPE "public"."enum_email_reminders_offset" AS ENUM('1w', '3d', '1d', '3h', '1h', '15m');
  CREATE TYPE "public"."enum_email_reminders_status" AS ENUM('pending', 'claimed', 'sent', 'failed');
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'sendDueReminders');
  CREATE TYPE "public"."enum_payload_jobs_log_state" AS ENUM('failed', 'succeeded');
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'sendDueReminders');
  ALTER TYPE "public"."enum_audit_log_action" ADD VALUE 'email.send';
  CREATE TABLE "events_email_reminder_offsets" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "enum_events_email_reminder_offsets",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "_events_v_version_email_reminder_offsets" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "enum__events_v_version_email_reminder_offsets",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "email_log" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"to" varchar NOT NULL,
  	"subject" varchar NOT NULL,
  	"kind" "enum_email_log_kind" NOT NULL,
  	"event_id" uuid,
  	"registration_id" uuid,
  	"meet_link" varchar,
  	"status" "enum_email_log_status" NOT NULL,
  	"error" varchar,
  	"sent_at" timestamp(3) with time zone NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "email_reminders" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"event_id" uuid NOT NULL,
  	"registration_id" uuid NOT NULL,
  	"offset" "enum_email_reminders_offset" NOT NULL,
  	"send_at" timestamp(3) with time zone NOT NULL,
  	"status" "enum_email_reminders_status" DEFAULT 'pending' NOT NULL,
  	"claimed_at" timestamp(3) with time zone,
  	"sent_at" timestamp(3) with time zone,
  	"error" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_jobs_log" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"executed_at" timestamp(3) with time zone NOT NULL,
  	"completed_at" timestamp(3) with time zone NOT NULL,
  	"task_slug" "enum_payload_jobs_log_task_slug" NOT NULL,
  	"task_i_d" varchar NOT NULL,
  	"input" jsonb,
  	"output" jsonb,
  	"state" "enum_payload_jobs_log_state" NOT NULL,
  	"error" jsonb
  );
  
  CREATE TABLE "payload_jobs" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"input" jsonb,
  	"completed_at" timestamp(3) with time zone,
  	"total_tried" numeric DEFAULT 0,
  	"has_error" boolean DEFAULT false,
  	"error" jsonb,
  	"task_slug" "enum_payload_jobs_task_slug",
  	"queue" varchar DEFAULT 'default',
  	"wait_until" timestamp(3) with time zone,
  	"processing" boolean DEFAULT false,
  	"meta" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_jobs_stats" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"stats" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "events" ADD COLUMN "meet_link" varchar;
  ALTER TABLE "events" ADD COLUMN "email_confirmation_subject" varchar;
  ALTER TABLE "events" ADD COLUMN "email_confirmation_body" jsonb;
  ALTER TABLE "events" ADD COLUMN "email_reminder_subject" varchar;
  ALTER TABLE "events" ADD COLUMN "email_reminder_body" varchar;
  ALTER TABLE "_events_v" ADD COLUMN "version_meet_link" varchar;
  ALTER TABLE "_events_v" ADD COLUMN "version_email_confirmation_subject" varchar;
  ALTER TABLE "_events_v" ADD COLUMN "version_email_confirmation_body" jsonb;
  ALTER TABLE "_events_v" ADD COLUMN "version_email_reminder_subject" varchar;
  ALTER TABLE "_events_v" ADD COLUMN "version_email_reminder_body" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "email_log_id" uuid;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "email_reminders_id" uuid;
  ALTER TABLE "events_email_reminder_offsets" ADD CONSTRAINT "events_email_reminder_offsets_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_version_email_reminder_offsets" ADD CONSTRAINT "_events_v_version_email_reminder_offsets_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "email_log" ADD CONSTRAINT "email_log_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "email_log" ADD CONSTRAINT "email_log_registration_id_registrations_id_fk" FOREIGN KEY ("registration_id") REFERENCES "public"."registrations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "email_reminders" ADD CONSTRAINT "email_reminders_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "email_reminders" ADD CONSTRAINT "email_reminders_registration_id_registrations_id_fk" FOREIGN KEY ("registration_id") REFERENCES "public"."registrations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_jobs_log" ADD CONSTRAINT "payload_jobs_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."payload_jobs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "events_email_reminder_offsets_order_idx" ON "events_email_reminder_offsets" USING btree ("order");
  CREATE INDEX "events_email_reminder_offsets_parent_idx" ON "events_email_reminder_offsets" USING btree ("parent_id");
  CREATE INDEX "_events_v_version_email_reminder_offsets_order_idx" ON "_events_v_version_email_reminder_offsets" USING btree ("order");
  CREATE INDEX "_events_v_version_email_reminder_offsets_parent_idx" ON "_events_v_version_email_reminder_offsets" USING btree ("parent_id");
  CREATE INDEX "email_log_to_idx" ON "email_log" USING btree ("to");
  CREATE INDEX "email_log_kind_idx" ON "email_log" USING btree ("kind");
  CREATE INDEX "email_log_event_idx" ON "email_log" USING btree ("event_id");
  CREATE INDEX "email_log_registration_idx" ON "email_log" USING btree ("registration_id");
  CREATE INDEX "email_log_status_idx" ON "email_log" USING btree ("status");
  CREATE INDEX "email_log_sent_at_idx" ON "email_log" USING btree ("sent_at");
  CREATE INDEX "email_log_updated_at_idx" ON "email_log" USING btree ("updated_at");
  CREATE INDEX "email_log_created_at_idx" ON "email_log" USING btree ("created_at");
  CREATE INDEX "email_reminders_event_idx" ON "email_reminders" USING btree ("event_id");
  CREATE INDEX "email_reminders_registration_idx" ON "email_reminders" USING btree ("registration_id");
  CREATE INDEX "email_reminders_offset_idx" ON "email_reminders" USING btree ("offset");
  CREATE INDEX "email_reminders_send_at_idx" ON "email_reminders" USING btree ("send_at");
  CREATE INDEX "email_reminders_status_idx" ON "email_reminders" USING btree ("status");
  CREATE INDEX "email_reminders_updated_at_idx" ON "email_reminders" USING btree ("updated_at");
  CREATE INDEX "email_reminders_created_at_idx" ON "email_reminders" USING btree ("created_at");
  CREATE INDEX "payload_jobs_log_order_idx" ON "payload_jobs_log" USING btree ("_order");
  CREATE INDEX "payload_jobs_log_parent_id_idx" ON "payload_jobs_log" USING btree ("_parent_id");
  CREATE INDEX "payload_jobs_completed_at_idx" ON "payload_jobs" USING btree ("completed_at");
  CREATE INDEX "payload_jobs_total_tried_idx" ON "payload_jobs" USING btree ("total_tried");
  CREATE INDEX "payload_jobs_has_error_idx" ON "payload_jobs" USING btree ("has_error");
  CREATE INDEX "payload_jobs_task_slug_idx" ON "payload_jobs" USING btree ("task_slug");
  CREATE INDEX "payload_jobs_queue_idx" ON "payload_jobs" USING btree ("queue");
  CREATE INDEX "payload_jobs_wait_until_idx" ON "payload_jobs" USING btree ("wait_until");
  CREATE INDEX "payload_jobs_processing_idx" ON "payload_jobs" USING btree ("processing");
  CREATE INDEX "payload_jobs_updated_at_idx" ON "payload_jobs" USING btree ("updated_at");
  CREATE INDEX "payload_jobs_created_at_idx" ON "payload_jobs" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_email_log_fk" FOREIGN KEY ("email_log_id") REFERENCES "public"."email_log"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_email_reminders_fk" FOREIGN KEY ("email_reminders_id") REFERENCES "public"."email_reminders"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_email_log_id_idx" ON "payload_locked_documents_rels" USING btree ("email_log_id");
  CREATE INDEX "payload_locked_documents_rels_email_reminders_id_idx" ON "payload_locked_documents_rels" USING btree ("email_reminders_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "events_email_reminder_offsets" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v_version_email_reminder_offsets" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "email_log" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "email_reminders" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload_jobs_log" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload_jobs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload_jobs_stats" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "events_email_reminder_offsets" CASCADE;
  DROP TABLE "_events_v_version_email_reminder_offsets" CASCADE;
  DROP TABLE "email_log" CASCADE;
  DROP TABLE "email_reminders" CASCADE;
  DROP TABLE "payload_jobs_log" CASCADE;
  DROP TABLE "payload_jobs" CASCADE;
  DROP TABLE "payload_jobs_stats" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_email_log_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_email_reminders_fk";
  
  ALTER TABLE "audit_log" ALTER COLUMN "action" SET DATA TYPE text;
  DROP TYPE "public"."enum_audit_log_action";
  CREATE TYPE "public"."enum_audit_log_action" AS ENUM('publish', 'unpublish', 'delete', 'archive', 'restore', 'export', 'user.create', 'user.update', 'user.delete', 'role.create', 'role.update', 'role.delete');
  ALTER TABLE "audit_log" ALTER COLUMN "action" SET DATA TYPE "public"."enum_audit_log_action" USING "action"::"public"."enum_audit_log_action";
  DROP INDEX "payload_locked_documents_rels_email_log_id_idx";
  DROP INDEX "payload_locked_documents_rels_email_reminders_id_idx";
  ALTER TABLE "events" DROP COLUMN "meet_link";
  ALTER TABLE "events" DROP COLUMN "email_confirmation_subject";
  ALTER TABLE "events" DROP COLUMN "email_confirmation_body";
  ALTER TABLE "events" DROP COLUMN "email_reminder_subject";
  ALTER TABLE "events" DROP COLUMN "email_reminder_body";
  ALTER TABLE "_events_v" DROP COLUMN "version_meet_link";
  ALTER TABLE "_events_v" DROP COLUMN "version_email_confirmation_subject";
  ALTER TABLE "_events_v" DROP COLUMN "version_email_confirmation_body";
  ALTER TABLE "_events_v" DROP COLUMN "version_email_reminder_subject";
  ALTER TABLE "_events_v" DROP COLUMN "version_email_reminder_body";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "email_log_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "email_reminders_id";
  DROP TYPE "public"."enum_events_email_reminder_offsets";
  DROP TYPE "public"."enum__events_v_version_email_reminder_offsets";
  DROP TYPE "public"."enum_email_log_kind";
  DROP TYPE "public"."enum_email_log_status";
  DROP TYPE "public"."enum_email_reminders_offset";
  DROP TYPE "public"."enum_email_reminders_status";
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  DROP TYPE "public"."enum_payload_jobs_log_state";
  DROP TYPE "public"."enum_payload_jobs_task_slug";`)
}
