import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_pages_institutions_uses_items_illustration" AS ENUM('manage-records', 'planner-trip', 'pay-match', 'crm-capture', 'crm-followups', 'crm-applications');
  CREATE TYPE "public"."enum_site_pages_agencies_tiles_items_illustration" AS ENUM('manage-records', 'planner-trip', 'pay-match', 'crm-capture', 'crm-followups', 'crm-applications');
  CREATE TYPE "public"."enum__site_pages_v_version_institutions_uses_items_illustration" AS ENUM('manage-records', 'planner-trip', 'pay-match', 'crm-capture', 'crm-followups', 'crm-applications');
  CREATE TYPE "public"."enum__site_pages_v_version_agencies_tiles_items_illustration" AS ENUM('manage-records', 'planner-trip', 'pay-match', 'crm-capture', 'crm-followups', 'crm-applications');
  CREATE TABLE "site_pages_institutions_products_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" uuid,
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar
  );
  
  CREATE TABLE "site_pages_institutions_uses_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" uuid,
  	"illustration" "enum_site_pages_institutions_uses_items_illustration",
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar
  );
  
  CREATE TABLE "site_pages_agencies_workflow_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_agencies_tiles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"illustration" "enum_site_pages_agencies_tiles_items_illustration",
  	"heading" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_institutions_products_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"product_id" uuid,
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_institutions_uses_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"product_id" uuid,
  	"illustration" "enum__site_pages_v_version_institutions_uses_items_illustration",
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_agencies_workflow_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_agencies_tiles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"illustration" "enum__site_pages_v_version_agencies_tiles_items_illustration",
  	"heading" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "site_pages" ADD COLUMN "institutions_products_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_products_independence" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_uses_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_uses_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_programme_eyebrow" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_programme_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_programme_text" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_programme_link_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_programme_href" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_demo_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_demo_text" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_demo_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "institutions_demo_href" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_workflow_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_workflow_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_workflow_badge" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_workflow_primary_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_workflow_primary_href" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_workflow_secondary_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_workflow_secondary_href" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_tiles_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_tiles_link_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_tiles_href" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_programme_eyebrow" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_programme_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_programme_text" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_programme_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "agencies_programme_href" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_products_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_products_independence" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_uses_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_uses_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_programme_eyebrow" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_programme_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_programme_text" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_programme_link_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_programme_href" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_demo_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_demo_text" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_demo_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_institutions_demo_href" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_workflow_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_workflow_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_workflow_badge" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_workflow_primary_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_workflow_primary_href" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_workflow_secondary_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_workflow_secondary_href" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_tiles_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_tiles_link_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_tiles_href" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_programme_eyebrow" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_programme_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_programme_text" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_programme_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_agencies_programme_href" varchar;
  ALTER TABLE "site_pages_institutions_products_items" ADD CONSTRAINT "site_pages_institutions_products_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_institutions_products_items" ADD CONSTRAINT "site_pages_institutions_products_items_product_id_p_be2e6746_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages_institutions_uses_items" ADD CONSTRAINT "site_pages_institutions_uses_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages_institutions_uses_items" ADD CONSTRAINT "site_pages_institutions_uses_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_agencies_workflow_stages" ADD CONSTRAINT "site_pages_agencies_workflow_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_agencies_tiles_items" ADD CONSTRAINT "site_pages_agencies_tiles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_institutions_products_items" ADD CONSTRAINT "_site_pages_v_version_institutions_products_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_institutions_products_items" ADD CONSTRAINT "_site_pages_v_version_institutions_products_items_p_4827eba7_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_institutions_uses_items" ADD CONSTRAINT "_site_pages_v_version_institutions_uses_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_institutions_uses_items" ADD CONSTRAINT "_site_pages_v_version_institutions_uses_items_produ_1c35496f_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_agencies_workflow_stages" ADD CONSTRAINT "_site_pages_v_version_agencies_workflow_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_agencies_tiles_items" ADD CONSTRAINT "_site_pages_v_version_agencies_tiles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_pages_institutions_products_items_order_idx" ON "site_pages_institutions_products_items" USING btree ("_order");
  CREATE INDEX "site_pages_institutions_products_items_parent_id_idx" ON "site_pages_institutions_products_items" USING btree ("_parent_id");
  CREATE INDEX "site_pages_institutions_products_items_product_idx" ON "site_pages_institutions_products_items" USING btree ("product_id");
  CREATE INDEX "site_pages_institutions_uses_items_order_idx" ON "site_pages_institutions_uses_items" USING btree ("_order");
  CREATE INDEX "site_pages_institutions_uses_items_parent_id_idx" ON "site_pages_institutions_uses_items" USING btree ("_parent_id");
  CREATE INDEX "site_pages_institutions_uses_items_product_idx" ON "site_pages_institutions_uses_items" USING btree ("product_id");
  CREATE INDEX "site_pages_agencies_workflow_stages_order_idx" ON "site_pages_agencies_workflow_stages" USING btree ("_order");
  CREATE INDEX "site_pages_agencies_workflow_stages_parent_id_idx" ON "site_pages_agencies_workflow_stages" USING btree ("_parent_id");
  CREATE INDEX "site_pages_agencies_tiles_items_order_idx" ON "site_pages_agencies_tiles_items" USING btree ("_order");
  CREATE INDEX "site_pages_agencies_tiles_items_parent_id_idx" ON "site_pages_agencies_tiles_items" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_institutions_products_items_order_idx" ON "_site_pages_v_version_institutions_products_items" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_institutions_products_items_parent_id_idx" ON "_site_pages_v_version_institutions_products_items" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_institutions_products_items_produc_idx" ON "_site_pages_v_version_institutions_products_items" USING btree ("product_id");
  CREATE INDEX "_site_pages_v_version_institutions_uses_items_order_idx" ON "_site_pages_v_version_institutions_uses_items" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_institutions_uses_items_parent_id_idx" ON "_site_pages_v_version_institutions_uses_items" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_institutions_uses_items_product_idx" ON "_site_pages_v_version_institutions_uses_items" USING btree ("product_id");
  CREATE INDEX "_site_pages_v_version_agencies_workflow_stages_order_idx" ON "_site_pages_v_version_agencies_workflow_stages" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_agencies_workflow_stages_parent_id_idx" ON "_site_pages_v_version_agencies_workflow_stages" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_agencies_tiles_items_order_idx" ON "_site_pages_v_version_agencies_tiles_items" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_agencies_tiles_items_parent_id_idx" ON "_site_pages_v_version_agencies_tiles_items" USING btree ("_parent_id");`)

  const prevDisableRevalidate = req.context?.disableRevalidate
  if (req.context) {
    req.context.disableRevalidate = true
  }

  try {
    const productsRes = await payload.find({
      collection: 'products',
      depth: 0,
      limit: 50,
      where: {
        key: {
          in: ['manage', 'planner', 'pay'],
        },
      },
      req,
    })

    const productIdByKey = new Map<string, string>()
    for (const product of productsRes.docs) {
      if (product.key) {
        productIdByKey.set(product.key, product.id)
      }
    }

    const manageId = productIdByKey.get('manage')
    const plannerId = productIdByKey.get('planner')
    const payId = productIdByKey.get('pay')

    const institutionsRes = await payload.find({
      collection: 'site-pages',
      depth: 0,
      limit: 1,
      where: {
        key: {
          equals: 'institutions',
        },
      },
      req,
    })

    const institutionsDoc = institutionsRes.docs[0]
    if (institutionsDoc) {
      const productItems = [
        manageId
          ? {
              product: manageId,
              heading: 'Manage your agency network',
              text: 'Bring agent records, contracts, documents and reviews into one place, so your team can see what’s current and what needs attention.',
              linkLabel: 'Explore SAMS Manage',
            }
          : null,
        plannerId
          ? {
              product: plannerId,
              heading: 'Plan trips and events',
              text: 'Plan recruitment activity, track costs against budgets and route plans for approval.',
              linkLabel: 'Explore SAMS Planner',
            }
          : null,
        payId
          ? {
              product: payId,
              heading: 'Verify agent commission',
              text: 'Match commission claims against enrolment data, flag exceptions for review and keep a record of the decisions made.',
              linkLabel: 'Explore SAMS Pay',
            }
          : null,
      ].filter((item): item is NonNullable<typeof item> => item !== null)

      const usesItems = [
        manageId
          ? {
              product: manageId,
              illustration: 'manage-records' as const,
              heading: 'Review agency records and contract dates',
              text: 'See every agency’s contract, documents and review date in one record, and pick up the reviews that are coming due.',
              linkLabel: 'Explore SAMS Manage',
            }
          : null,
        plannerId
          ? {
              product: plannerId,
              illustration: 'planner-trip' as const,
              heading: 'Budget a recruitment trip and submit it for approval',
              text: 'Cost flights, fairs and agency meetings against the trip budget, then send the plan for approval before anything is booked.',
              linkLabel: 'Explore SAMS Planner',
            }
          : null,
        payId
          ? {
              product: payId,
              illustration: 'pay-match' as const,
              heading: 'Match claims to enrolments and review exceptions',
              text: 'Check agents’ commission claims against enrolment records, review anything that doesn’t match, then approve payment.',
              linkLabel: 'Explore SAMS Pay',
            }
          : null,
      ].filter((item): item is NonNullable<typeof item> => item !== null)

      await payload.update({
        collection: 'site-pages',
        id: institutionsDoc.id,
        data: {
          institutions: {
            products: {
              heading: 'Products for institutions',
              independence: 'Each platform can be adopted on its own, with no integration required.',
              items: productItems,
            },
            uses: {
              heading: 'How universities use SAMS',
              intro: 'Three everyday examples from international recruitment teams.',
              items: usesItems,
            },
            programme: {
              eyebrow: 'A SAMS Global initiative',
              heading: 'Agent Maturity Programme',
              text: 'Understand how the agencies you work with operate. Invite them to take a free assessment, track participation and see the results they choose to share with you.',
              linkLabel: 'Explore the Agent Maturity Programme',
              href: '/agent-maturity-programme/',
            },
            demo: {
              heading: 'Book a demo',
              text: 'See the platforms that matter to your team, shown against your own recruitment processes.',
              label: 'Book a demo',
              href: '/contact/?type=demo',
            },
          },
          _status: 'published',
        },
        context: { disableRevalidate: true },
        req,
      })
    }

    const agenciesRes = await payload.find({
      collection: 'site-pages',
      depth: 0,
      limit: 1,
      where: {
        key: {
          equals: 'agencies',
        },
      },
      req,
    })

    const agenciesDoc = agenciesRes.docs[0]
    if (agenciesDoc) {
      await payload.update({
        collection: 'site-pages',
        id: agenciesDoc.id,
        data: {
          agencies: {
            workflow: {
              heading: 'From first enquiry to enrolment',
              intro: 'Every student has one record, so you can see what has happened and what comes next.',
              badge: 'Example student',
              stages: [
                {
                  name: 'Enquiry',
                  text: 'Amara asks about MSc Data Science programmes in the UK.',
                },
                {
                  name: 'Follow-up',
                  text: 'Call booked for Thursday to shortlist three universities.',
                },
                {
                  name: 'Application',
                  text: 'Documents uploaded and two applications submitted.',
                },
                {
                  name: 'Offer',
                  text: 'Conditional offer received from her first choice.',
                },
                {
                  name: 'Enrolment',
                  text: 'Conditions met. Enrolled for September 2027.',
                },
              ],
              primaryLabel: 'Explore SAMS CRM',
              primaryHref: '/products/sams-crm/',
              secondaryLabel: 'Book a CRM demo',
              secondaryHref: '/contact/?type=demo&product=sams-crm',
            },
            tiles: {
              heading: 'What SAMS CRM does for your team',
              items: [
                {
                  illustration: 'crm-capture' as const,
                  heading: 'Capture enquiries',
                  text: 'Bring enquiries from your website, email and events into one place, so every student starts with a record.',
                },
                {
                  illustration: 'crm-followups' as const,
                  heading: 'Keep follow-ups on track',
                  text: 'See which students need a call, a message or a document next, and who on your team is handling it.',
                },
                {
                  illustration: 'crm-applications' as const,
                  heading: 'See where applications stand',
                  text: 'Track each application from submission to offer and enrolment, with every update on the student’s record.',
                },
              ],
              linkLabel: 'Explore SAMS CRM',
              href: '/products/sams-crm/',
            },
            programme: {
              eyebrow: 'Agent Maturity Programme',
              heading: 'See where your agency is doing well and where it can improve',
              text: 'Take a free assessment of how your agency operates. You’ll get feedback on your stronger areas and practical priorities for development.',
              label: 'Explore the programme',
              href: '/agent-maturity-programme/',
            },
          },
          _status: 'published',
        },
        context: { disableRevalidate: true },
        req,
      })
    }
  } finally {
    if (req.context) {
      req.context.disableRevalidate = prevDisableRevalidate
    }
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "site_pages_institutions_products_items" CASCADE;
  DROP TABLE "site_pages_institutions_uses_items" CASCADE;
  DROP TABLE "site_pages_agencies_workflow_stages" CASCADE;
  DROP TABLE "site_pages_agencies_tiles_items" CASCADE;
  DROP TABLE "_site_pages_v_version_institutions_products_items" CASCADE;
  DROP TABLE "_site_pages_v_version_institutions_uses_items" CASCADE;
  DROP TABLE "_site_pages_v_version_agencies_workflow_stages" CASCADE;
  DROP TABLE "_site_pages_v_version_agencies_tiles_items" CASCADE;
  ALTER TABLE "site_pages" DROP COLUMN "institutions_products_heading";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_products_independence";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_uses_heading";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_uses_intro";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_programme_eyebrow";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_programme_heading";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_programme_text";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_programme_link_label";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_programme_href";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_demo_heading";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_demo_text";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_demo_label";
  ALTER TABLE "site_pages" DROP COLUMN "institutions_demo_href";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_workflow_heading";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_workflow_intro";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_workflow_badge";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_workflow_primary_label";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_workflow_primary_href";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_workflow_secondary_label";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_workflow_secondary_href";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_tiles_heading";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_tiles_link_label";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_tiles_href";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_programme_eyebrow";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_programme_heading";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_programme_text";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_programme_label";
  ALTER TABLE "site_pages" DROP COLUMN "agencies_programme_href";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_products_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_products_independence";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_uses_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_uses_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_programme_eyebrow";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_programme_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_programme_text";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_programme_link_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_programme_href";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_demo_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_demo_text";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_demo_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_institutions_demo_href";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_workflow_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_workflow_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_workflow_badge";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_workflow_primary_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_workflow_primary_href";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_workflow_secondary_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_workflow_secondary_href";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_tiles_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_tiles_link_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_tiles_href";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_programme_eyebrow";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_programme_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_programme_text";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_programme_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_agencies_programme_href";
  DROP TYPE "public"."enum_site_pages_institutions_uses_items_illustration";
  DROP TYPE "public"."enum_site_pages_agencies_tiles_items_illustration";
  DROP TYPE "public"."enum__site_pages_v_version_institutions_uses_items_illustration";
  DROP TYPE "public"."enum__site_pages_v_version_agencies_tiles_items_illustration";`)
}
