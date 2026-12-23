import { FetchError } from 'ofetch'
import { isSafeProxyPath } from '~~/server/utils/request-guard'
import { adminToken, businessMessage, upstreamFetch } from '~~/server/utils/upstream'

export default defineEventHandler(async (event) => {
  const path = getRouterParam(event, 'path')
  if (!path || !isSafeProxyPath(path))
    throw createError({ statusCode: 400, statusMessage: 'Rota de plataforma inválida' })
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
