import type { H3Event } from 'h3'
import { FetchError } from 'ofetch'
import { upstreamFetch } from './upstream'

/**
 * Repassa um POST público (sem sessão) para a API. Erros de regra (409, 422, 429) chegam com a
 * mensagem pronta para mostrar; os demais, genéricos.
 */
export async function repassarPublico<T>(event: H3Event, caminho: string): Promise<T> {
  const body = await readBody(event)
  try {
    return await upstreamFetch<T>(event, caminho, undefined, { method: 'POST', body })
  } catch (error) {
    if (error instanceof FetchError) {
      const status = error.statusCode ?? 502
      const message = (error.data as { message?: unknown } | undefined)?.message
      throw createError({
        statusCode: status,
        statusMessage: 'Não foi possível concluir',
        data:
          [409, 422, 429].includes(status) && typeof message === 'string' ? { message } : undefined,
      })
    }
    throw error
  }
}
