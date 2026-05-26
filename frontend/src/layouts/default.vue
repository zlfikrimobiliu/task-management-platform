<script setup lang="ts">
const config = useRuntimeConfig()
const { user, logout } = useAuth()
const realtime = useRealtime()
const loggingOut = ref(false)

onMounted(() => {
  if (config.public.enableSse) {
    realtime.connect()
  }
})

onUnmounted(() => {
  realtime.disconnect()
})

async function handleLogout() {
  if (loggingOut.value) return
  loggingOut.value = true
  realtime.disconnect()
  await logout()
  loggingOut.value = false
}
</script>

<template>
  <div class="layout">
    <header class="header">
      <div class="container header-inner">
        <NuxtLink to="/tasks" class="brand">Task Manager</NuxtLink>
        <div class="header-actions">
          <span
            class="live-indicator"
            :class="{ online: realtime.connected.value }"
            :title="realtime.connected.value ? 'Real-time connected' : 'Real-time disconnected'"
          >
            {{ realtime.connected.value ? 'Live' : 'Offline' }}
          </span>
          <span v-if="user" class="user-name">{{ user.name }}</span>
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            :disabled="loggingOut"
            @click="handleLogout"
          >
            {{ loggingOut ? 'Logging out...' : 'Logout' }}
          </button>
        </div>
      </div>
    </header>
    <main class="main">
      <div class="container">
        <slot />
      </div>
    </main>
    <ToastContainer />
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 3.5rem;
  gap: 1rem;
}

.brand {
  font-weight: 700;
  font-size: 1.1rem;
  color: var(--color-text);
  text-decoration: none;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.user-name {
  font-size: 0.875rem;
  color: var(--color-muted);
}

.live-indicator {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.2rem 0.5rem;
  border-radius: 999px;
  background: #fee2e2;
  color: #991b1b;
}

.live-indicator.online {
  background: #dcfce7;
  color: #166534;
}

.main {
  flex: 1;
  padding: 1.5rem 0 2rem;
}

@media (max-width: 480px) {
  .user-name {
    display: none;
  }
}
</style>
