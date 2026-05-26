<script setup lang="ts">
import type { Task, TaskFilters as Filters } from '~/types'
import type { RealtimeEvent } from '~/composables/useRealtime'
import { ApiRequestError } from '~/composables/useApi'

definePageMeta({
  middleware: 'auth',
})

const { fetchTasks, createTask, updateTask, deleteTask } = useTasks()
const realtime = useRealtime()
const toast = useToast()

const filters = ref<Filters>({
  page: 1,
  per_page: 10,
  status: '',
  priority: '',
  search: '',
  sort_by: 'created_at',
  sort_dir: 'desc',
})

const tasks = ref<Task[]>([])
const meta = ref({ current_page: 1, last_page: 1, per_page: 10, total: 0 })
const loading = ref(false)
const showForm = ref(false)
const editingTask = ref<Task | null>(null)
const formLoading = ref(false)

async function loadTasks() {
  loading.value = true
  try {
    const response = await fetchTasks(filters.value)
    tasks.value = response.data
    meta.value = response.meta
  } catch (err) {
    const message = err instanceof ApiRequestError ? err.message : 'Failed to load tasks'
    toast.show(message, 'error')
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingTask.value = null
  showForm.value = true
}

function openEdit(task: Task) {
  editingTask.value = task
  showForm.value = true
}

function closeForm() {
  showForm.value = false
  editingTask.value = null
}

async function handleSubmit(payload: Partial<Task>) {
  formLoading.value = true
  try {
    if (editingTask.value) {
      await updateTask(editingTask.value.id, payload)
    } else {
      await createTask(payload)
    }
    closeForm()
    await loadTasks()
  } catch (err) {
    const message = err instanceof ApiRequestError ? err.message : 'Failed to save task'
    toast.show(message, 'error')
  } finally {
    formLoading.value = false
  }
}

async function handleDelete(task: Task) {
  if (!confirm(`Delete task "${task.title}"?`)) return
  try {
    await deleteTask(task.id)
    await loadTasks()
  } catch (err) {
    const message = err instanceof ApiRequestError ? err.message : 'Failed to delete task'
    toast.show(message, 'error')
  }
}

function applyFilters() {
  filters.value.page = 1
  loadTasks()
}

function goToPage(page: number) {
  filters.value.page = page
  loadTasks()
}

function handleRealtimeEvent(event: RealtimeEvent) {
  if (event.type === 'task.created') {
    if (filters.value.page === 1) {
      tasks.value = [event.task, ...tasks.value].slice(0, filters.value.per_page || 10)
    }
    toast.show('New task received', 'info')
  }
  if (event.type === 'task.updated') {
    const index = tasks.value.findIndex((t) => t.id === event.task.id)
    if (index >= 0) tasks.value[index] = event.task
  }
  if (event.type === 'task.deleted') {
    tasks.value = tasks.value.filter((t) => t.id !== event.task_id)
  }
}

let unsubscribe: (() => void) | undefined

onMounted(async () => {
  await loadTasks()
  unsubscribe = realtime.subscribe(handleRealtimeEvent)
})

onUnmounted(() => {
  unsubscribe?.()
})
</script>

<template>
  <div class="tasks-page">
    <header class="page-header">
      <div>
        <h1>Tasks</h1>
        <p class="text-muted">Manage and track your assignments</p>
      </div>
      <button type="button" class="btn btn-primary" @click="openCreate">
        New task
      </button>
    </header>

    <TaskFilters v-model="filters" @apply="applyFilters" />

    <div v-if="showForm" class="card form-panel">
      <h2>{{ editingTask ? 'Edit task' : 'Create task' }}</h2>
      <TaskForm
        :initial="editingTask"
        :loading="formLoading"
        @submit="handleSubmit"
        @cancel="closeForm"
      />
    </div>

    <TaskList
      :tasks="tasks"
      :loading="loading"
      @edit="openEdit"
      @delete="handleDelete"
    />

    <nav v-if="meta.last_page > 1" class="pagination" aria-label="Pagination">
      <button
        type="button"
        class="btn btn-secondary btn-sm"
        :disabled="meta.current_page <= 1"
        @click="goToPage(meta.current_page - 1)"
      >
        Previous
      </button>
      <span class="text-muted">Page {{ meta.current_page }} of {{ meta.last_page }}</span>
      <button
        type="button"
        class="btn btn-secondary btn-sm"
        :disabled="meta.current_page >= meta.last_page"
        @click="goToPage(meta.current_page + 1)"
      >
        Next
      </button>
    </nav>
  </div>
</template>

<style scoped>
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.page-header h1 {
  margin: 0;
}

.form-panel {
  margin-bottom: 1rem;
}

.form-panel h2 {
  margin-top: 0;
  font-size: 1.1rem;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-top: 1.25rem;
}
</style>
