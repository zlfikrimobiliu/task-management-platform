import { describe, it, expect } from 'vitest'

describe('useApi resolveApiUrl', () => {
  it('builds relative API paths from origin', () => {
    const { resolveApiUrl } = useApi()
    const url = resolveApiUrl('/auth/login')
    expect(url).toContain('/api/auth/login')
  })
})
