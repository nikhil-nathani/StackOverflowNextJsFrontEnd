import axios from 'axios'

import demoAwareAdapter from './demo/adapter'

const baseURL =
  process.env.NODE_ENV === 'development'
    ? 'http://localhost:8080/api'
    : `https://${process.env.SITE_NAME}/api`

const createClient = () =>
  axios.create({ baseURL, timeout: 8000, adapter: demoAwareAdapter })

const publicFetch = createClient()

export { publicFetch, baseURL, createClient }
