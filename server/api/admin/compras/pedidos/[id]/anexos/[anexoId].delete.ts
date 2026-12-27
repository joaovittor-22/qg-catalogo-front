import { FetchError } from 'ofetch'
import { adminToken, businessMessage, upstreamFetch } from '~~/server/utils/upstream'

/** Existe porque a rota de baixar, no mesmo endereço, tira o DELETE do repasse geral. */
export default defineEventHandler(async (event) => {
  const ids = [getRouterParam(event, 'id'), getRouterParam(event, 'anexoId')]
  if (!ids.every((id) => id && /^\d{1,18}$/.test(id)))
    throw createError({ statusCode: 400, statusMessage: 'Arquivo inválido' })
  try {
    return await upstreamFetch(
      event,
      `/api/admin/compras/pedidos/${ids[0]}/anexos/${ids[1]}`,
      adminToken(event),
      { method: 'DELETE' },
    )
  } catch (error) {
    if (!(error instanceof FetchError)) throw error
    throw createError({
      statusCode: error.statusCode ?? 502,
      statusMessage:
        error.statusCode === 401 ? 'Sessão expirada' : 'Não foi possível remover o arquivo',
      data: businessMessage(error),
    })
  }
})
