/** Confirm-before-publish copy and the Payload button it intercepts (spec 16). Pure, tested. */

/** Payload 3.95 renders the main publish action as `#action-save` (checked by test). */
export const PAYLOAD_PUBLISH_BUTTON_ID = 'action-save'

export function publishConfirmText(title: string | undefined): { title: string; text: string } {
  const name = title?.trim()
  return {
    title: name ? `Publish “${name}”?` : 'Publish this?',
    text: 'Visitors will see this version straight away.',
  }
}
