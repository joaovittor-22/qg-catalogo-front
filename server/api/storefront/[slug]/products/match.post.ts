import { FetchError } from 'ofetch'
import type { components } from '~~/shared/api/generated/schema'
import { businessMessage, publicFetch } from '~~/server/utils/upstream'

/** Acha na loja os produtos de uma planilha: uma resposta por linha, na mesma ordem. */
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const body = await readBody<components['schemas']['AcharProdutosRequest']>(event)
  try {
    return await publicFetch<components['schemas']['ProdutoAchadoResponse'][]>(
      event,
      slug,
      '/produtos/achar',
      { method: 'POST', body },
    )
  } catch (error) {
    // Planilhas demais em pouco tempo: a pessoa lê o motivo em vez do erro genérico.
    if (error instanceof FetchError && error.statusCode === 429)
      throw createError({
        statusCode: 429,
        statusMessage: 'Muitas planilhas seguidas',
        data: businessMessage(error),
      })
    throw error
  }
})
