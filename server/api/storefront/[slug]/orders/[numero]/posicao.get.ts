import type { components } from '~~/shared/api/generated/schema'
import {
  orderNumberParam,
  orderUpstreamError,
  resolveOrderToken,
} from '~~/server/utils/order-access'
import { publicFetch } from '~~/server/utils/upstream'

type Tracking = components['schemas']['RastreioResponse']

/**
 * Consulta leve do mapa: só as posições novas desde `aposId`.
 * Devolve `null` enquanto nenhum entregador saiu com o pedido.
 */
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const orderNumber = orderNumberParam(event)
  const token = resolveOrderToken(event, slug, orderNumber)
  const after = Number(getQuery(event).aposId)
  const query = Number.isSafeInteger(after) && after > 0 ? `?aposId=${after}` : ''
  try {
    const tracking = await publicFetch<Tracking | undefined>(
      event,
      slug,
      `/pedidos/${encodeURIComponent(orderNumber)}/rastreio${query}`,
      { headers: { 'X-Pedido-Token': token } },
    )
    setHeader(event, 'cache-control', 'private, no-store')
    return tracking ?? null
  } catch (error) {
    return orderUpstreamError(error)
  }
})
