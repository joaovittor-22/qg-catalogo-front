export default defineNuxtRouteMiddleware(async () => {
  try {
    await $fetch('/api/auth/me')
    return navigateTo('/admin')
  } catch {
    return undefined
  }
})
