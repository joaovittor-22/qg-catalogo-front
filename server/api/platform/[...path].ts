import { FetchError } from 'ofetch'
import { adminToken, businessMessage, upstreamFetch } from '~~/server/utils/upstream'

export default defineEventHandler(async (event) => {
  const path = getRouterParam(event, 'path')
  if (!path) throw createError({ statusCode: 400, statusMessage: 'Rota de plataforma inválida' })
  if (!['GET', 'HEAD', 'OPTIONS'].includes(event.method)) {
    const origin = getHeader(event, 'origin')
    if (origin && origin !== getRequestURL(event).origin)
      throw createError({ statusCode: 403, statusMessage: 'Origem não permitida' })
  }
  const body = ['GET', 'HEAD'].includes(event.method) ? undefined : await readBody(event)
  try {
    return await upstreamFetch(
      event,
      `/api/plataforma/${path}${getRequestURL(event).search}`,
      adminToken(event),
      { method: event.method, body },
    )
  } catch (error) {
    if (error instanceof FetchError)
      throw createError({
        statusCode: error.statusCode ?? 502,
        statusMessage:
          error.statusCode === 403
            ? 'Acesso exclusivo da administração da plataforma'
            : 'Não foi possível concluir a operação',
        data: businessMessage(error),
      })
    throw error
  }
})
