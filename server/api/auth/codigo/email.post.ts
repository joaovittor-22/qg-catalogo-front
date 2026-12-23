import { authUpstream, requireChallenge } from '~~/server/utils/admin-session'

/** Primeiro acesso: o e-mail que vai receber os códigos desta conta. */
export default defineEventHandler(async (event) => {
  const desafio = requireChallenge(event)
  const { email } = await readBody<{ email?: string }>(event)
  await authUpstream(event, '/api/auth/codigo/email', { desafio, email }, 'E-mail não aceito')
  setResponseStatus(event, 204)
  return null
})
