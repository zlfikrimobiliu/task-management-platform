import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useToast } from '~/composables/useToast'

describe('useToast', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('adds and removes toast messages', () => {
    const { toasts, show, remove } = useToast()

    show('Saved', 'success', 1000)
    expect(toasts.value).toHaveLength(1)
    expect(toasts.value[0]?.message).toBe('Saved')

    const id = toasts.value[0]?.id
    remove(id!)
    expect(toasts.value).toHaveLength(0)
  })

  it('auto-removes toast after duration', () => {
    const { toasts, show } = useToast()
    show('Done', 'info', 500)
    expect(toasts.value).toHaveLength(1)
    vi.advanceTimersByTime(500)
    expect(toasts.value).toHaveLength(0)
  })
})
