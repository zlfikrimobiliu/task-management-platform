<script setup lang="ts">
import { ApiRequestError } from '~/composables/useApi'

definePageMeta({
  layout: 'auth',
  middleware: 'guest',
})

const { login } = useAuth()
const toast = useToast()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
const ready = ref(false)

onMounted(() => {
  ready.value = true
})

async function handleLogin() {
  loading.value = true
  error.value = ''
  try {
    await login(email.value, password.value)
    await navigateTo('/tasks')
  } catch (err) {
    if (err instanceof ApiRequestError) {
      error.value = err.message
    } else {
      error.value = 'Unable to login. Please check the API server.'
    }
    toast.show(error.value, 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="card login-card">
    <h1>Task Management</h1>
    <p class="text-muted">Sign in to manage your tasks</p>
    <form @submit.prevent="handleLogin">
      <div class="form-group">
        <label for="email">Email</label>
        <input
          id="email"
          v-model="email"
          type="email"
          required
          autocomplete="email"
          placeholder="you@example.com"
        >
      </div>
      <div class="form-group">
        <label for="password">Password</label>
        <input
          id="password"
          v-model="password"
          type="password"
          required
          autocomplete="current-password"
        >
      </div>
      <p v-if="error" class="error-text">{{ error }}</p>
      <button type="submit" class="btn btn-primary login-btn" :disabled="loading || !ready">
        {{ loading ? 'Signing in...' : 'Login' }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.login-card {
  width: min(400px, 100%);
}

.login-card h1 {
  margin: 0 0 0.25rem;
  font-size: 1.5rem;
}

.login-btn {
  width: 100%;
}
</style>
