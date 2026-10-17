import type { components } from '~~/shared/api/generated/schema'
import { upstreamFetch } from '~~/server/utils/upstream'

/** Planos à venda, para a página inicial (público). */
export default defineEventHandler((event) =>
  upstreamFetch<components['schemas']['PlanoPublicoResponse'][]>(event, '/api/planos'),
)
