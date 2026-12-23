import type { components } from '~~/shared/api/generated/schema'
import { upstreamFetch } from '~~/server/utils/upstream'

/** Seções que uma loja nova recebe; quem cria a loja pode mudar antes. */
export default defineEventHandler((event) =>
  upstreamFetch<components['schemas']['SecaoDaLojaResponse'][]>(
    event,
    '/api/auth/cadastro/secoes-sugeridas',
  ),
)
