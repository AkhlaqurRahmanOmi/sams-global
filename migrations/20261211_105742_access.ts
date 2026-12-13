import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_account_status" AS ENUM('active', 'suspended');
  CREATE TYPE "public"."enum_audit_log_action" AS ENUM('publish', 'unpublish', 'delete', 'archive', 'restore', 'export', 'user.create', 'user.update', 'user.delete', 'role.create', 'role.update', 'role.delete');
  CREATE TABLE "users_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "roles" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar NOT NULL,
  	"description" varchar,
  	"full_access" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "roles_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "audit_log" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"user_id" uuid,
  	"user_email" varchar NOT NULL,
  	"action" "enum_audit_log_action" NOT NULL,
  	"entity_type" varchar NOT NULL,
  	"entity_id" varchar,
  	"entity_label" varchar,
  	"detail" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "users" ADD COLUMN "role_id" uuid;
  ALTER TABLE "users" ADD COLUMN "account_status" "enum_users_account_status" DEFAULT 'active' NOT NULL;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "roles_id" uuid;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "audit_log_id" uuid;
  ALTER TABLE "users_texts" ADD CONSTRAINT "users_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "roles_texts" ADD CONSTRAINT "roles_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "users_texts_order_parent" ON "users_texts" USING btree ("order","parent_id");
  CREATE UNIQUE INDEX "roles_name_idx" ON "roles" USING btree ("name");
  CREATE INDEX "roles_updated_at_idx" ON "roles" USING btree ("updated_at");
  CREATE INDEX "roles_created_at_idx" ON "roles" USING btree ("created_at");
  CREATE INDEX "roles_texts_order_parent" ON "roles_texts" USING btree ("order","parent_id");
  CREATE INDEX "audit_log_user_idx" ON "audit_log" USING btree ("user_id");
  CREATE INDEX "audit_log_action_idx" ON "audit_log" USING btree ("action");
  CREATE INDEX "audit_log_entity_type_idx" ON "audit_log" USING btree ("entity_type");
  CREATE INDEX "audit_log_updated_at_idx" ON "audit_log" USING btree ("updated_at");
  CREATE INDEX "audit_log_created_at_idx" ON "audit_log" USING btree ("created_at");
  ALTER TABLE "users" ADD CONSTRAINT "users_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_roles_fk" FOREIGN KEY ("roles_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_audit_log_fk" FOREIGN KEY ("audit_log_id") REFERENCES "public"."audit_log"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_role_idx" ON "users" USING btree ("role_id");
  CREATE INDEX "payload_locked_documents_rels_roles_id_idx" ON "payload_locked_documents_rels" USING btree ("roles_id");
  CREATE INDEX "payload_locked_documents_rels_audit_log_id_idx" ON "payload_locked_documents_rels" USING btree ("audit_log_id");`)

  // Seed the three roles (spec 12-access, Decisions) and give every existing user Administrator,
  // so nobody is locked out. An administrator then changes people's roles in the admin.
  await db.execute(sql`
  INSERT INTO "roles" ("name", "description", "full_access") VALUES
    ('Administrator', 'Everything, including users and site settings', true),
    ('Content editor', 'Edit and preview drafts in every area; cannot publish', false),
    ('Content publisher', 'Edit and publish in every area', false);

  INSERT INTO "roles_texts" ("order", "parent_id", "path", "text")
  SELECT v."ord", r."id", 'permissions', v."key"
  FROM "roles" r
  JOIN (VALUES
    ('Content editor', 1, 'homepage.edit'),
    ('Content editor', 2, 'pages.edit'),
    ('Content editor', 3, 'brochures.edit'),
    ('Content editor', 4, 'events.edit'),
    ('Content publisher', 1, 'homepage.publish'),
    ('Content publisher', 2, 'pages.publish'),
    ('Content publisher', 3, 'brochures.publish'),
    ('Content publisher', 4, 'events.publish')
  ) AS v("name", "ord", "key") ON v."name" = r."name";

  UPDATE "users"
  SET "role_id" = (SELECT "id" FROM "roles" WHERE "name" = 'Administrator'),
      "account_status" = 'active'
  WHERE "role_id" IS NULL;

  ALTER TABLE "users" ALTER COLUMN "role_id" SET NOT NULL;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Reverses only this migration: the users columns and the roles, role texts and audit log tables.
  await db.execute(sql`
  ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "users_role_id_roles_id_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_roles_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_audit_log_fk";
  DROP INDEX IF EXISTS "users_role_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_roles_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_audit_log_id_idx";
  ALTER TABLE "users" DROP COLUMN IF EXISTS "role_id";
  ALTER TABLE "users" DROP COLUMN IF EXISTS "account_status";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "roles_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "audit_log_id";
  DROP TABLE IF EXISTS "users_texts" CASCADE;
  DROP TABLE IF EXISTS "roles_texts" CASCADE;
  DROP TABLE IF EXISTS "audit_log" CASCADE;
  DROP TABLE IF EXISTS "roles" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_users_account_status";
  DROP TYPE IF EXISTS "public"."enum_audit_log_action";`)
}
