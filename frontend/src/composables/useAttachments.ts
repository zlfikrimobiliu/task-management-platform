import type { TaskAttachment } from '~/types'

interface AttachmentListResponse {
  data: TaskAttachment[]
}

interface AttachmentResponse {
  data: TaskAttachment
}

export function useAttachments() {
  const { request, token, resolveApiUrl } = useApi()
  const toast = useToast()

  async function fetchAttachments(taskId: number) {
    const response = await request<AttachmentListResponse>(`/tasks/${taskId}/attachments`)
    return response.data
  }

  function uploadAttachment(
    taskId: number,
    file: File,
    onProgress?: (percent: number) => void,
  ): Promise<TaskAttachment> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      const formData = new FormData()
      formData.append('file', file)

      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100))
        }
      })

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const response = JSON.parse(xhr.responseText) as AttachmentResponse
          toast.show('File uploaded', 'success')
          resolve(response.data)
          return
        }
        let message = 'Upload failed'
        try {
          const error = JSON.parse(xhr.responseText) as { message?: string }
          message = error.message || message
        } catch {
        }
        reject(new Error(message))
      })

      xhr.addEventListener('error', () => reject(new Error('Upload failed')))

      xhr.open('POST', resolveApiUrl(`/tasks/${taskId}/attachments`))
      if (token.value) {
        xhr.setRequestHeader('Authorization', `Bearer ${token.value}`)
      }
      xhr.setRequestHeader('Accept', 'application/json')
      xhr.send(formData)
    })
  }

  function downloadUrl(attachmentId: number) {
    return resolveApiUrl(`/attachments/${attachmentId}/download`)
  }

  async function deleteAttachment(attachmentId: number) {
    await request(`/attachments/${attachmentId}`, { method: 'DELETE' })
    toast.show('Attachment deleted', 'success')
  }

  return { fetchAttachments, uploadAttachment, downloadUrl, deleteAttachment }
}
