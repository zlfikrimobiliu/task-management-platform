<script setup lang="ts">
import type { Task, TaskPriority, TaskStatus } from '~/types'

const props = defineProps<{
  initial?: Partial<Task> | null
  loading?: boolean
}>()

const emit = defineEmits<{
  submit: [payload: Partial<Task>]
  cancel: []
}>()

const form = reactive({
  title: props.initial?.title ?? '',
  description: props.initial?.description ?? '',
  status: (props.initial?.status ?? 'pending') as TaskStatus,
  priority: (props.initial?.priority ?? 'medium') as TaskPriority,
  assigned_user_id: props.initial?.assigned_user_id ?? null as number | null,
  due_date: props.initial?.due_date?.slice(0, 10) ?? '',
})

watch(
  () => props.initial,
  (value) => {
    if (!value) return
    form.title = value.title ?? ''
    form.description = value.description ?? ''
    form.status = (value.status ?? 'pending') as TaskStatus
    form.priority = (value.priority ?? 'medium') as TaskPriority
    form.assigned_user_id = value.assigned_user_id ?? null
    form.due_date = value.due_date?.slice(0, 10) ?? ''
  },
)

function handleSubmit() {
  emit('submit', {
    title: form.title,
    description: form.description || null,
    status: form.status,
    priority: form.priority,
    assigned_user_id: form.assigned_user_id,
    due_date: form.due_date || null,
  })
}
</script>

<template>
  <form class="task-form" @submit.prevent="handleSubmit">
    <div class="form-group">
      <label for="title">Title</label>
      <input id="title" v-model="form.title" type="text" required maxlength="255">
    </div>
    <div class="form-group">
      <label for="description">Description</label>
      <textarea id="description" v-model="form.description" />
    </div>
    <div class="grid-2">
      <div class="form-group">
        <label for="status">Status</label>
        <select id="status" v-model="form.status">
          <option value="pending">Pending</option>
          <option value="in_progress">In progress</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      <div class="form-group">
        <label for="priority">Priority</label>
        <select id="priority" v-model="form.priority">
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
      </div>
    </div>
    <div class="grid-2">
      <div class="form-group">
        <label for="assigned_user_id">Assigned user ID</label>
        <input
          id="assigned_user_id"
          v-model.number="form.assigned_user_id"
          type="number"
          min="1"
          placeholder="Optional"
        >
      </div>
      <div class="form-group">
        <label for="due_date">Due date</label>
        <input id="due_date" v-model="form.due_date" type="date">
      </div>
    </div>
    <div class="form-actions">
      <button type="button" class="btn btn-secondary" @click="emit('cancel')">
        Cancel
      </button>
      <button type="submit" class="btn btn-primary" :disabled="loading">
        {{ loading ? 'Saving...' : 'Save task' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.form-actions {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
  flex-wrap: wrap;
}
</style>
