import type { components } from '~~/shared/api/generated/schema'
import { upstreamFetch } from '~~/server/utils/upstream'

export default defineEventHandler((event) => {
  const codigo = String(getQuery(event).codigo ?? '').slice(0, 20)
  return upstreamFetch<components['schemas']['CupomIndicacaoResponse']>(
    event,
    `/api/auth/cadastro/cupom?codigo=${encodeURIComponent(codigo)}`,
  )
})
