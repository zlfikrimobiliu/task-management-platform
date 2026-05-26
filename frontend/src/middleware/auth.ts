export default defineNuxtRouteMiddleware(async () => {
  const { hasValidToken, fetchMe } = useAuth()

  if (!hasValidToken()) {
    return navigateTo('/login')
  }

  try {
    await fetchMe()
  } catch {
    return navigateTo('/login')
  }
})
