import type { components } from '~~/shared/api/generated/schema'
import { publicFetch } from '~~/server/utils/upstream'

export default defineEventHandler((event) => {
  const slug = getRouterParam(event, 'slug')
  const phone = getRouterParam(event, 'phone')
  if (!slug || !phone) throw createError({ statusCode: 400, statusMessage: 'Dados inválidos' })
  return publicFetch<components['schemas']['Endereco'][]>(
    event,
    slug,
    `/clientes/${encodeURIComponent(phone)}/enderecos`,
  )
})
