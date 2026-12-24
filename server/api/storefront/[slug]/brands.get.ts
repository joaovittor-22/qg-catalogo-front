import type { components } from '~~/shared/api/generated/schema'
import { publicFetch } from '~~/server/utils/upstream'

const MAX_SEARCH = 40

/** Marcas da loja para escolher no montador de lista; a API acha até a digitada errado. */
export default defineEventHandler((event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const { search } = getQuery(event)
  const term = typeof search === 'string' ? search.trim().slice(0, MAX_SEARCH) : ''
  return publicFetch<components['schemas']['MarcasResponse']>(
    event,
    slug,
    `/marcas?busca=${encodeURIComponent(term)}`,
  )
})
