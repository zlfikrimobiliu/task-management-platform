export default defineNuxtRouteMiddleware(() => {
  const { hasValidToken } = useAuth()
  if (hasValidToken()) {
    return navigateTo('/tasks')
  }
})
