import { createContext, useContext, useMemo } from 'react'

import { AuthContext } from './auth'
import { createClient } from '../util/fetcher'

const FetchContext = createContext()
const { Provider } = FetchContext

const FetchProvider = ({ children }) => {
  const { authState } = useContext(AuthContext)
  const token = authState.token

  const authAxios = useMemo(() => {
    const client = createClient()
    client.interceptors.request.use((config) => {
      config.headers.Authorization = `Bearer ${token}`
      return config
    })
    return client
  }, [token])

  return <Provider value={{ authAxios }}>{children}</Provider>
}

export { FetchContext, FetchProvider }
