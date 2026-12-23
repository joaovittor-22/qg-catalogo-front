import type { components } from '~~/shared/api/generated/schema'
import { authUpstream, openAdminSession, requireChallenge } from '~~/server/utils/admin-session'

/** Segundo passo: o código cria a loja e abre a sessão do responsável. */
export default defineEventHandler(async (event) => {
  const desafio = requireChallenge(event)
  const { codigo } = await readBody<{ codigo?: string }>(event)
  const session = await authUpstream<components['schemas']['LoginResponse']>(
    event,
    '/api/auth/cadastro/confirmar',
    { desafio, codigo },
    'Não foi possível concluir o cadastro',
  )
  return openAdminSession(event, session)
})
