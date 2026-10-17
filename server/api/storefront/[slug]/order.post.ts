import type { components } from '~~/shared/api/generated/schema'
import { rememberOrderAccess } from '~~/server/utils/order-access'
import { publicFetch } from '~~/server/utils/upstream'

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

  const order = await publicFetch<components['schemas']['PedidoResponse']>(
    event,
    slug,
    '/pedidos',
    {
      method: 'POST',
      body,
      headers,
    },
  )
  if (order.numero && order.acompanhamentoToken)
    rememberOrderAccess(event, slug, order.numero, order.acompanhamentoToken)
  return order
})
