import { createContext, useMemo } from 'react'

import useApi from '../hooks/useApi'

const TagContext = createContext({ tags: null, heatOf: () => 0 })
const { Provider } = TagContext

// Every tag chip shows how busy its tag is, as 1-4 bars relative to the
// most-used tag, so the counts are loaded once for the whole app.
const TagProvider = ({ children }) => {
  const { data, reload } = useApi('/tags')

  const value = useMemo(() => {
    const tags = data ? [...data].sort((a, b) => b.count - a.count) : null
    const max = tags?.[0]?.count ?? 0
    const counts = new Map(tags?.map((t) => [t._id, t.count]))
    return {
      tags,
      reloadTags: reload,
      countOf: (name) => counts.get(name) ?? 0,
      heatOf: (name) => {
        const count = counts.get(name)
        if (!count || !max) return 0
        return Math.max(1, Math.ceil((count / max) * 4))
      }
    }
  }, [data, reload])

  return <Provider value={value}>{children}</Provider>
}

export { TagContext, TagProvider }
