import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" ADD COLUMN "footer_order" numeric;
  ALTER TABLE "_products_v" ADD COLUMN "version_footer_order" numeric;`)

  // Footer order from the artboard: Pay, Manage, Planner (institutions); CRM (agencies).
  const footerOrder: Record<string, number> = { pay: 1, manage: 2, planner: 3, crm: 1 }
  const prevDisableRevalidate = req.context?.disableRevalidate
  req.context = { ...req.context, disableRevalidate: true }

  for (const [key, order] of Object.entries(footerOrder)) {
    await payload.update({
      collection: 'products',
      where: { key: { equals: key } },
      data: { footerOrder: order, _status: 'published' },
      context: { disableRevalidate: true },
      req,
    })
  }

  req.context = { ...req.context, disableRevalidate: prevDisableRevalidate }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" DROP COLUMN "footer_order";
  ALTER TABLE "_products_v" DROP COLUMN "version_footer_order";`)
}
