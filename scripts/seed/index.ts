/**
 * Content seed. Run after the schema migrations:
 *
 *   pnpm payload migrate && pnpm seed
 *
 * Why this is not in the migrations: the Local API always uses the current payload.config, so a
 * seed inside an older migration queries columns that later migrations have not created yet.
 *
 * - Steps run in order, each in its own transaction.
 * - A finished step is recorded in the Payload KV store (`seed:<step>`) and never runs again.
 * - Create steps skip records that already exist, so a DB seeded by the old migrations is safe.
 * - `pnpm seed --force <step>` re-runs one step (it overwrites that step's content).
 */
import { commitTransaction, createLocalReq, getPayload, initTransaction, killTransaction } from 'payload'
import type { Payload, PayloadRequest } from 'payload'

import config from '../../src/payload.config.js'
import { aboutPartners } from './about-partners.js'
import { audienceContent } from './audience-content.js'
import { brochures } from './brochures.js'
import { cmsCore } from './cms-core.js'
import { contact } from './contact.js'
import { crmPricing } from './crm-pricing.js'
import { events } from './events.js'
import { footerOrder } from './footer-order.js'
import { homeContent } from './home-content.js'
import { productPages } from './product-pages.js'
import { sitePages } from './site-pages.js'
import { siteShell } from './site-shell.js'
import { statistics } from './statistics.js'

type Step = [name: string, run: (payload: Payload, req: PayloadRequest) => Promise<void>]

const steps: Step[] = [
  ['site-shell', siteShell],
  ['footer-order', footerOrder],
  ['site-pages', sitePages],
  ['product-pages', productPages],
  ['home-content', homeContent],
  ['audience-content', audienceContent],
  ['contact', contact],
  ['about-partners', aboutPartners],
  ['events', events],
  ['brochures', brochures],
  ['statistics', statistics],
  ['cms-core', cmsCore],
  ['crm-pricing', crmPricing],
]

async function main(): Promise<void> {
  const args = process.argv.slice(2)
  const forceIndex = args.indexOf('--force')
  const force = forceIndex >= 0 ? args[forceIndex + 1] : undefined
  if (force && !steps.some(([name]) => name === force)) {
    throw new Error(`Unknown step "${force}". Steps: ${steps.map(([name]) => name).join(', ')}`)
  }

  const payload = await getPayload({ config })

  for (const [name, run] of steps) {
    const key = `seed:${name}`
    if (name !== force && (await payload.kv.has(key))) {
      payload.logger.info(`seed: ${name} already done, skipped.`)
      continue
    }

    const req = await createLocalReq({ context: { disableRevalidate: true } }, payload)
    await initTransaction(req)
    try {
      await run(payload, req)
      await commitTransaction(req)
    } catch (error) {
      await killTransaction(req)
      throw new Error(`seed: ${name} failed: ${error instanceof Error ? error.message : String(error)}`)
    }
    await payload.kv.set(key, { at: new Date().toISOString() })
    payload.logger.info(`seed: ${name} done.`)
  }
}

// Top-level await: `payload run` exits as soon as this module's import settles.
try {
  await main()
  process.exit(0)
} catch (error: unknown) {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
}
