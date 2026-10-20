import type { components } from '~~/shared/api/generated/schema'
import {
  orderNumberParam,
  orderUpstreamError,
  resolveOrderToken,
} from '~~/server/utils/order-access'
import { publicFetch } from '~~/server/utils/upstream'

/** Edita o pedido enquanto a loja não confirmou. Depois disso a API responde 409. */
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const orderNumber = orderNumberParam(event)
  const token = resolveOrderToken(event, slug, orderNumber)
  const body = await readBody<components['schemas']['CriarPedidoRequest']>(event)
  try {
    return await publicFetch<components['schemas']['PedidoResponse']>(
      event,
      slug,
      `/pedidos/${encodeURIComponent(orderNumber)}`,
      { method: 'PUT', body, headers: { 'X-Pedido-Token': token } },
    )
  } catch (error) {
    return orderUpstreamError(error)
  }
})
