import type { components } from '~~/shared/api/generated/schema'
import { upstreamFetch } from '~~/server/utils/upstream'

export default defineEventHandler((event) => {
  const slug = String(getQuery(event).slug ?? '').slice(0, 80)
  return upstreamFetch<components['schemas']['SlugDisponivelResponse']>(
    event,
    `/api/auth/cadastro/slug-disponivel?slug=${encodeURIComponent(slug)}`,
  )
})
