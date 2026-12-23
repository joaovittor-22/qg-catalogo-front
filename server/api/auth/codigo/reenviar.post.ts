import { authUpstream, requireChallenge } from '~~/server/utils/admin-session'

export default defineEventHandler(async (event) => {
  const desafio = requireChallenge(event)
  await authUpstream(event, '/api/auth/codigo/reenviar', { desafio }, 'Código não reenviado')
  setResponseStatus(event, 204)
  return null
})
