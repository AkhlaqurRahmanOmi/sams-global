import configPromise from '@payload-config'
import { getPayload, type Payload } from 'payload'

export async function getPayloadClient(): Promise<Payload> {
  const payload = await getPayload({ config: configPromise })
  // Payload's HMR reload does not re-bind `email` or `sendEmail` when config.email changes.
  if (payload.email?.name !== 'sams-email-adapter' && typeof payload.config?.email === 'function') {
    payload.email = payload.config.email({ payload })
    payload.sendEmail = (message) => payload.email.sendEmail(message)
  }
  return payload
}
