import type { components } from '~~/shared/api/generated/schema'
import { reviewFetch } from '~~/server/utils/review-access'

/** Itens do pedido para quem recebeu a lista conferir. */
export default defineEventHandler((event) =>
  reviewFetch<components['schemas']['ConferenciaPublicaResponse']>(event),
)
