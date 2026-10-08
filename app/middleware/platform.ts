export default defineNuxtRouteMiddleware(async (to) => {
  try {
    await $fetch('/api/platform/tenants')
  } catch (error: unknown) {
    const status =
      typeof error === 'object' && error && 'statusCode' in error
        ? Number(error.statusCode)
        : undefined
    if (status === 401) return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
    return abortNavigation(
      createError({
        statusCode: 403,
        statusMessage: 'Você não possui acesso à administração da plataforma.',
      }),
    )
  }
})
