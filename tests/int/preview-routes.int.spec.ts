import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { assertPreviewPermission, PREVIEW_RESPONSE_HEADERS } from '@/lib/previews/auth'

const PREVIEW_ROUTES = [
  'src/app/(preview)/%5Fpreview/homepage-feature/page.tsx',
  'src/app/(preview)/%5Fpreview/product-preview/[product]/page.tsx',
  'src/app/(preview)/%5Fpreview/preview-card/[id]/page.tsx',
  'src/app/(preview)/%5Fpreview/statistic/[id]/page.tsx',
  'src/app/(preview)/%5Fpreview/statistic-slot/[key]/page.tsx',
]

describe('C1: preview routes session guard, noindex, and no-store headers', () => {
  it('refuses signed-out requests (401) and unpermitted users (403)', () => {
    expect(() => assertPreviewPermission(null, 'homepage.edit')).toThrowError(/Sign in/)

    try {
      assertPreviewPermission(null, 'homepage.edit')
    } catch (err) {
      expect((err as { status?: number }).status).toBe(401)
    }

    try {
      assertPreviewPermission(
        {
          id: 'u-brochure',
          accountStatus: 'active',
          role: { fullAccess: false, permissions: ['brochures.edit'] },
          extraPermissions: [],
        },
        'homepage.edit',
      )
      expect.fail('Expected 403 for user without homepage.edit')
    } catch (err) {
      expect((err as { status?: number }).status).toBe(403)
    }

    const ok = assertPreviewPermission(
      {
        id: 'u-home',
        accountStatus: 'active',
        role: { fullAccess: false, permissions: ['homepage.edit'] },
        extraPermissions: [],
      },
      'homepage.edit',
    )
    expect(ok.id).toBe('u-home')
  })

  it('declares X-Robots-Tag: noindex, nofollow and Cache-Control: private, no-store on /_preview/:path*', () => {
    expect(PREVIEW_RESPONSE_HEADERS).toEqual({
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'private, no-store',
    })

    const nextCfg = readFileSync(path.resolve('next.config.ts'), 'utf8')
    expect(nextCfg).toContain("'/_preview/:path*'")
    expect(nextCfg).toContain('noindex, nofollow')
    expect(nextCfg).toContain('private, no-store')
  })

  it('enforces session auth and robots noindex metadata on every /_preview page', () => {
    for (const rel of PREVIEW_ROUTES) {
      const src = readFileSync(path.resolve(rel), 'utf8')
      expect(src).toMatch(/requirePreviewOrNotFound|requirePermissionFromHeaders/)
      expect(src).toContain('index: false')
      expect(src).toContain("dynamic = 'force-dynamic'")
    }
  })
})
