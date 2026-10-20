import { FetchError } from 'ofetch'
import type { components } from '~~/shared/api/generated/schema'
import { upstreamFetch } from '~~/server/utils/upstream'

/** Texto em vigor de `termos`, `privacidade` ou `entregador`: público, qualquer pessoa lê antes de aceitar. */
export default defineEventHandler(async (event) => {
  const tipo = getRouterParam(event, 'tipo')
  if (!tipo || !['termos', 'privacidade', 'privacidade-clientes', 'entregador'].includes(tipo))
    throw createError({ statusCode: 404, statusMessage: 'Documento não encontrado' })
  try {
    return await upstreamFetch<components['schemas']['DocumentoResponse']>(
      event,
      `/api/legal/${tipo}`,
    )
  } catch (error) {
    if (error instanceof FetchError)
      throw createError({
        statusCode: error.statusCode === 404 ? 404 : 502,
        statusMessage: 'Documento indisponível',
      })
    throw error
  }
})
