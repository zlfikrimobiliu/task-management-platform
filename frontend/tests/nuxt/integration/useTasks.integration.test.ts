import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

function jsonResponse(data: unknown) {
  return {
    ok: true,
    status: 200,
    headers: { get: (key: string) => (key === 'content-type' ? 'application/json' : null) },
    json: async () => data,
    text: async () => JSON.stringify(data),
  } as Response
}

describe('useTasks API integration', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
    const { token } = useApi()
    token.value = 'integration-token'
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('fetchTasks requests list with query params', async () => {
    const mockFetch = vi.mocked(fetch)
    mockFetch.mockResolvedValueOnce(
      jsonResponse({
        data: [{ id: 1, title: 'Task A', status: 'pending', priority: 'medium' }],
        meta: { current_page: 1, last_page: 1, per_page: 10, total: 1 },
      }),
    )

    const { fetchTasks } = useTasks()
    const result = await fetchTasks({
      page: 1,
      per_page: 10,
      search: 'api',
      sort_by: 'created_at',
      sort_dir: 'desc',
    })

    expect(mockFetch).toHaveBeenCalled()
    const calledUrl = mockFetch.mock.calls[0]?.[0] as string
    expect(calledUrl).toContain('/api/tasks')
    expect(calledUrl).toContain('search=api')
    expect(calledUrl).toContain('sort_by=created_at')
    expect(result.data).toHaveLength(1)
    expect(result.meta.total).toBe(1)
  })

  it('createTask posts task payload', async () => {
    const mockFetch = vi.mocked(fetch)
    mockFetch.mockResolvedValueOnce(
      jsonResponse({
        data: { id: 2, title: 'New', status: 'pending', priority: 'high' },
      }),
    )

    const { createTask } = useTasks()
    const task = await createTask({ title: 'New', status: 'pending', priority: 'high' })

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/tasks$/),
      expect.objectContaining({ method: 'POST' }),
    )
    expect(task.title).toBe('New')
  })
})
