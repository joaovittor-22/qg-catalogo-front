import type { components } from '~~/shared/api/generated/schema'
import { publicFetch } from '~~/server/utils/upstream'

const MAX_IDS = 200

/** Os produtos de uma lista salva como estão hoje. O que saiu da loja não vem. */
export default defineEventHandler((event) => {
  const slug = getRouterParam(event, 'slug')
  const raw = getQuery(event).ids
  const ids = typeof raw === 'string' ? raw.split(',').map(Number) : []
  const valid = ids.length <= MAX_IDS && ids.every((id) => Number.isSafeInteger(id) && id > 0)
  if (!slug || !ids.length || !valid)
    throw createError({ statusCode: 400, statusMessage: 'Lista inválida' })
  return publicFetch<components['schemas']['ProdutoResponse'][]>(
    event,
    slug,
    `/produtos?ids=${ids.join(',')}`,
  )
})
