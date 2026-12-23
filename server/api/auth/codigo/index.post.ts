import type { components } from '~~/shared/api/generated/schema'
import { authUpstream, openAdminSession, requireChallenge } from '~~/server/utils/admin-session'

/** Segundo passo: o código do e-mail abre a sessão. */
export default defineEventHandler(async (event) => {
  const desafio = requireChallenge(event)
  const { codigo } = await readBody<{ codigo?: string }>(event)
  const session = await authUpstream<components['schemas']['LoginResponse']>(
    event,
    '/api/auth/codigo',
    { desafio, codigo },
    'Não foi possível entrar',
  )
  return openAdminSession(event, session)
})
