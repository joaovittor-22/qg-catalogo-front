import { orderNumberParam } from '~~/server/utils/order-access'
import { forgetOrder } from '~~/server/utils/order-history'

/** Tira o pedido do histórico deste aparelho; na loja, ele continua como está. */
export default defineEventHandler((event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  forgetOrder(event, slug, orderNumberParam(event))
  setResponseStatus(event, 204)
  return null
})
