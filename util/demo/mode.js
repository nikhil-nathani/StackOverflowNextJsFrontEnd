// Demo mode is on when it is forced at build time, when no API is configured
// for a production build, or once a request finds the API unreachable.
const forced = process.env.NEXT_PUBLIC_DEMO === '1'
const apiConfigured =
  process.env.NODE_ENV === 'development' || Boolean(process.env.SITE_NAME)

let reason = forced ? 'forced' : apiConfigured ? null : 'unconfigured'
const listeners = new Set()

export const isDemo = () => reason !== null
export const getDemoReason = () => reason

export function enableDemo(why) {
  if (reason) return
  reason = why
  listeners.forEach((listener) => listener())
}

export function subscribeDemo(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
