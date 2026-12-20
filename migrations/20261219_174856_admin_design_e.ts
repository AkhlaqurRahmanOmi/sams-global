import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_calculator_enquiries_asked_for" AS ENUM('none', 'business-case', 'demo');
  ALTER TYPE "public"."enum_audit_log_action" ADD VALUE 'settings.update';
  CREATE TABLE "calculator_codes" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"email" varchar NOT NULL,
  	"code_hash" varchar NOT NULL,
  	"details" jsonb NOT NULL,
  	"expires_at" timestamp(3) with time zone NOT NULL,
  	"attempts_left" numeric DEFAULT 5 NOT NULL,
  	"resend_after" timestamp(3) with time zone NOT NULL,
  	"verified_at" timestamp(3) with time zone,
  	"ip_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "calculator_enquiries" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"email_verified" boolean DEFAULT true NOT NULL,
  	"verified_at" timestamp(3) with time zone,
  	"institution" varchar NOT NULL,
  	"job_title" varchar NOT NULL,
  	"country" varchar NOT NULL,
  	"currency" varchar NOT NULL,
  	"inputs" jsonb NOT NULL,
  	"results" jsonb NOT NULL,
  	"settings_snapshot" jsonb NOT NULL,
  	"asked_for" "enum_calculator_enquiries_asked_for" DEFAULT 'none' NOT NULL,
  	"ip_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "calculator_settings_staff_cost_ranges" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"currency" varchar NOT NULL,
  	"min" numeric NOT NULL,
  	"max" numeric NOT NULL,
  	"illustration" numeric
  );
  
  CREATE TABLE "calculator_settings" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"benchmark_rate_pct" numeric DEFAULT 78.6 NOT NULL,
  	"lifetime_claims" numeric DEFAULT 54237 NOT NULL,
  	"instant_claims" numeric DEFAULT 42636 NOT NULL,
  	"working_day_hours" numeric DEFAULT 7.5 NOT NULL,
  	"uk_staff_cost" numeric DEFAULT 20 NOT NULL,
  	"default_new_students" numeric DEFAULT 5000 NOT NULL,
  	"min_new_students" numeric DEFAULT 0 NOT NULL,
  	"max_new_students" numeric DEFAULT 50000 NOT NULL,
  	"default_agent_pct" numeric DEFAULT 60 NOT NULL,
  	"min_agent_pct" numeric DEFAULT 0 NOT NULL,
  	"max_agent_pct" numeric DEFAULT 100 NOT NULL,
  	"default_additional_claims" numeric DEFAULT 0 NOT NULL,
  	"min_additional_claims" numeric DEFAULT 0 NOT NULL,
  	"max_additional_claims" numeric DEFAULT 25000 NOT NULL,
  	"default_minutes_per_claim" numeric DEFAULT 10 NOT NULL,
  	"min_minutes_per_claim" numeric DEFAULT 1 NOT NULL,
  	"max_minutes_per_claim" numeric DEFAULT 30 NOT NULL,
  	"blocked_domains" varchar DEFAULT 'gmail.com
  googlemail.com
  yahoo.com
  yahoo.co.uk
  yahoo.in
  hotmail.com
  hotmail.co.uk
  outlook.com
  live.com
  msn.com
  icloud.com
  me.com
  mac.com
  aol.com
  proton.me
  protonmail.com
  zoho.com
  gmx.com
  gmx.net
  mail.com
  yandex.com
  yandex.ru
  qq.com
  163.com
  126.com
  btinternet.com
  sky.com
  virginmedia.com
  mailinator.com
  guerrillamail.com
  10minutemail.com
  tempmail.com
  throwawaymail.com
  yopmail.com
  trashmail.com
  sharklasers.com
  getnada.com
  dispostable.com
  temp-mail.org
  fakeinbox.com',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "calculator_codes_id" uuid;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "calculator_enquiries_id" uuid;
  ALTER TABLE "calculator_settings_staff_cost_ranges" ADD CONSTRAINT "calculator_settings_staff_cost_ranges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."calculator_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "calculator_codes_email_idx" ON "calculator_codes" USING btree ("email");
  CREATE INDEX "calculator_codes_expires_at_idx" ON "calculator_codes" USING btree ("expires_at");
  CREATE INDEX "calculator_codes_ip_hash_idx" ON "calculator_codes" USING btree ("ip_hash");
  CREATE INDEX "calculator_codes_updated_at_idx" ON "calculator_codes" USING btree ("updated_at");
  CREATE INDEX "calculator_codes_created_at_idx" ON "calculator_codes" USING btree ("created_at");
  CREATE INDEX "calculator_enquiries_email_idx" ON "calculator_enquiries" USING btree ("email");
  CREATE INDEX "calculator_enquiries_institution_idx" ON "calculator_enquiries" USING btree ("institution");
  CREATE INDEX "calculator_enquiries_country_idx" ON "calculator_enquiries" USING btree ("country");
  CREATE INDEX "calculator_enquiries_ip_hash_idx" ON "calculator_enquiries" USING btree ("ip_hash");
  CREATE INDEX "calculator_enquiries_updated_at_idx" ON "calculator_enquiries" USING btree ("updated_at");
  CREATE INDEX "calculator_enquiries_created_at_idx" ON "calculator_enquiries" USING btree ("created_at");
  CREATE INDEX "calculator_settings_staff_cost_ranges_order_idx" ON "calculator_settings_staff_cost_ranges" USING btree ("_order");
  CREATE INDEX "calculator_settings_staff_cost_ranges_parent_id_idx" ON "calculator_settings_staff_cost_ranges" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_calculator_codes_fk" FOREIGN KEY ("calculator_codes_id") REFERENCES "public"."calculator_codes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_calculator_enquiries_fk" FOREIGN KEY ("calculator_enquiries_id") REFERENCES "public"."calculator_enquiries"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_calculator_codes_id_idx" ON "payload_locked_documents_rels" USING btree ("calculator_codes_id");
  CREATE INDEX "payload_locked_documents_rels_calculator_enquiries_id_idx" ON "payload_locked_documents_rels" USING btree ("calculator_enquiries_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "calculator_codes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "calculator_enquiries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "calculator_settings_staff_cost_ranges" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "calculator_settings" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "calculator_codes" CASCADE;
  DROP TABLE "calculator_enquiries" CASCADE;
  DROP TABLE "calculator_settings_staff_cost_ranges" CASCADE;
  DROP TABLE "calculator_settings" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_calculator_codes_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_calculator_enquiries_fk";
  
  ALTER TABLE "audit_log" ALTER COLUMN "action" SET DATA TYPE text;
  DROP TYPE "public"."enum_audit_log_action";
  CREATE TYPE "public"."enum_audit_log_action" AS ENUM('publish', 'unpublish', 'delete', 'archive', 'restore', 'export', 'user.create', 'user.update', 'user.delete', 'role.create', 'role.update', 'role.delete', 'email.send');
  ALTER TABLE "audit_log" ALTER COLUMN "action" SET DATA TYPE "public"."enum_audit_log_action" USING "action"::"public"."enum_audit_log_action";
  DROP INDEX "payload_locked_documents_rels_calculator_codes_id_idx";
  DROP INDEX "payload_locked_documents_rels_calculator_enquiries_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "calculator_codes_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "calculator_enquiries_id";
  DROP TYPE "public"."enum_calculator_enquiries_asked_for";`)
}
