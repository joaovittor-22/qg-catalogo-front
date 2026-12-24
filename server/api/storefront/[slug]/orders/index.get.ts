import { readOrderHistory } from '~~/server/utils/order-history'

/** Pedidos feitos neste aparelho, lidos do cookie: não consulta a API nem o de outra pessoa. */
export default defineEventHandler((event) => {
  setHeader(event, 'cache-control', 'private, no-store')
  return readOrderHistory(event)
})
