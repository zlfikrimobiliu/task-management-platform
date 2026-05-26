import type { Task, TaskComment } from '~/types'

export type RealtimeEvent =
  | { type: 'task.created'; task: Task }
  | { type: 'task.updated'; task: Task }
  | { type: 'task.deleted'; task_id: number }
  | { type: 'comment.created'; comment: TaskComment }

export function useRealtime() {
  const config = useRuntimeConfig()
  const { token } = useApi()
  const connected = ref(false)
  const listeners = new Set<(event: RealtimeEvent) => void>()
  let eventSource: EventSource | null = null

  function subscribe(callback: (event: RealtimeEvent) => void) {
    listeners.add(callback)
    return () => listeners.delete(callback)
  }

  function emit(event: RealtimeEvent) {
    listeners.forEach((listener) => listener(event))
  }

  function connect() {
    if (!import.meta.client || eventSource) {
      return
    }

    const ssePath = config.public.sseUrl as string
    const url = ssePath.startsWith('http')
      ? new URL(ssePath)
      : new URL(ssePath, window.location.origin)

    if (token.value) {
      url.searchParams.set('token', token.value)
    }

    eventSource = new EventSource(url.toString())

    eventSource.onopen = () => {
      connected.value = true
    }

    eventSource.onerror = () => {
      connected.value = false
    }

    eventSource.onmessage = (message) => {
      try {
        const event = JSON.parse(message.data) as RealtimeEvent
        emit(event)
      } catch {
      }
    }
  }

  function disconnect() {
    eventSource?.close()
    eventSource = null
    connected.value = false
  }

  return { connected, connect, disconnect, subscribe }
}
