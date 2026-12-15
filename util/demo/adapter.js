import axios, { AxiosError } from 'axios'

import { isDemo, enableDemo } from './mode'

const httpAdapter = axios.getAdapter(axios.defaults.adapter)

const LATENCY_MS = 180

function pathOf(config) {
  const url = config.url ?? ''
  const path = /^https?:/.test(url)
    ? new URL(url).pathname.replace(/^\/api/, '')
    : url
  return '/' + path.split('?')[0].replace(/^\/+/, '')
}

async function mockRequest(config) {
  const { handle } = await import('./db')
  const auth =
    config.headers?.get?.('Authorization') ?? config.headers?.Authorization
  const body =
    typeof config.data === 'string' ? JSON.parse(config.data) : config.data

  const { status, data } = handle({
    method: config.method.toUpperCase(),
    path: pathOf(config),
    body,
    token: auth?.replace(/^Bearer /, '')
  })

  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS))

  const response = {
    data,
    status,
    statusText: '',
    headers: {},
    config,
    request: null
  }
  if (status >= 400) {
    throw new AxiosError(
      data.message,
      AxiosError.ERR_BAD_REQUEST,
      config,
      null,
      response
    )
  }
  return response
}

// Tries the real API first; a request that gets no response at all switches
// the whole session to demo data so pages never mix real and fictional posts.
export default async function demoAwareAdapter(config) {
  if (!isDemo()) {
    try {
      return await httpAdapter(config)
    } catch (error) {
      if (error.response || axios.isCancel(error)) throw error
      enableDemo('unreachable')
    }
  }
  return mockRequest(config)
}
