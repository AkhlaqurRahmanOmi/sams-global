import './Logo.css'

/** Login screen logo (server). Teal wordmark; dark theme turns it white via --admin-graphic-filter. */
export function Logo() {
  // eslint-disable-next-line @next/next/no-img-element -- Payload renders this outside next/image config; static brand asset.
  return <img className="c-admin-logo" src="/brand/logo-teal.png" alt="SAMS Global" width={856} height={122} />
}
