export default defineNuxtRouteMiddleware(async (to) => {
  // Repassa o cookie da sessão também na montagem no servidor (F5 ou link direto).
  const fetchDaRequisicao = useRequestFetch()
  try {
    await fetchDaRequisicao('/api/platform/tenants')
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
