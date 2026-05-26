import type { TaskComment } from '~/types'

interface CommentListResponse {
  data: TaskComment[]
}

interface CommentResponse {
  data: TaskComment
}

export function useComments() {
  const { request } = useApi()
  const toast = useToast()

  async function fetchComments(taskId: number) {
    const response = await request<CommentListResponse>(`/tasks/${taskId}/comments`)
    return response.data
  }

  async function addComment(taskId: number, comment: string) {
    const response = await request<CommentResponse>(`/tasks/${taskId}/comments`, {
      method: 'POST',
      body: { comment },
    })
    toast.show('Comment added', 'success')
    return response.data
  }

  return { fetchComments, addComment }
}
