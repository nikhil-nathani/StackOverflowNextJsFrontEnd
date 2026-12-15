import { useSyncExternalStore } from 'react'

function subscribe(callback) {
  window.addEventListener('resize', callback)
  return () => window.removeEventListener('resize', callback)
}

// The server snapshot is undefined so the first client render matches the
// server HTML; React then re-renders with the real size after hydration.
function useWindowSize() {
  const width = useSyncExternalStore(
    subscribe,
    () => window.innerWidth,
    () => undefined
  )
  const height = useSyncExternalStore(
    subscribe,
    () => window.innerHeight,
    () => undefined
  )
  return { width, height }
}

export default useWindowSize
