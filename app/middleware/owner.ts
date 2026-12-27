/** Telas só do admin da loja (plano, atendentes e compras): o atendente volta para os pedidos. */
export default defineNuxtRouteMiddleware(async () => {
  const fetchDaRequisicao = useRequestFetch()
  try {
    const me = await fetchDaRequisicao<{ papel?: string }>('/api/auth/me')
    if (me.papel === 'ATENDENTE') return navigateTo('/admin/pedidos')
  } catch {
    return navigateTo('/login')
  }
})
