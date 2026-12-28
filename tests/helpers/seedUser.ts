import { getPayload } from 'payload'
import config from '../../src/payload.config.js'

export const testUser = {
  email: 'dev@payloadcms.com',
  password: 'test',
}

/**
 * Seeds a test user for e2e admin tests.
 */
export async function seedTestUser(): Promise<void> {
  const payload = await getPayload({ config })

  // Delete existing test user if any
  await payload.delete({
    collection: 'users',
    where: {
      email: {
        equals: testUser.email,
      },
    },
  })

  // Create fresh test user with the seeded Administrator role (spec 12-access: role is required)
  const { docs } = await payload.find({
    collection: 'roles',
    where: { name: { equals: 'Administrator' } },
    limit: 1,
    depth: 0,
  })
  if (!docs[0]) throw new Error('Administrator role missing: apply the access migration first.')
  await payload.create({
    collection: 'users',
    data: { ...testUser, role: docs[0].id, accountStatus: 'active' },
  })
}

/**
 * Cleans up test user after tests
 */
export async function cleanupTestUser(): Promise<void> {
  const payload = await getPayload({ config })

  await payload.delete({
    collection: 'users',
    where: {
      email: {
        equals: testUser.email,
      },
    },
  })
}
