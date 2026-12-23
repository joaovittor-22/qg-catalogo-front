import { upstreamFetch } from '~~/server/utils/upstream'

/** Sair encerra a sessão também na API: uma cópia do cookie deixa de valer. */
export default defineEventHandler(async (event) => {
  const token = getCookie(event, 'admin_session')
  deleteCookie(event, 'admin_session', { path: '/' })
  if (token) {
    try {
      await upstreamFetch(event, '/api/auth/sair', token, { method: 'POST', timeout: 5000 })
    } catch {
      // API fora do ar: neste aparelho a pessoa sai do mesmo jeito, e o token vence sozinho.
    }
  }
  return { success: true }
})
