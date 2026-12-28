export const dynamic = 'force-dynamic'

const GONE_HTML = `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>410 — Page archived — SAMS Global</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #FAF9F6; color: #162C35; }
    main { max-width: 42rem; margin: 5rem auto; padding: 0 1.5rem; }
    h1 { margin: 0 0 0.75rem; font-size: 2rem; line-height: 1.2; }
    p { margin: 0 0 1.5rem; line-height: 1.6; color: #4A5F68; }
    a { display: inline-block; padding: 0.75rem 1.5rem; border-radius: 999px; background: #2C5568; color: #FFFFFF; text-decoration: none; font-weight: 600; }
  </style>
</head>
<body>
  <main>
    <h1>This page has been archived</h1>
    <p>The page you requested has been archived by SAMS Global and is no longer available (HTTP 410).</p>
    <a href="/">Go to SAMS Global homepage</a>
  </main>
</body>
</html>`

export function GET(): Response {
  return new Response(GONE_HTML, {
    status: 410,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=60',
    },
  })
}

export function HEAD(): Response {
  return new Response(null, { status: 410 })
}
