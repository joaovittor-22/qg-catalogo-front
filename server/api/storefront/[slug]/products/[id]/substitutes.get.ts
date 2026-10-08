import type { components } from '~~/shared/api/generated/schema'
import { publicFetch } from '~~/server/utils/upstream'

export default defineEventHandler((event) => {
  const slug = getRouterParam(event, 'slug')
  const id = getRouterParam(event, 'id')
  if (!slug || !id) throw createError({ statusCode: 400, statusMessage: 'Produto inválido' })
  return publicFetch<components['schemas']['SugestaoSubstitutoResponse'][]>(
    event,
    slug,
    `/produtos/${encodeURIComponent(id)}/substitutos`,
  )
})
