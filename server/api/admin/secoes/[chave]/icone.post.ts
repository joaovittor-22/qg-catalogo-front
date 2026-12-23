import type { components } from '~~/shared/api/generated/schema'
import { forwardImage } from '~~/server/utils/forward-image'

export default defineEventHandler((event) => {
  const key = getRouterParam(event, 'chave')
  if (!key || !/^[a-z0-9-]{1,60}$/.test(key))
    throw createError({ statusCode: 400, statusMessage: 'Seção inválida' })
  return forwardImage<components['schemas']['SecaoDaLojaResponse']>(
    event,
    `/api/admin/secoes/${key}/icone`,
  )
})
