import type { components } from '~~/shared/api/generated/schema'
import { authUpstream, saveChallenge } from '~~/server/utils/admin-session'

/**
 * Primeiro passo do cadastro do lojista. A resposta é a mesma quando o e-mail ou o CNPJ já têm
 * cadastro: quem explica é a mensagem que vai para o e-mail.
 */
export default defineEventHandler(async (event) => {
  const step = await authUpstream<components['schemas']['EtapaLoginResponse']>(
    event,
    '/api/auth/cadastro',
    await readBody(event),
    'Não foi possível concluir o cadastro',
  )
  saveChallenge(event, step.desafio, step.validadeMs)
  setResponseStatus(event, 202)
  return { step: 'CODIGO' as const }
})
