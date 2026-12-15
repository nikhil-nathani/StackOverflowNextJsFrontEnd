import { useCallback, useSyncExternalStore } from 'react'

const EVENT = 'themechange'

const subscribe = (callback) => {
  window.addEventListener(EVENT, callback)
  return () => window.removeEventListener(EVENT, callback)
}

const read = () => document.documentElement.dataset.theme ?? 'dark'

export default function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => null)

  const setTheme = useCallback((next) => {
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('theme', next)
    } catch {
      // The choice just won't persist.
    }
    window.dispatchEvent(new Event(EVENT))
  }, [])

  return [theme, setTheme]
}
