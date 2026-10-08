export default defineNuxtRouteMiddleware(async (to) => {
  try {
    await $fetch('/api/auth/me')
  } catch {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }
})
