<template>
  <div class="auth-layout">
    <slot />
    <ToastContainer />
  </div>
</template>

<style scoped>
.auth-layout {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 1rem;
}
</style>
