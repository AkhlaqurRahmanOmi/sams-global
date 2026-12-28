/**
 * Plainer English for Payload's own confirmation modals (spec 16, step 17): delete and unpublish use
 * Payload's ConfirmationModal (no button slot exists for delete in 3.95). Keys must exist in
 * @payloadcms/translations en (tested). `<1>…</1>` marks where Payload puts the record title.
 * No collection uses trash, so a delete is permanent.
 */
export const ADMIN_TRANSLATIONS = {
  en: {
    general: {
      confirmDeletion: 'Delete this?',
      aboutToDelete: 'Delete the {{label}} “<1>{{title}}</1>”? This can’t be undone.',
      aboutToDeleteCount_one: 'Delete {{count}} {{label}}? This can’t be undone.',
      aboutToDeleteCount_many: 'Delete {{count}} {{label}}? This can’t be undone.',
      aboutToDeleteCount_other: 'Delete {{count}} {{label}}? This can’t be undone.',
    },
    version: {
      confirmUnpublish: 'Unpublish this?',
      aboutToUnpublish: 'Visitors will no longer see it. You can publish it again at any time.',
      confirmPublish: 'Publish this?',
      aboutToPublishSelection: 'Publish all selected {{label}}? Visitors will see them straight away.',
      aboutToUnpublishSelection: 'Unpublish all selected {{label}}? Visitors will no longer see them.',
    },
  },
} as const
