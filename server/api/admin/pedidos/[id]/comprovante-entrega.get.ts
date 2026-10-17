import { FetchError, ofetch } from 'ofetch'
import { adminToken } from '~~/server/utils/upstream'

const TIPOS_DE_IMAGEM = new Set(['image/jpeg', 'image/png', 'image/webp'])

/**
 * Foto do comprovante de pagamento enviada pelo entregador. Binária, então
 * não passa pelo proxy JSON do admin; e é dado do cliente: nada de cache.
 */
export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id <= 0)
    throw createError({ statusCode: 400, statusMessage: 'Pedido inválido' })
  const apiBase = useRuntimeConfig(event).apiBase
  if (!apiBase) throw createError({ statusCode: 500, statusMessage: 'API não configurada' })

  try {
    const resposta = await ofetch.raw<ArrayBuffer, 'arrayBuffer'>(
      `/api/admin/pedidos/${id}/comprovante-entrega`,
      {
        baseURL: apiBase,
        responseType: 'arrayBuffer',
        headers: { Authorization: `Bearer ${adminToken(event)}` },
      },
    )
    const tipo = resposta.headers.get('content-type')?.split(';')[0] ?? ''
    if (!TIPOS_DE_IMAGEM.has(tipo) || !resposta._data)
      throw createError({ statusCode: 502, statusMessage: 'Comprovante inválido' })
    setHeader(event, 'content-type', tipo)
    setHeader(event, 'cache-control', 'private, no-store')
    setHeader(event, 'x-content-type-options', 'nosniff')
    return Buffer.from(resposta._data)
  } catch (error) {
    if (error instanceof FetchError) {
      throw createError({
        statusCode: error.statusCode ?? 502,
        statusMessage:
          error.statusCode === 404
            ? 'Pedido sem comprovante'
            : error.statusCode === 401
              ? 'Sessão expirada'
              : 'Não foi possível carregar o comprovante',
      })
    }
    throw error
  }
})
