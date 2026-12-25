import type { Payload, PayloadRequest } from 'payload'

// Seed data moved out of migration 20261211_121612_statistics (Local API must run after all schema migrations).
export async function statistics(payload: Payload, req: PayloadRequest): Promise<void> {
  // Seed (spec 13-statistics): six statistics, ten placement slots, and the logo strip.
  // Pay figures are published; Manage, Planner and CRM placeholders are illustrative drafts (Q-8), never shown.
  const context = { disableRevalidate: true }
  const existing = await payload.find({ collection: 'placement-slots', limit: 1, depth: 0, req })
  if (existing.totalDocs > 0) return

  const products = await payload.find({
    collection: 'products',
    depth: 0,
    limit: 20,
    pagination: false,
    req,
  })
  const productId = (key: string): string => {
    const doc = products.docs.find((d) => d.key === key)
    if (!doc) throw new Error(`Product "${key}" not found`)
    return doc.id
  }

  const NOTE =
    'Figures cover seven universities as at November 2026 and exclude the September 2026 recruitment intake.'
  const stats = [
    {
      ref: 'pay-claims',
      product: 'pay',
      value: 53458,
      format: 'number',
      label: 'Commission claims recorded',
      note: NOTE,
      illustrative: false,
    },
    {
      ref: 'pay-events',
      product: 'pay',
      value: 52,
      format: 'number',
      label: 'Intake events',
      note: NOTE,
      illustrative: false,
    },
    {
      ref: 'pay-value',
      product: 'pay',
      value: 102800000,
      format: 'gbp-millions',
      label: 'Commission value recorded',
      note: NOTE,
      illustrative: false,
    },
    {
      ref: 'manage-records',
      product: 'manage',
      value: 480,
      format: 'number',
      label: 'Agency records managed',
      note: '',
      illustrative: true,
    },
    {
      ref: 'planner-trips',
      product: 'planner',
      value: 125,
      format: 'number',
      label: 'Recruitment trips and events planned',
      note: '',
      illustrative: true,
    },
    {
      ref: 'crm-agencies',
      product: 'crm',
      value: 85,
      format: 'number',
      label: 'Agencies using SAMS CRM',
      note: '',
      illustrative: true,
    },
  ] as const
  const statId: Record<string, string> = {}
  for (const s of stats) {
    const doc = await payload.create({
      collection: 'statistics',
      data: {
        product: productId(s.product),
        value: s.value,
        format: s.format,
        label: s.label,
        note: s.note || null,
        illustrative: s.illustrative,
        archived: false,
        _status: s.illustrative ? 'draft' : 'published',
      },
      draft: s.illustrative,
      context,
      req,
    })
    statId[s.ref] = doc.id
  }

  // key · label · group · product · limit · contents (statPlacements, illustrative ones dropped)
  const slots = [
    ['homePay', 'Homepage, SAMS Pay', 'homepage', 'pay', 2, ['pay-claims']],
    ['homeManage', 'Homepage, SAMS Manage', 'homepage', 'manage', 2, []],
    ['homePlanner', 'Homepage, SAMS Planner', 'homepage', 'planner', 2, []],
    ['homeCrm', 'Homepage, CRM card', 'homepage', 'crm', 3, []],
    ['productPay', 'Product page, SAMS Pay', 'product', 'pay', 4, ['pay-claims']],
    ['productManage', 'Product page, SAMS Manage', 'product', 'manage', 4, []],
    ['productPlanner', 'Product page, SAMS Planner', 'product', 'planner', 4, []],
    ['productCrm', 'Product page, SAMS CRM', 'product', 'crm', 4, []],
    [
      'institutions',
      'For institutions',
      'institutions',
      null,
      3,
      ['pay-claims', 'pay-events', 'pay-value'],
    ],
    ['about', 'About us', 'about', null, 4, ['pay-claims']],
  ] as const
  for (const [key, label, group, product, maxItems, refs] of slots) {
    await payload.create({
      collection: 'placement-slots',
      data: {
        key,
        label,
        group,
        product: product ? productId(product) : null,
        maxItems,
        statistics: refs.map((r) => statId[r]),
        _status: 'published',
      },
      context,
      req,
    })
  }

  // Shared logo strip: the eight universities in the prototype's `logos` order.
  const strip = [
    'Keele University',
    'University of Essex',
    'University of Lancashire',
    'University of Leeds',
    'University of Sheffield',
    'University of Southampton',
    'University of Westminster',
    'UWE Bristol',
  ]
  for (const [i, name] of strip.entries()) {
    const found = await payload.find({
      collection: 'organisations',
      where: { name: { equals: name } },
      depth: 0,
      limit: 1,
      req,
    })
    const org = found.docs[0]
    if (!org) continue
    await payload.update({
      collection: 'organisations',
      id: org.id,
      data: { inLogoStrip: true, stripOrder: (i + 1) * 10 },
      context,
      req,
    })
  }
}
