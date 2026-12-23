import type { components } from '~~/shared/api/generated/schema'
import { authUpstream, openAdminSession, saveChallenge } from '~~/server/utils/admin-session'

/** Primeiro passo da entrada do admin: a senha certa só leva ao código, não abre a sessão. */
export default defineEventHandler(async (event) => {
  const step = await authUpstream<components['schemas']['EtapaLoginResponse']>(
    event,
    '/api/auth/login',
    await readBody(event),
    'Não foi possível entrar',
  )
  if (step.etapa === 'SESSAO')
    return { step: 'SESSAO' as const, user: openAdminSession(event, step.sessao) }
  saveChallenge(event, step.desafio, step.validadeMs)
  return {
    step: step.etapa === 'INFORMAR_EMAIL' ? ('INFORMAR_EMAIL' as const) : ('CODIGO' as const),
  }
})
