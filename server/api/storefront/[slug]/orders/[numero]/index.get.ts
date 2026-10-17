import type { components } from '~~/shared/api/generated/schema'
import {
  orderNumberParam,
  orderUpstreamError,
  rememberOrderAccess,
  resolveOrderToken,
} from '~~/server/utils/order-access'
import { publicFetch } from '~~/server/utils/upstream'

type OrderView = components['schemas']['AcompanhamentoResponse']

/** Resumo do pedido para o cliente: exige a chave do link (ou o cookie deste aparelho). */
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const orderNumber = orderNumberParam(event)
  const token = resolveOrderToken(event, slug, orderNumber)
  try {
    const order = await publicFetch<OrderView>(
      event,
      slug,
      `/pedidos/${encodeURIComponent(orderNumber)}/acompanhamento`,
      { headers: { 'X-Pedido-Token': token } },
    )
    // Só depois de a API aceitar a chave é que ela vai para o cookie.
    rememberOrderAccess(event, slug, orderNumber, token)
    setHeader(event, 'cache-control', 'private, no-store')
    // O link completo é montado na tela; ela precisa da chave mesmo quando
    // entrou pelo cookie.
    return { ...order, linkToken: token }
  } catch (error) {
    return orderUpstreamError(error)
  }
})
