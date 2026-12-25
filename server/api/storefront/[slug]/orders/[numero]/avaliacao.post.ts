import type { components } from '~~/shared/api/generated/schema'
import { ratingFetch } from '~~/server/utils/review-access'

/** Grava a nota da compra; uma por pedido. */
export default defineEventHandler(async (event) =>
  ratingFetch<components['schemas']['AvaliacaoDoPedidoResponse']>(
    event,
    (await readBody<components['schemas']['AvaliarRequest']>(event)) ?? {},
  ),
)
