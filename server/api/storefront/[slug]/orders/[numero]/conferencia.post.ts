import type { components } from '~~/shared/api/generated/schema'
import { reviewFetch } from '~~/server/utils/review-access'

/** Resultado da conferência: devolve a conversa do WhatsApp já com a resposta escrita. */
export default defineEventHandler(async (event) =>
  reviewFetch<components['schemas']['ConcluirConferenciaResponse']>(
    event,
    (await readBody<components['schemas']['ConcluirConferenciaRequest']>(event)) ?? {},
  ),
)
