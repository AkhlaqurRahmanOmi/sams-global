import { revalidateTag } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'

export const SITE_SHELL_CACHE_TAG = 'site-shell'

function revalidateIfEnabled(disableRevalidate: unknown): void {
  if (!disableRevalidate) {
    revalidateTag(SITE_SHELL_CACHE_TAG, { expire: 0 })
  }
}

export const revalidateSiteShellAfterChange: CollectionAfterChangeHook = ({
  doc,
  req: { context },
}) => {
  revalidateIfEnabled(context?.disableRevalidate)
  return doc
}

export const revalidateSiteShellAfterDelete: CollectionAfterDeleteHook = ({
  doc,
  req: { context },
}) => {
  revalidateIfEnabled(context?.disableRevalidate)
  return doc
}

export const revalidateSiteShellGlobalAfterChange: GlobalAfterChangeHook = ({
  doc,
  req: { context },
}) => {
  revalidateIfEnabled(context?.disableRevalidate)
  return doc
}
