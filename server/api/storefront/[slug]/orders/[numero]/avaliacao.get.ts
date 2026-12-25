import type { components } from '~~/shared/api/generated/schema'
import { ratingFetch } from '~~/server/utils/review-access'

/** O pedido que a pessoa vai avaliar, ou a nota que ela já deu. */
export default defineEventHandler((event) =>
  ratingFetch<components['schemas']['AvaliacaoDoPedidoResponse']>(event),
)
