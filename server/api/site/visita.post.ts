import type { components } from '~~/shared/api/generated/schema'
import { upstreamFetch } from '~~/server/utils/upstream'

/** Conta uma visita às páginas de venda, por origem. Quem navega não espera por isto nem vê se falhar. */
export default defineEventHandler(async (event) => {
  const body = await readBody<components['schemas']['OrigemRequest']>(event)
  await upstreamFetch(event, '/api/site/visita', undefined, { method: 'POST', body }).catch(
    () => undefined,
  )
  setResponseStatus(event, 204)
  return null
})
