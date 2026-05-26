export type UserRole = 'admin' | 'manager' | 'user'

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  created_at?: string
  updated_at?: string
}

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface Task {
  id: number
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  assigned_user_id: number | null
  created_by: number
  due_date: string | null
  created_at: string
  updated_at: string
  assigned_user?: User | null
  creator?: User | null
}

export interface TaskAttachment {
  id: number
  task_id: number
  file_name: string
  file_path: string
  file_size: number
  mime_type: string
  uploaded_at: string
}

export interface TaskComment {
  id: number
  task_id: number
  user_id: number
  comment: string
  created_at: string
  user?: User
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
}

export interface ApiError {
  message: string
  errors?: Record<string, string[]>
}

export interface TaskFilters {
  page?: number
  per_page?: number
  status?: TaskStatus | ''
  priority?: TaskPriority | ''
  search?: string
  sort_by?: 'created_at' | 'due_date' | 'priority' | 'title'
  sort_dir?: 'asc' | 'desc'
  assigned_user_id?: number | ''
}
