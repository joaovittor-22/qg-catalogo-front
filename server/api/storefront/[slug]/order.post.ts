import type { components } from '~~/shared/api/generated/schema'
import { publicFetch } from '~~/server/utils/upstream'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const body = await readBody<components['schemas']['CriarPedidoRequest']>(event)
  return publicFetch<components['schemas']['PedidoResponse']>(event, slug, '/pedidos', {
    method: 'POST',
    body,
  })
})
