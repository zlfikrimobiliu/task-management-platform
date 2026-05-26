import type { User } from '~/types'
import { ApiRequestError } from '~/composables/useApi'

interface LoginResponse {
  token: string
  user: User
}

interface MeResponse {
  data: User
}

export function useAuth() {
  const { request, token, resolveApiUrl } = useApi()
  const toast = useToast()
  const user = useState<User | null>('auth_user', () => null)

  function clearSession() {
    user.value = null
    token.value = null

    if (import.meta.client) {
      const expires = 'Thu, 01 Jan 1970 00:00:00 GMT'
      const host = window.location.hostname
      const clear = (domain?: string) => {
        const domainPart = domain ? `; Domain=${domain}` : ''
        document.cookie = `auth_token=; Path=/; Expires=${expires}; SameSite=Lax${domainPart}`
      }
      clear()
      if (host) {
        clear(host)
      }
    }
  }

  function hasValidToken(): boolean {
    const value = token.value
    return Boolean(value && value !== 'null' && value !== 'undefined')
  }

  async function login(email: string, password: string) {
    const response = await request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: { email, password },
      auth: false,
    })
    token.value = response.token
    user.value = response.user
    toast.show('Login successful', 'success')
    return response.user
  }

  async function logout() {
    const currentToken = hasValidToken() ? token.value : null

    clearSession()

    if (currentToken) {
      fetch(resolveApiUrl('/auth/logout'), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${currentToken}`,
          Accept: 'application/json',
        },
      }).catch(() => {})
    }

    toast.show('Logged out', 'info')

    if (import.meta.client) {
      window.location.replace('/login')
      return
    }

    await navigateTo('/login', { replace: true })
  }

  async function fetchMe() {
    if (!hasValidToken()) {
      user.value = null
      return null
    }
    try {
      const response = await request<MeResponse>('/auth/me')
      user.value = response.data
      return response.data
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) {
        clearSession()
      }
      throw error
    }
  }

  const isAuthenticated = computed(() => hasValidToken())

  return { user, token, login, logout, fetchMe, isAuthenticated, clearSession, hasValidToken }
}
