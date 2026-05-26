import type { PaginatedResponse, Task, TaskFilters } from '~/types'

interface TaskResponse {
  data: Task
}

export function useTasks() {
  const { request } = useApi()
  const toast = useToast()

  function buildParams(filters: TaskFilters) {
    return {
      page: filters.page,
      per_page: filters.per_page,
      status: filters.status || undefined,
      priority: filters.priority || undefined,
      search: filters.search || undefined,
      sort_by: filters.sort_by,
      sort_dir: filters.sort_dir,
      assigned_user_id: filters.assigned_user_id || undefined,
    }
  }

  async function fetchTasks(filters: TaskFilters = {}) {
    return request<PaginatedResponse<Task>>('/tasks', { params: buildParams(filters) })
  }

  async function fetchTask(id: number) {
    const response = await request<TaskResponse>(`/tasks/${id}`)
    return response.data
  }

  async function createTask(payload: Partial<Task>) {
    const response = await request<TaskResponse>('/tasks', {
      method: 'POST',
      body: payload,
    })
    toast.show('Task created', 'success')
    return response.data
  }

  async function updateTask(id: number, payload: Partial<Task>) {
    const response = await request<TaskResponse>(`/tasks/${id}`, {
      method: 'PUT',
      body: payload,
    })
    toast.show('Task updated', 'success')
    return response.data
  }

  async function deleteTask(id: number) {
    await request(`/tasks/${id}`, { method: 'DELETE' })
    toast.show('Task deleted', 'success')
  }

  return { fetchTasks, fetchTask, createTask, updateTask, deleteTask }
}
