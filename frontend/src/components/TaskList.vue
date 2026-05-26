<script setup lang="ts">
import type { Task } from '~/types'

defineProps<{
  tasks: Task[]
  loading?: boolean
}>()

defineEmits<{
  edit: [task: Task]
  delete: [task: Task]
}>()

function formatDate(value: string | null) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString()
}
</script>

<template>
  <div v-if="loading" class="text-muted">Loading tasks...</div>
  <div v-else-if="tasks.length === 0" class="card empty-state">
    <p>No tasks found.</p>
  </div>
  <div v-else class="task-list">
    <article v-for="task in tasks" :key="task.id" class="card task-card">
      <div class="task-card-header">
        <h3>
          <NuxtLink :to="`/tasks/${task.id}`">{{ task.title }}</NuxtLink>
        </h3>
        <div class="badges">
          <span class="badge" :class="`badge-${task.status}`">{{ task.status.replace('_', ' ') }}</span>
          <span class="badge" :class="`badge-${task.priority}`">{{ task.priority }}</span>
        </div>
      </div>
      <p v-if="task.description" class="task-desc">{{ task.description }}</p>
      <div class="task-meta text-muted">
        <span>Due: {{ formatDate(task.due_date) }}</span>
        <span v-if="task.assigned_user">Assignee: {{ task.assigned_user.name }}</span>
      </div>
      <div class="task-actions">
        <button type="button" class="btn btn-secondary btn-sm" @click="$emit('edit', task)">
          Edit
        </button>
        <button type="button" class="btn btn-danger btn-sm" @click="$emit('delete', task)">
          Delete
        </button>
      </div>
    </article>
  </div>
</template>

<style scoped>
.task-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.task-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.task-card h3 {
  margin: 0;
  font-size: 1rem;
}

.task-card h3 a {
  color: inherit;
  text-decoration: none;
}

.task-card h3 a:hover {
  color: var(--color-primary);
}

.badges {
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
}

.task-desc {
  margin: 0.5rem 0;
  font-size: 0.9rem;
  color: var(--color-muted);
}

.task-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  font-size: 0.8rem;
  margin-bottom: 0.75rem;
}

.task-actions {
  display: flex;
  gap: 0.5rem;
}

.empty-state {
  text-align: center;
  color: var(--color-muted);
}
</style>
