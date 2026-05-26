import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

function jsonResponse(data: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (key: string) => (key === 'content-type' ? 'application/json' : null) },
    json: async () => data,
    text: async () => JSON.stringify(data),
  } as Response
}

describe('useAuth API integration', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('login calls API and stores token', async () => {
    const mockFetch = vi.mocked(fetch)
    mockFetch.mockResolvedValueOnce(
      jsonResponse({
        token: 'test-jwt-token',
        user: { id: 1, name: 'Admin', email: 'admin@example.com', role: 'admin' },
      }),
    )

    const { login, token, user } = useAuth()
    await login('admin@example.com', 'password')

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/login$/),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ email: 'admin@example.com', password: 'password' }),
      }),
    )
    expect(token.value).toBe('test-jwt-token')
    expect(user.value?.email).toBe('admin@example.com')
  })

  it('fetchMe sends Authorization header when token exists', async () => {
    const mockFetch = vi.mocked(fetch)
    const { token, fetchMe } = useAuth()
    token.value = 'existing-token'

    mockFetch.mockResolvedValueOnce(
      jsonResponse({
        data: { id: 1, name: 'Admin', email: 'admin@example.com', role: 'admin' },
      }),
    )

    await fetchMe()

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/me$/),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer existing-token',
        }),
      }),
    )
  })

  it('logout clears session', async () => {
    const mockFetch = vi.mocked(fetch)
    mockFetch.mockResolvedValueOnce(jsonResponse({ message: 'ok' }))

    const { token, user, logout, hasValidToken } = useAuth()
    token.value = 'existing-token'
    user.value = { id: 1, name: 'A', email: 'a@b.com', role: 'user' }

    await logout()

    expect(hasValidToken()).toBe(false)
    expect(user.value).toBeNull()
  })
})
