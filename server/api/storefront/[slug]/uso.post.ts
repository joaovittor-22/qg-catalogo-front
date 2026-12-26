import type { components } from '~~/shared/api/generated/schema'
import { publicFetch } from '~~/server/utils/upstream'

/** Conta um uso da loja nos totais do dia. Quem navega não espera por isto nem vê se falhar. */
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const body = await readBody<components['schemas']['UsoRequest']>(event)
  await publicFetch(event, slug, '/uso', { method: 'POST', body }).catch(() => undefined)
  setResponseStatus(event, 204)
  return null
})
