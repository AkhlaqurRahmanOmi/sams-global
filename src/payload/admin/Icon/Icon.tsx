import './Icon.css'

/** SAMS mark (server): home link in the header bar (white there) and small icon elsewhere. */
export function Icon() {
  // eslint-disable-next-line @next/next/no-img-element -- static brand asset in Payload's chrome.
  return <img className="c-admin-icon" src="/icon.png" alt="SAMS Global" width={512} height={512} />
}
