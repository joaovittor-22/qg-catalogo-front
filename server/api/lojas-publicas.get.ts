import type { components } from '~~/shared/api/generated/schema'
import { upstreamFetch } from '~~/server/utils/upstream'

/** Lojas públicas no ar, para a página inicial (público). */
export default defineEventHandler((event) =>
  upstreamFetch<components['schemas']['LojaPublicaResponse'][]>(event, '/api/lojas-publicas'),
)
