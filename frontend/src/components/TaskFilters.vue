<script setup lang="ts">
import type { TaskFilters as Filters, TaskPriority, TaskStatus } from '~/types'

const model = defineModel<Filters>({ required: true })

defineEmits<{
  apply: []
}>()

const statusOptions: { value: TaskStatus | ''; label: string }[] = [
  { value: '', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const priorityOptions: { value: TaskPriority | ''; label: string }[] = [
  { value: '', label: 'All priorities' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
]
</script>

<template>
  <div class="card filters">
    <div class="filters-grid">
      <div class="form-group">
        <label for="search">Search</label>
        <input
          id="search"
          v-model="model.search"
          type="search"
          placeholder="Title or description..."
          @keyup.enter="$emit('apply')"
        >
      </div>
      <div class="form-group">
        <label for="status">Status</label>
        <select id="status" v-model="model.status">
          <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>
      <div class="form-group">
        <label for="priority">Priority</label>
        <select id="priority" v-model="model.priority">
          <option v-for="opt in priorityOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>
      <div class="form-group">
        <label for="sort_by">Sort by</label>
        <select id="sort_by" v-model="model.sort_by">
          <option value="created_at">Created</option>
          <option value="due_date">Due date</option>
          <option value="priority">Priority</option>
          <option value="title">Title</option>
        </select>
      </div>
      <div class="form-group">
        <label for="sort_dir">Direction</label>
        <select id="sort_dir" v-model="model.sort_dir">
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </div>
      <div class="form-group filter-action">
        <label>&nbsp;</label>
        <button type="button" class="btn btn-primary" @click="$emit('apply')">
          Apply filters
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.filters {
  margin-bottom: 1rem;
}

.filters-grid {
  display: grid;
  gap: 0.5rem;
}

@media (min-width: 640px) {
  .filters-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .filters-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .filter-action {
    grid-column: span 1;
  }
}

.filters .form-group {
  margin-bottom: 0;
}
</style>
