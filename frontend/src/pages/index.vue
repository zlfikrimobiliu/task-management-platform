<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})

await navigateTo('/tasks')
</script>

<template>
  <div />
</template>
