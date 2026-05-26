<script setup lang="ts">
const props = defineProps<{
  disabled?: boolean
}>()

const emit = defineEmits<{
  upload: [file: File, onProgress: (percent: number) => void]
}>()

const isDragging = ref(false)
const progress = ref<number | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

function handleFiles(files: FileList | null) {
  if (!files?.length || props.disabled) return
  const file = files[0]
  if (!file) return
  progress.value = 0
  emit('upload', file, (percent) => {
    progress.value = percent
    if (percent >= 100) {
      setTimeout(() => {
        progress.value = null
      }, 800)
    }
  })
}

function onDrop(event: DragEvent) {
  event.preventDefault()
  isDragging.value = false
  handleFiles(event.dataTransfer?.files ?? null)
}

function onDragOver(event: DragEvent) {
  event.preventDefault()
  isDragging.value = true
}

function onDragLeave() {
  isDragging.value = false
}

function openPicker() {
  fileInput.value?.click()
}
</script>

<template>
  <div
    class="upload-zone"
    :class="{ dragging: isDragging, disabled }"
    @drop="onDrop"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
  >
    <input
      ref="fileInput"
      type="file"
      class="sr-only"
      accept="image/*,.pdf,.doc,.docx,.txt,.mp4,.webm"
      :disabled="disabled"
      @change="handleFiles(($event.target as HTMLInputElement).files)"
    >
    <p class="upload-title">Drag & drop a file here</p>
    <p class="text-muted">Images, documents, and videos supported</p>
    <button type="button" class="btn btn-secondary btn-sm" :disabled="disabled" @click="openPicker">
      Browse files
    </button>
    <div v-if="progress !== null" class="progress-wrap">
      <div class="progress-bar" :style="{ width: `${progress}%` }" />
      <span class="progress-label">{{ progress }}%</span>
    </div>
  </div>
</template>

<style scoped>
.upload-zone {
  border: 2px dashed var(--color-border);
  border-radius: var(--radius);
  padding: 1.5rem;
  text-align: center;
  transition: border-color 0.15s, background 0.15s;
}

.upload-zone.dragging {
  border-color: var(--color-primary);
  background: #eff6ff;
}

.upload-zone.disabled {
  opacity: 0.6;
  pointer-events: none;
}

.upload-title {
  margin: 0 0 0.25rem;
  font-weight: 600;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

.progress-wrap {
  margin-top: 1rem;
  background: #e2e8f0;
  border-radius: 999px;
  height: 8px;
  position: relative;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: var(--color-primary);
  transition: width 0.2s;
}

.progress-label {
  display: block;
  margin-top: 0.35rem;
  font-size: 0.8rem;
  color: var(--color-muted);
}
</style>
