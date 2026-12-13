/**
 * Idempotent admin-user seed. Safe to run on every deploy, in any environment.
 *
 *   SEED_ADMIN_EMAIL=you@example.com SEED_ADMIN_PASSWORD='…' pnpm seed:admin
 *
 * - Requires the migrations to have run (the Administrator role is seeded by the access migration).
 * - If a user with SEED_ADMIN_EMAIL already exists, nothing is changed (password is never reset).
 * - Otherwise creates the user with the Administrator role and an active account.
 */
import { getPayload } from 'payload'

import config from '../src/payload.config.js'

const ADMIN_ROLE = 'Administrator'

async function main(): Promise<void> {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.SEED_ADMIN_PASSWORD
  const name = process.env.SEED_ADMIN_NAME?.trim() || 'Administrator'

  if (!email || !password) {
    throw new Error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD.')
  }
  if (password.length < 12) {
    throw new Error('SEED_ADMIN_PASSWORD must be at least 12 characters.')
  }

  const payload = await getPayload({ config })

  const existing = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (existing.docs[0]) {
    payload.logger.info(`seed-admin: ${email} already exists, nothing to do.`)
    return
  }

  const roles = await payload.find({
    collection: 'roles',
    where: { name: { equals: ADMIN_ROLE } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const role = roles.docs[0]
  if (!role) {
    throw new Error(`Role "${ADMIN_ROLE}" not found: run the migrations first.`)
  }

  await payload.create({
    collection: 'users',
    data: { email, password, name, role: role.id, accountStatus: 'active' },
    overrideAccess: true,
  })
  payload.logger.info(`seed-admin: created ${email} with role ${ADMIN_ROLE}.`)
}

// Top-level await: `payload run` exits as soon as this module's import settles.
try {
  await main()
  process.exit(0)
} catch (error: unknown) {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
}
