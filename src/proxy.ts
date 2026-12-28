import { type NextRequest, NextResponse } from 'next/server'

import { getArchivedPageSlugs } from '@/lib/pages/archived'

export const config = {
  matcher: [
    '/((?!api|_next/data|_next/static|_next/image|_preview|_gone|admin|favicon.ico|icon.png|apple-touch-icon.png|sitemap.xml|robots.txt).*)',
  ],
}

export async function proxyWithLookup(
  request: NextRequest,
  lookupArchived: () => Promise<string[]>,
): Promise<NextResponse> {
  const clean = request.nextUrl.pathname.replace(/^\/+|\/+$/g, '').toLowerCase()
  if (!clean || clean.includes('/')) {
    return NextResponse.next()
  }

  const archived = await lookupArchived()
  if (archived.includes(clean)) {
    return NextResponse.rewrite(new URL('/_gone', request.url))
  }

  return NextResponse.next()
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  return proxyWithLookup(request, getArchivedPageSlugs)
}
