import { fetchProductPage, readProductFilter, readSkip } from '~~/server/utils/catalog'
import { createPublicSession, resolveStoreSlug } from '~~/server/utils/upstream'

/** A continuação de uma lista do cardápio: o "Ver mais". */
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const upstreamSlug = resolveStoreSlug(event, slug)
  const token = await createPublicSession(event, upstreamSlug)
  const query = getQuery(event)
  return fetchProductPage(
    event,
    `/api/public/${encodeURIComponent(upstreamSlug)}`,
    token,
    readProductFilter(query),
    readSkip(query),
  )
})
