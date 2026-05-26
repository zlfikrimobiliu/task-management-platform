<script setup lang="ts">
import type { TaskComment } from '~/types'

const props = defineProps<{
  taskId: number
  comments: TaskComment[]
  loading?: boolean
}>()

const emit = defineEmits<{
  add: [comment: string]
}>()

const newComment = ref('')
const isTyping = ref(false)
let typingTimeout: ReturnType<typeof setTimeout> | null = null

function submit() {
  const text = newComment.value.trim()
  if (!text) return
  emit('add', text)
  newComment.value = ''
  isTyping.value = false
}

function onInput() {
  isTyping.value = true
  if (typingTimeout) clearTimeout(typingTimeout)
  typingTimeout = setTimeout(() => {
    isTyping.value = false
  }, 1200)
}

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}
</script>

<template>
  <section class="comments card">
    <h3>Comments</h3>
    <p v-if="isTyping" class="typing-hint text-muted">Typing...</p>
    <div v-if="loading" class="text-muted">Loading comments...</div>
    <ul v-else class="comment-list">
      <li v-for="comment in comments" :key="comment.id" class="comment-item">
        <strong>{{ comment.user?.name || `User #${comment.user_id}` }}</strong>
        <span class="text-muted">{{ formatDate(comment.created_at) }}</span>
        <p>{{ comment.comment }}</p>
      </li>
      <li v-if="comments.length === 0" class="text-muted">No comments yet.</li>
    </ul>
    <form class="comment-form" @submit.prevent="submit">
      <div class="form-group">
        <label for="comment">Add comment</label>
        <textarea
          id="comment"
          v-model="newComment"
          placeholder="Write a comment..."
          @input="onInput"
        />
      </div>
      <button type="submit" class="btn btn-primary btn-sm">Post comment</button>
    </form>
  </section>
</template>

<style scoped>
.comments h3 {
  margin-top: 0;
}

.comment-list {
  list-style: none;
  padding: 0;
  margin: 0 0 1rem;
}

.comment-item {
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--color-border);
}

.comment-item p {
  margin: 0.35rem 0 0;
}

.comment-item strong {
  margin-right: 0.5rem;
}

.typing-hint {
  font-size: 0.8rem;
  margin: 0 0 0.5rem;
}

.comment-form .form-group {
  margin-bottom: 0.75rem;
}
</style>
