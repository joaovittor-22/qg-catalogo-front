export default defineNuxtRouteMiddleware(async (to) => {
  // useRequestFetch repassa o cookie da sessão quando a página é montada no servidor (F5 ou link
  // direto); com $fetch puro o servidor perguntava sem cookie e mandava todo mundo para o login.
  const fetchDaRequisicao = useRequestFetch()
  try {
    await fetchDaRequisicao('/api/auth/me')
  } catch {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }
})
