import type { components } from '~~/shared/api/generated/schema'
import { forwardFile } from '~~/server/utils/forward-image'

export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  if (!id || !/^\d{1,18}$/.test(id))
    throw createError({ statusCode: 400, statusMessage: 'Pedido inválido' })
  return forwardFile<components['schemas']['AnexoResponse']>(
    event,
    `/api/admin/compras/pedidos/${id}/anexos`,
    'Envie um arquivo de até 5 MB.',
  )
})
