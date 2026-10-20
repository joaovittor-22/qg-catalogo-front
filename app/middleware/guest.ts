export default defineNuxtRouteMiddleware(async () => {
  const fetchDaRequisicao = useRequestFetch()
  try {
    await fetchDaRequisicao('/api/auth/me')
    return navigateTo('/admin')
  } catch {
    return undefined
  }
})
