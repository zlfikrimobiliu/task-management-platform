<script setup lang="ts">
import type { Task, TaskAttachment, TaskComment } from '~/types'
import type { RealtimeEvent } from '~/composables/useRealtime'
import { ApiRequestError } from '~/composables/useApi'

definePageMeta({
  middleware: 'auth',
})

const route = useRoute()
const taskId = computed(() => Number(route.params.id))

const { fetchTask, updateTask } = useTasks()
const { fetchAttachments, uploadAttachment, downloadUrl, deleteAttachment } = useAttachments()
const { fetchComments, addComment } = useComments()
const realtime = useRealtime()
const toast = useToast()

const task = ref<Task | null>(null)
const attachments = ref<TaskAttachment[]>([])
const comments = ref<TaskComment[]>([])
const loading = ref(true)
const showEdit = ref(false)
const formLoading = ref(false)
const commentsLoading = ref(false)

async function loadTask() {
  loading.value = true
  try {
    task.value = await fetchTask(taskId.value)
    await Promise.all([loadAttachments(), loadComments()])
  } catch (err) {
    const message = err instanceof ApiRequestError ? err.message : 'Failed to load task'
    toast.show(message, 'error')
    await navigateTo('/tasks')
  } finally {
    loading.value = false
  }
}

async function loadAttachments() {
  try {
    attachments.value = await fetchAttachments(taskId.value)
  } catch {
    attachments.value = []
  }
}

async function loadComments() {
  commentsLoading.value = true
  try {
    comments.value = await fetchComments(taskId.value)
  } catch {
    comments.value = []
  } finally {
    commentsLoading.value = false
  }
}

async function handleUpdate(payload: Partial<Task>) {
  formLoading.value = true
  try {
    task.value = await updateTask(taskId.value, payload)
    showEdit.value = false
  } catch (err) {
    const message = err instanceof ApiRequestError ? err.message : 'Failed to update task'
    toast.show(message, 'error')
  } finally {
    formLoading.value = false
  }
}

async function handleUpload(file: File, onProgress: (percent: number) => void) {
  try {
    const attachment = await uploadAttachment(taskId.value, file, onProgress)
    attachments.value.unshift(attachment)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upload failed'
    toast.show(message, 'error')
  }
}

async function handleDeleteAttachment(attachment: TaskAttachment) {
  if (!confirm(`Delete ${attachment.file_name}?`)) return
  try {
    await deleteAttachment(attachment.id)
    attachments.value = attachments.value.filter((a) => a.id !== attachment.id)
  } catch (err) {
    const message = err instanceof ApiRequestError ? err.message : 'Delete failed'
    toast.show(message, 'error')
  }
}

async function handleAddComment(text: string) {
  try {
    const comment = await addComment(taskId.value, text)
    comments.value.push(comment)
  } catch (err) {
    const message = err instanceof ApiRequestError ? err.message : 'Failed to add comment'
    toast.show(message, 'error')
  }
}

function handleRealtimeEvent(event: RealtimeEvent) {
  if (event.type === 'task.updated' && event.task.id === taskId.value) {
    task.value = event.task
  }
  if (event.type === 'comment.created' && event.comment.task_id === taskId.value) {
    if (!comments.value.some((c) => c.id === event.comment.id)) {
      comments.value.push(event.comment)
    }
  }
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

let unsubscribe: (() => void) | undefined

onMounted(async () => {
  await loadTask()
  unsubscribe = realtime.subscribe(handleRealtimeEvent)
})

onUnmounted(() => {
  unsubscribe?.()
})

watch(taskId, () => loadTask())
</script>

<template>
  <div v-if="loading" class="text-muted">Loading task...</div>
  <div v-else-if="task" class="task-detail">
    <NuxtLink to="/tasks" class="back-link">← Back to tasks</NuxtLink>

    <header class="detail-header card">
      <div class="detail-title">
        <h1>{{ task.title }}</h1>
        <div class="badges">
          <span class="badge" :class="`badge-${task.status}`">{{ task.status.replace('_', ' ') }}</span>
          <span class="badge" :class="`badge-${task.priority}`">{{ task.priority }}</span>
        </div>
      </div>
      <button type="button" class="btn btn-secondary btn-sm" @click="showEdit = !showEdit">
        {{ showEdit ? 'Close edit' : 'Edit' }}
      </button>
    </header>

    <div v-if="showEdit" class="card edit-panel">
      <TaskForm
        :initial="task"
        :loading="formLoading"
        @submit="handleUpdate"
        @cancel="showEdit = false"
      />
    </div>

    <div class="card">
      <h2>Description</h2>
      <p>{{ task.description || 'No description.' }}</p>
    </div>

    <section class="card attachments-section">
      <h2>Attachments</h2>
      <FileUpload @upload="handleUpload" />
      <ul v-if="attachments.length" class="attachment-list">
        <li v-for="file in attachments" :key="file.id" class="attachment-item">
          <div>
            <strong>{{ file.file_name }}</strong>
            <span class="text-muted">{{ formatSize(file.file_size) }} · {{ file.mime_type }}</span>
          </div>
          <div class="attachment-actions">
            <a
              :href="downloadUrl(file.id)"
              class="btn btn-secondary btn-sm"
              target="_blank"
              rel="noopener"
            >
              Download
            </a>
            <button
              type="button"
              class="btn btn-danger btn-sm"
              @click="handleDeleteAttachment(file)"
            >
              Delete
            </button>
          </div>
        </li>
      </ul>
    </section>

    <TaskComments
      :task-id="taskId"
      :comments="comments"
      :loading="commentsLoading"
      @add="handleAddComment"
    />
  </div>
</template>

<style scoped>
.back-link {
  display: inline-block;
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.detail-title h1 {
  margin: 0 0 0.5rem;
}

.badges {
  display: flex;
  gap: 0.35rem;
}

.edit-panel,
.card {
  margin-bottom: 1rem;
}

.card h2 {
  margin-top: 0;
  font-size: 1rem;
}

.attachment-list {
  list-style: none;
  padding: 0;
  margin: 1rem 0 0;
}

.attachment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 0;
  border-top: 1px solid var(--color-border);
  flex-wrap: wrap;
}

.attachment-item strong {
  display: block;
}

.attachment-actions {
  display: flex;
  gap: 0.5rem;
}
</style>
