import type { components } from '~~/shared/api/generated/schema'
import { rememberOrderAccess } from '~~/server/utils/order-access'
import { FetchError } from 'ofetch'
import { businessMessage, publicFetch } from '~~/server/utils/upstream'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const body = await readBody<components['schemas']['CriarPedidoRequest']>(event)
  // A API registra de qual aparelho e rede o pedido saiu; sem repassar, ela
  // veria só este servidor.
  const headers: Record<string, string> = {}
  const userAgent = getHeader(event, 'user-agent')
  if (userAgent) headers['User-Agent'] = userAgent
  const clientIp = getRequestIP(event, { xForwardedFor: true })
  if (clientIp) headers['X-Cliente-Ip'] = clientIp

  let order: components['schemas']['PedidoResponse']
  try {
    order = await publicFetch<components['schemas']['PedidoResponse']>(event, slug, '/pedidos', {
      method: 'POST',
      body,
      headers,
    })
  } catch (error) {
    // Regra de negócio (pedido mínimo da loja, fora da área, limite do plano): o cliente lê o
    // motivo em vez do erro genérico.
    if (error instanceof FetchError && error.statusCode === 422) {
      const data = businessMessage(error)
      if (data) throw createError({ statusCode: 422, statusMessage: 'Pedido recusado', data })
    }
    throw error
  }
  if (order.numero && order.acompanhamentoToken)
    rememberOrderAccess(event, slug, order.numero, order.acompanhamentoToken)
  return order
})
