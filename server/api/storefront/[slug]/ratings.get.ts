import type { components } from '~~/shared/api/generated/schema'
import { publicFetch } from '~~/server/utils/upstream'

const LAST_PAGE = 5000

/** Avaliações da loja, vinte por vez. */
export default defineEventHandler((event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const page = Number(getQuery(event).pagina ?? 0)
  if (!Number.isInteger(page) || page < 0 || page > LAST_PAGE)
    throw createError({ statusCode: 400, statusMessage: 'Página inválida' })
  return publicFetch<components['schemas']['AvaliacoesResponse']>(
    event,
    slug,
    `/avaliacoes?pagina=${page}`,
  )
})
