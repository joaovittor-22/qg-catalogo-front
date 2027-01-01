import { moveOrderHistory, readOrderHistory } from '~~/server/utils/order-history'
import { MOVED_STORES } from '~~/shared/moved-stores'

/** Pedidos feitos neste aparelho, lidos do cookie: não consulta a API nem o de outra pessoa. */
export default defineEventHandler((event) => {
  setHeader(event, 'cache-control', 'private, no-store')
  const slug = getRouterParam(event, 'slug') ?? ''
  const movedTo = MOVED_STORES.get(slug)
  if (movedTo) moveOrderHistory(event, slug, movedTo)
  return readOrderHistory(event)
})
