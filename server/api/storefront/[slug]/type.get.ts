import type { StoreType } from '~/features/storefront/types'
import { publicFetch } from '~~/server/utils/upstream'

/** Só o tipo da loja, para as páginas que não carregam o cardápio (produto e sacola). */
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const { tipo } = await publicFetch<{ tipo?: StoreType }>(event, slug, '/loja')
  return { tipo }
})
