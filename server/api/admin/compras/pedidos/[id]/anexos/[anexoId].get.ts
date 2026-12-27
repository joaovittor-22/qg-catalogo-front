import { FetchError } from 'ofetch'
import { adminToken, upstreamResponse } from '~~/server/utils/upstream'

/** Nota ou comprovante de uma compra: sempre como download, nunca aberto no endereço do painel. */
export default defineEventHandler(async (event) => {
  const ids = [getRouterParam(event, 'id'), getRouterParam(event, 'anexoId')]
  if (!ids.every((id) => id && /^\d{1,18}$/.test(id)))
    throw createError({ statusCode: 400, statusMessage: 'Arquivo inválido' })
  try {
    const response = await upstreamResponse<ArrayBuffer>(
      event,
      `/api/admin/compras/pedidos/${ids[0]}/anexos/${ids[1]}`,
      adminToken(event),
      { responseType: 'arrayBuffer' },
    )
    const disposition = response.headers.get('content-disposition') ?? ''
    setHeader(
      event,
      'content-type',
      response.headers.get('content-type') ?? 'application/octet-stream',
    )
    setHeader(
      event,
      'content-disposition',
      disposition.startsWith('attachment') ? disposition : 'attachment',
    )
    setHeader(event, 'cache-control', 'private, no-store')
    setHeader(event, 'x-content-type-options', 'nosniff')
    return Buffer.from(response._data as ArrayBuffer)
  } catch (error) {
    if (!(error instanceof FetchError)) throw error
    throw createError({
      statusCode: error.statusCode ?? 502,
      statusMessage:
        error.statusCode === 401 ? 'Sessão expirada' : 'Não foi possível abrir o arquivo',
    })
  }
})
