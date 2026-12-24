import type { components } from '~~/shared/api/generated/schema'
import { rememberOrderAccess } from '~~/server/utils/order-access'
import { rememberOrder } from '~~/server/utils/order-history'
import { FetchError } from 'ofetch'
import { businessMessage, publicFetch } from '~~/server/utils/upstream'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const body = await readBody<components['schemas']['CriarPedidoRequest']>(event)
  let order: components['schemas']['PedidoResponse']
  try {
    order = await publicFetch<components['schemas']['PedidoResponse']>(event, slug, '/pedidos', {
      method: 'POST',
      body,
    })
  } catch (error) {
    // Regra de negócio (pedido mínimo da loja, fora da área, limite do plano) ou pedidos demais em
    // pouco tempo (429): o cliente lê o motivo em vez do erro genérico.
    if (error instanceof FetchError && [422, 429].includes(error.statusCode ?? 0)) {
      const data = businessMessage(error)
      if (data)
        throw createError({ statusCode: error.statusCode, statusMessage: 'Pedido recusado', data })
    }
    throw error
  }
  if (order.numero && order.acompanhamentoToken)
    rememberOrderAccess(event, slug, order.numero, order.acompanhamentoToken)
  rememberOrder(event, slug, order)
  return order
})
