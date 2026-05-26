import type { ApiError } from '~/types'

export class ApiRequestError extends Error {
  status: number
  errors?: Record<string, string[]>

  constructor(status: number, message: string, errors?: Record<string, string[]>) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

export function useApi() {
  const config = useRuntimeConfig()
  const token = useCookie<string | null>('auth_token', {
    sameSite: 'lax',
    path: '/',
    secure: false,
  })

  function resolveApiUrl(path: string): string {
    const base = config.public.apiBase
    const normalizedPath = path.startsWith('/') ? path : `/${path}`

    if (base.startsWith('http')) {
      return new URL(normalizedPath.replace(/^\//, ''), `${base}/`).toString()
    }

    const origin = import.meta.client ? window.location.origin : 'http://127.0.0.1:3000'
    return `${origin}${base}${normalizedPath}`
  }

  async function request<T>(
    path: string,
    options: {
      method?: string
      body?: BodyInit | Record<string, unknown> | null
      params?: Record<string, string | number | undefined>
      headers?: Record<string, string>
      auth?: boolean
    } = {},
  ): Promise<T> {
    const { method = 'GET', body, params, headers = {}, auth = true } = options
    const url = new URL(resolveApiUrl(path))

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          url.searchParams.set(key, String(value))
        }
      })
    }

    const requestHeaders: Record<string, string> = { Accept: 'application/json', ...headers }

    if (auth && token.value) {
      requestHeaders.Authorization = `Bearer ${token.value}`
    }

    let payload: BodyInit | undefined
    if (body instanceof FormData || body instanceof Blob || typeof body === 'string') {
      payload = body
    } else if (body !== null && body !== undefined) {
      requestHeaders['Content-Type'] = 'application/json'
      payload = JSON.stringify(body)
    }

    const response = await fetch(url.toString(), {
      method,
      headers: requestHeaders,
      body: payload,
      signal: AbortSignal.timeout(15_000),
    })

    if (response.status === 204) {
      return undefined as T
    }

    const contentType = response.headers.get('content-type') || ''
    const isJson = contentType.includes('application/json')
    const data = isJson ? await response.json() : await response.text()

    if (!response.ok) {
      const error = (isJson ? data : { message: String(data) }) as ApiError
      throw new ApiRequestError(
        response.status,
        error.message || 'Request failed',
        error.errors,
      )
    }

    return data as T
  }

  return { request, token, apiBase: config.public.apiBase, resolveApiUrl }
}
