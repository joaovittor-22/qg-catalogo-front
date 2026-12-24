import type { components } from '~~/shared/api/generated/schema'
import { FetchError } from 'ofetch'
import { businessMessage, publicFetch } from '~~/server/utils/upstream'

/** Monta a lista de compras. Quem escolhe produto, quantidade e preço é a API. */
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const body = await readBody<components['schemas']['MontarListaRequest']>(event)
  try {
    return await publicFetch<components['schemas']['ListaMontadaResponse']>(event, slug, '/lista', {
      method: 'POST',
      body,
    })
  } catch (error) {
    // Listas demais em pouco tempo: a pessoa lê o motivo em vez do erro genérico.
    if (error instanceof FetchError && error.statusCode === 429)
      throw createError({
        statusCode: 429,
        statusMessage: 'Muitas listas seguidas',
        data: businessMessage(error),
      })
    throw error
  }
})
