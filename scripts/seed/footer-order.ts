import type { Payload, PayloadRequest } from 'payload'

// Seed data moved out of migration 20261210_083902_footer_order (Local API must run after all schema migrations).
export async function footerOrder(payload: Payload, req: PayloadRequest): Promise<void> {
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
