import { useCallback, useEffect, useState } from 'react'

import { publicFetch } from '../util/fetcher'

// Loads `path` with the public client. Pass null to wait (e.g. for router.isReady).
export default function useApi(path) {
  const [nonce, setNonce] = useState(0)
  const [result, setResult] = useState({ key: null, data: null, error: null })
  const key = path ? `${path}#${nonce}` : null

  useEffect(() => {
    if (!path) return
    let active = true
    publicFetch.get(path).then(
      ({ data }) => active && setResult({ key, data, error: null }),
      (error) => active && setResult({ key, data: null, error })
    )
    return () => {
      active = false
    }
  }, [path, key])

  const current = result.key === key
  const reload = useCallback(() => setNonce((n) => n + 1), [])
  const setData = useCallback((data) => setResult((r) => ({ ...r, data })), [])

  return {
    data: current ? result.data : null,
    error: current ? result.error : null,
    loading: !current,
    reload,
    setData
  }
}
