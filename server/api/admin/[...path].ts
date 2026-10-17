import { FetchError } from 'ofetch'
import { adminToken, businessMessage, upstreamFetch } from '~~/server/utils/upstream'

export default defineEventHandler(async (event) => {
  const path = getRouterParam(event, 'path')
  if (!path) throw createError({ statusCode: 400, statusMessage: 'Rota administrativa inválida' })

  const method = event.method
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const origin = getHeader(event, 'origin')
    if (origin && origin !== getRequestURL(event).origin)
      throw createError({ statusCode: 403, statusMessage: 'Origem não permitida' })
  }
  const body = ['GET', 'HEAD'].includes(method) ? undefined : await readBody(event)
  try {
    return await upstreamFetch(
      event,
      `/api/admin/${path}${getRequestURL(event).search}`,
      adminToken(event),
      {
        method,
        body,
      },
    )
  } catch (error) {
    if (error instanceof FetchError) {
      throw createError({
        statusCode: error.statusCode ?? 502,
        statusMessage:
          error.statusCode === 401 ? 'Sessão expirada' : 'Não foi possível concluir a operação',
        data: businessMessage(error),
      })
    }
    throw error
  }
})
